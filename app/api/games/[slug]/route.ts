import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const game = await prisma.game.findUnique({
      where: { slug, isActive: true },
      include: {
        products: {
          where: { isActive: true },
          orderBy: { price: "asc" },
        },
      },
    });

    if (!game) {
      return NextResponse.json(
        { success: false, message: "Game tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: game });
  } catch (error) {
    console.error("GET /api/games/[slug] error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil detail game" },
      { status: 500 }
    );
  }
}