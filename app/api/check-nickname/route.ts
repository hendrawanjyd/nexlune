import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PREFIXES = ["Lune", "Shadow", "Vortex", "Kaze", "Nova", "Zero", "Aether", "Ryu"];
const SUFFIXES = ["X", "Pro", "ID", "Prime", "99", "Slayer", "GG", "Viper"];

function generateDeterministicNickname(seedText: string) {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 10000;
  }
  const prefix = PREFIXES[hash % PREFIXES.length];
  const suffix = SUFFIXES[Math.floor(hash / 7) % SUFFIXES.length];
  return `${prefix}${suffix}_${(hash % 90) + 10}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { gameSlug, userId, zoneId } = body as {
      gameSlug?: string;
      userId?: string;
      zoneId?: string;
    };

    if (!gameSlug || !userId || userId.trim().length < 4) {
      return NextResponse.json(
        { success: false, message: "User ID minimal 4 karakter" },
        { status: 400 }
      );
    }

    const game = await prisma.game.findUnique({ where: { slug: gameSlug } });
    if (!game) {
      return NextResponse.json(
        { success: false, message: "Game tidak ditemukan" },
        { status: 404 }
      );
    }

    if (game.needsZoneId && (!zoneId || zoneId.trim().length < 2)) {
      return NextResponse.json(
        { success: false, message: `${game.name} wajib mengisi Zone / Server ID` },
        { status: 400 }
      );
    }

    const nickname = generateDeterministicNickname(
      `${gameSlug}:${userId.trim()}:${zoneId?.trim() ?? ""}`
    );

    return NextResponse.json({
      success: true,
      data: {
        game: game.name,
        userId: userId.trim(),
        zoneId: zoneId?.trim() || null,
        nickname,
      },
    });
  } catch (error) {
    console.error("POST /api/check-nickname error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memvalidasi akun game" },
      { status: 500 }
    );
  }
}