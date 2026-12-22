import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

    const price = Math.round(Number(body.price));
    if (!Number.isFinite(price) || price < 100) {
      return NextResponse.json(
        { success: false, message: "Harga jual minimal Rp 100" },
        { status: 400 }
      );
    }

    let originalPrice: number | null = null;
    if (
      body.originalPrice !== null &&
      body.originalPrice !== undefined &&
      String(body.originalPrice).trim() !== ""
    ) {
      const parsedOriginal = Math.round(Number(body.originalPrice));
      if (!Number.isFinite(parsedOriginal) || parsedOriginal <= price) {
        return NextResponse.json(
          {
            success: false,
            message: "Harga coret harus lebih besar dari harga jual",
          },
          { status: 400 }
        );
      }
      originalPrice = parsedOriginal;
    }

    const isActive = Boolean(body.isActive);

    const existing = await prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        price,
        originalPrice,
        isActive,
      },
      select: {
        id: true,
        price: true,
        originalPrice: true,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}
