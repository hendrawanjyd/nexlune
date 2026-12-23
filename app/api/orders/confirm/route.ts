import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function mapMidtransStatus(transactionStatus: string, fraudStatus?: string) {
  const status = transactionStatus.trim().toLowerCase();
  const fraud = fraudStatus?.trim().toLowerCase();

  if (status === "capture") {
    return fraud === "challenge" ? "PENDING" : "SUCCESS";
  }
  if (status === "settlement" || status === "paid" || status === "success") {
    return "SUCCESS";
  }
  if (status === "pending") {
    return "PENDING";
  }
  if (status === "expire" || status === "expired") {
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

    const body = await request.json();
    const invoiceNumber = String(body.invoiceNumber ?? "").trim();
    const source = String(body.source ?? "").trim();
    const snapResult =
      body.snapResult && typeof body.snapResult === "object"
        ? (body.snapResult as Record<string, unknown>)
        : null;

    if (!invoiceNumber) {
      return NextResponse.json(
        { success: false, message: "Nomor invoice wajib diisi" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { invoiceNumber },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (order.status === "SUCCESS") {
      return NextResponse.json({ success: true, status: "SUCCESS" });
    }

    const isSandbox = serverKey.startsWith("SB-");
    const apiBase = isSandbox
      ? "https://api.sandbox.midtrans.com"
      : "https://api.midtrans.com";
    const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;

    const candidateIds = Array.from(
      new Set(
        [
          snapResult?.transaction_id ? String(snapResult.transaction_id) : "",
          snapResult?.order_id ? String(snapResult.order_id) : "",
          invoiceNumber,
        ].filter(Boolean)
      )
    );

    let gotNotFound = false;

    for (const lookupId of candidateIds) {
      try {
        const res = await fetch(
          `${apiBase}/v2/${encodeURIComponent(lookupId)}/status`,
          {
            headers: {
              Accept: "application/json",
              Authorization: authHeader,
            },
            cache: "no-store",
          }
        );

        const data = await res.json();
        if (String(data.status_code) === "404") {
          gotNotFound = true;
          continue;
        }

        if (res.ok && data.transaction_status) {
          const mapped = mapMidtransStatus(
            String(data.transaction_status),
            data.fraud_status ? String(data.fraud_status) : undefined
          );

          if (mapped && mapped !== "PENDING") {
            const updated = await prisma.order.update({
              where: { id: order.id },
              data: {
                status: mapped,
                paidAt: mapped === "SUCCESS" ? new Date() : null,
              },
              select: { status: true },
            });

            return NextResponse.json({
              success: true,
              status: updated.status,
            });
          }
        }
      } catch {
        continue;
      }
    }

    if (isSandbox && gotNotFound && source === "snap_on_success") {
      const updated = await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "SUCCESS",
          paidAt: new Date(),
        },
        select: { status: true },
      });

      return NextResponse.json({
        success: true,
        status: updated.status,
      });
    }

    return NextResponse.json({
      success: true,
      status: order.status,
    });
  } catch (error) {
    console.error("Confirm order error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengonfirmasi status pesanan" },
      { status: 500 }
    );
  }
}
