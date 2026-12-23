import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function verifySignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  receivedSignature: string
) {
  const expected = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(
    receivedSignature.trim().toLowerCase(),
    "utf8"
  );

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

function mapMidtransStatus(transactionStatus: string, fraudStatus?: string) {
  const status = transactionStatus.trim().toLowerCase();
  const fraud = fraudStatus?.trim().toLowerCase();

  if (status === "capture") {
    if (fraud === "challenge") return "PENDING";
    if (fraud === "deny") return "FAILED";
    return "SUCCESS";
  }
  if (status === "settlement") {
    return "SUCCESS";
  }
  if (status === "pending") {
    return "PENDING";
  }
  if (status === "expire") {
    return "EXPIRED";
  }
  if (status === "deny" || status === "cancel" || status === "failure") {
    return "FAILED";
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      return NextResponse.json(
        { success: false, message: "MIDTRANS_SERVER_KEY belum diatur" },
        { status: 500 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Payload tidak valid" },
        { status: 400 }
      );
    }

    const orderId = String(body.order_id ?? "").trim();
    const statusCode = String(body.status_code ?? "").trim();
    const grossAmount = String(body.gross_amount ?? "").trim();
    const signatureKey = String(body.signature_key ?? "").trim();
    const transactionStatus = String(body.transaction_status ?? "").trim();
    const fraudStatus = body.fraud_status
      ? String(body.fraud_status).trim()
      : undefined;

    if (
      !orderId ||
      !statusCode ||
      !grossAmount ||
      !signatureKey ||
      !transactionStatus
    ) {
      return NextResponse.json(
        { success: false, message: "Data notifikasi tidak lengkap" },
        { status: 400 }
      );
    }

    const isSignatureValid = verifySignature(
      orderId,
      statusCode,
      grossAmount,
      serverKey,
      signatureKey
    );

    if (!isSignatureValid) {
      return NextResponse.json(
        { success: false, message: "Signature tidak valid" },
        { status: 403 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { invoiceNumber: orderId },
      select: {
        id: true,
        status: true,
        totalAmount: true,
        paidAt: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    const paidAmount = Math.round(Number(grossAmount));
    if (!Number.isFinite(paidAmount) || paidAmount !== order.totalAmount) {
      return NextResponse.json(
        { success: false, message: "Nominal pembayaran tidak sesuai" },
        { status: 400 }
      );
    }

    const nextStatus = mapMidtransStatus(transactionStatus, fraudStatus);
    if (!nextStatus) {
      return NextResponse.json({
        success: true,
        message: "Status tidak diproses",
      });
    }

    if (order.status === "SUCCESS") {
      return NextResponse.json({
        success: true,
        message: "Pesanan sudah berstatus berhasil",
      });
    }

    if (nextStatus !== order.status) {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: nextStatus,
          paidAt:
            nextStatus === "SUCCESS" ? (order.paidAt ?? new Date()) : null,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/midtrans/webhook error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memproses webhook Midtrans" },
      { status: 500 }
    );
  }
}
