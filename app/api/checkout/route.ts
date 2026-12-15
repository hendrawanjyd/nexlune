import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
  bca_va: ["bca_va"],
  bni_va: ["bni_va"],
};

function generateInvoiceNumber() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `INV-NX-${yy}${mm}${dd}-${random}`;
}

export async function POST(request: Request) {
  try {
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

    const body = await request.json();
    const gameSlug = String(body.gameSlug ?? "").trim();
    const productId = String(body.productId ?? "").trim();
    const userId = String(body.userId ?? "").trim();
    const zoneId = String(body.zoneId ?? "").trim();
    const nickname = body.nickname ? String(body.nickname).trim() : null;
    const paymentMethod = String(body.paymentMethod ?? "").trim();
    const email = String(body.email ?? "").trim();
    const promoCodeInput = body.promoCode
      ? String(body.promoCode).trim().toUpperCase()
      : null;

    if (!gameSlug || !productId || !userId || !paymentMethod || !email) {
      return NextResponse.json(
        { success: false, message: "Data pesanan belum lengkap" },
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

    let discount = 0;
    let promoCodeId: string | null = null;

    if (promoCodeInput) {
      const promo = await prisma.promoCode.findUnique({
        where: { code: promoCodeInput },
      });

      const now = new Date();
      const isPromoValid =
        promo &&
        promo.isActive &&
        promo.usedCount < promo.quota &&
        (!promo.expiresAt || promo.expiresAt > now) &&
        product.price >= promo.minPurchase;

      if (isPromoValid && promo) {
        if (promo.discountType === "PERCENT") {
          const rawDiscount = Math.floor(
            (product.price * promo.discountValue) / 100
          );
          discount = promo.maxDiscount
            ? Math.min(rawDiscount, promo.maxDiscount)
            : rawDiscount;
        } else {
          discount = promo.discountValue;
        }
        discount = Math.min(discount, product.price);
        promoCodeId = promo.id;
      }
    }

    const adminFee = PAYMENT_FEES[paymentMethod] ?? 0;
    const totalAmount = Math.max(product.price - discount, 0) + adminFee;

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

    if (discount > 0) {
      itemDetails.push({
        id: "PROMO_DISCOUNT",
        price: -discount,
        quantity: 1,
        name: `Diskon ${promoCodeInput ?? "Promo"}`.slice(0, 50),
      });
    }

    const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
    const enabledPayments = ENABLED_PAYMENTS_MAP[paymentMethod];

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
        gameId: game.id,
        productId: product.id,
        promoCodeId,
        gameUserId: userId,
        gameZoneId: zoneId || null,
        gameNickname: nickname,
        customerEmail: email,
        paymentMethod,
        amount: product.price,
        discount,
        totalAmount,
        status: "PENDING",
        snapToken: midtransData.token,
        snapRedirectUrl: midtransData.redirect_url ?? null,
      },
    });

    if (promoCodeId) {
      await prisma.promoCode.update({
        where: { id: promoCodeId },
        data: { usedCount: { increment: 1 } },
      });
    }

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