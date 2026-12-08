import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const games = await prisma.game.findMany({
      where: {
        isActive: true,
        ...(category && category !== "ALL" ? { category } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { publisher: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
      orderBy: [{ isPopular: "desc" }, { name: "asc" }],
    });

    return NextResponse.json({ success: true, data: games });
  } catch (error) {
    console.error("GET /api/games error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil daftar game" },
      { status: 500 }
    );
  }
}