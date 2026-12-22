import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUSES: OrderStatus[] = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SUCCESS",
  "FAILED",
  "EXPIRED",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Akses ditolak" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const nextStatus = String(body.status ?? "").toUpperCase() as OrderStatus;

    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      return NextResponse.json(
        { success: false, message: "Status pesanan tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      select: { id: true, paidAt: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    const paidAt =
      nextStatus === "SUCCESS" || nextStatus === "PAID"
        ? (existing.paidAt ?? new Date())
        : null;

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: nextStatus,
        paidAt,
      },
      select: {
        id: true,
        status: true,
        paidAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        status: updated.status,
        paidAt: updated.paidAt ? updated.paidAt.toISOString() : null,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui status pesanan" },
      { status: 500 }
    );
  }
}
