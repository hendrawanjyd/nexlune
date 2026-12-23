import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PAYMENT_FEES: Record<string, number> = {
  qris: 0,
  gopay: 0,
  dana: 0,
  bca_va: 2500,
  bni_va: 2500,
};

const ENABLED_PAYMENTS_MAP: Record<string, string[] | undefined> = {
  qris: ["other_qris", "gopay"],
  gopay: ["gopay"],
  dana: ["dana"],
  bca_va: ["bca_va"],
  bni_va: ["bni_va"],
};

function generateInvoiceNumber() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `INV-NX-${yy}${mm}${dd}-${suffix}`;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`checkout:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Terlalu banyak percobaan checkout, tunggu sebentar ya",
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "MIDTRANS_SERVER_KEY belum terbaca. Simpan .env lalu restart server npm run dev.",
        },
        { status: 500 }
      );
    }

    const currentUser = await getCurrentUser();
    const body = await request.json();
    const gameSlug = String(body.gameSlug ?? "").trim();
    const productId = String(body.productId ?? "").trim();
    const userId = String(body.userId ?? "").trim();
    const zoneId = String(body.zoneId ?? "").trim();
    const nickname = body.nickname ? String(body.nickname).trim().slice(0, 60) : null;
    const paymentMethod = String(body.paymentMethod ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!gameSlug || !productId || !userId || !paymentMethod || !email) {
      return NextResponse.json(
        { success: false, message: "Data pesanan belum lengkap" },
        { status: 400 }
      );
    }

    if (userId.length < 2 || userId.length > 60 || zoneId.length > 30) {
      return NextResponse.json(
        { success: false, message: "Format ID akun game tidak valid" },
        { status: 400 }
      );
    }

    if (email.length > 120 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Format alamat email tidak valid" },
        { status: 400 }
      );
    }

    if (!(paymentMethod in PAYMENT_FEES)) {
      return NextResponse.json(
        { success: false, message: "Metode pembayaran tidak dikenali" },
        { status: 400 }
      );
    }

    const game = await prisma.game.findUnique({
      where: { slug: gameSlug },
    });

    if (!game || !game.isActive) {
      return NextResponse.json(
        { success: false, message: "Game tidak ditemukan" },
        { status: 404 }
      );
    }

    if (game.needsZoneId && !zoneId) {
      return NextResponse.json(
        { success: false, message: "Zone atau Server ID wajib diisi" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        gameId: game.id,
        isActive: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Paket top up tidak ditemukan" },
        { status: 404 }
      );
    }

    const adminFee = PAYMENT_FEES[paymentMethod] ?? 0;
    const totalAmount = product.price + adminFee;

    if (totalAmount < 1) {
      return NextResponse.json(
        { success: false, message: "Nominal pembayaran tidak valid" },
        { status: 400 }
      );
    }

    const invoiceNumber = generateInvoiceNumber();

    const itemDetails: Array<{
      id: string;
      price: number;
      quantity: number;
      name: string;
    }> = [
      {
        id: product.id.slice(0, 50),
        price: product.price,
        quantity: 1,
        name: `${game.name} ${product.name}`.slice(0, 50),
      },
    ];

    if (adminFee > 0) {
      itemDetails.push({
        id: "SERVICE_FEE",
        price: adminFee,
        quantity: 1,
        name: "Biaya Layanan",
      });
    }

    const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
    const enabledPayments = ENABLED_PAYMENTS_MAP[paymentMethod];
    const origin = new URL(request.url).origin;

    const basePayload = {
      transaction_details: {
        order_id: invoiceNumber,
        gross_amount: totalAmount,
      },
      item_details: itemDetails,
      customer_details: {
        first_name: nickname || userId,
        email,
      },
      callbacks: {
        finish: `${origin}/invoice/${invoiceNumber}?from=midtrans`,
      },
    };

    const requestSnap = async (withEnabledPayments: boolean) => {
      const payload =
        withEnabledPayments && enabledPayments
          ? { ...basePayload, enabled_payments: enabledPayments }
          : basePayload;

      return fetch("https://app.sandbox.midtrans.com/snap/v1/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: authHeader,
        },
        body: JSON.stringify(payload),
      });
    };

    let midtransRes = await requestSnap(true);
    let midtransData = await midtransRes.json();

    if (!midtransRes.ok && enabledPayments) {
      midtransRes = await requestSnap(false);
      midtransData = await midtransRes.json();
    }

    if (!midtransRes.ok || !midtransData.token) {
      return NextResponse.json(
        {
          success: false,
          message:
            midtransData.error_messages?.[0] ||
            "Gagal membuat transaksi di Midtrans Sandbox",
        },
        { status: 502 }
      );
    }

    const order = await prisma.order.create({
      data: {
        invoiceNumber,
        userId: currentUser?.id ?? null,
        gameId: game.id,
        productId: product.id,
        gameUserId: userId,
        gameZoneId: zoneId || null,
        gameNickname: nickname,
        customerEmail: email,
        paymentMethod,
        amount: product.price,
        totalAmount,
        status: "PENDING",
        snapToken: midtransData.token,
        snapRedirectUrl: midtransData.redirect_url ?? null,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        invoiceNumber: order.invoiceNumber,
        snapToken: order.snapToken,
        snapRedirectUrl: order.snapRedirectUrl,
      },
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat memproses pesanan" },
      { status: 500 }
    );
  }
}
