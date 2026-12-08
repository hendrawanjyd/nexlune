import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, amount } = body as { code?: string; amount?: number };

    if (!code || !amount || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Kode promo dan nominal transaksi wajib diisi" },
        { status: 400 }
      );
    }

    const promo = await prisma.promoCode.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!promo || !promo.isActive) {
      return NextResponse.json(
        { success: false, message: "Kode promo tidak ditemukan atau tidak aktif" },
        { status: 404 }
      );
    }

    if (promo.expiresAt && new Date() > promo.expiresAt) {
      return NextResponse.json(
        { success: false, message: "Kode promo sudah kedaluwarsa" },
        { status: 400 }
      );
    }

    if (promo.usedCount >= promo.quota) {
      return NextResponse.json(
        { success: false, message: "Kuota kode promo sudah habis" },
        { status: 400 }
      );
    }

    if (amount < promo.minPurchase) {
      return NextResponse.json(
        {
          success: false,
          message: `Minimal transaksi untuk promo ini adalah Rp${promo.minPurchase.toLocaleString("id-ID")}`,
        },
        { status: 400 }
      );
    }

    let discount =
      promo.discountType === "PERCENT"
        ? Math.floor((amount * promo.discountValue) / 100)
        : promo.discountValue;

    if (promo.maxDiscount && discount > promo.maxDiscount) {
      discount = promo.maxDiscount;
    }

    const totalAmount = Math.max(amount - discount, 0);

    return NextResponse.json({
      success: true,
      data: {
        promoId: promo.id,
        code: promo.code,
        discount,
        totalAmount,
      },
    });
  } catch (error) {
    console.error("POST /api/promo/validate error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memvalidasi kode promo" },
      { status: 500 }
    );
  }
}