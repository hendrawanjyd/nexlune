import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateGameAccount } from "@/lib/game-account-config";

const PREFIXES = [
  "Lune",
  "Shadow",
  "Vortex",
  "Kaze",
  "Nova",
  "Zero",
  "Aether",
  "Ryu",
];
const SUFFIXES = ["X", "Pro", "ID", "Prime", "99", "Slayer", "GG", "Viper"];

const ISAN_ENDPOINT_MAP: Record<string, string> = {
  "mobile-legends": "ml",
  "free-fire": "ff",
  "genshin-impact": "gi",
  "sausage-man": "sm",
  valorant: "valo",
  "call-of-duty-mobile": "cod",
};

function generateDeterministicNickname(seedText: string) {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 10000;
  }
  const prefix = PREFIXES[hash % PREFIXES.length];
  const suffix = SUFFIXES[Math.floor(hash / 7) % SUFFIXES.length];
  return `${prefix}${suffix}_${(hash % 90) + 10}`;
}

function safeDecode(text: string) {
  const cleaned = text.trim();
  if (!cleaned.includes("%")) return cleaned;
  try {
    return decodeURIComponent(cleaned);
  } catch {
    return cleaned;
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 3000
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

async function lookupRobloxLive(username: string): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(
      "https://users.roblox.com/v1/usernames/users",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          usernames: [username],
          excludeBannedUsers: true,
        }),
      },
      3000
    );

    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: Array<{ name?: string; displayName?: string }>;
    };
    const user = json.data?.[0];
    if (!user) return null;

    if (user.displayName && user.name && user.displayName !== user.name) {
      return `${user.displayName} (@${user.name})`;
    }
    return user.displayName || user.name || null;
  } catch {
    return null;
  }
}

async function lookupIsanLive(
  gameSlug: string,
  userId: string,
  zoneId: string
): Promise<string | null> {
  const endpoint = ISAN_ENDPOINT_MAP[gameSlug];
  if (!endpoint) return null;

  try {
    const params = new URLSearchParams({ id: userId });
    if (gameSlug === "mobile-legends" && zoneId) {
      params.set("server", zoneId);
    }

    const url = `https://api.isan.eu.org/nickname/${endpoint}?${params.toString()}`;
    const res = await fetchWithTimeout(
      url,
      {
        headers: { Accept: "application/json" },
      },
      3000
    );

    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      name?: string;
    };

    if (!json.success || !json.name || !json.name.trim()) {
      return null;
    }

    return safeDecode(json.name);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { gameSlug, userId, zoneId, lang } = body as {
      gameSlug?: string;
      userId?: string;
      zoneId?: string;
      lang?: string;
    };

    const isEn = lang === "EN";

    if (!gameSlug) {
      return NextResponse.json(
        {
          success: false,
          message: isEn ? "Game is required" : "Game wajib dipilih",
        },
        { status: 400 }
      );
    }

    const game = await prisma.game.findUnique({ where: { slug: gameSlug } });
    if (!game) {
      return NextResponse.json(
        {
          success: false,
          message: isEn ? "Game not found" : "Game tidak ditemukan",
        },
        { status: 404 }
      );
    }

    const validation = validateGameAccount(
      gameSlug,
      String(userId ?? ""),
      String(zoneId ?? ""),
      isEn
    );

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          message:
            validation.error ||
            (isEn ? "Invalid account format" : "Format akun tidak valid"),
        },
        { status: 400 }
      );
    }

    const cleanUserId = validation.normalizedUserId;
    const cleanZoneId = validation.normalizedZoneId;

    let liveNickname: string | null = null;
    if (gameSlug === "roblox") {
      liveNickname = await lookupRobloxLive(cleanUserId);
    } else if (gameSlug in ISAN_ENDPOINT_MAP) {
      liveNickname = await lookupIsanLive(gameSlug, cleanUserId, cleanZoneId);
    }

    const nickname =
      liveNickname ||
      generateDeterministicNickname(
        `${gameSlug}:${cleanUserId}:${cleanZoneId}`
      );

    return NextResponse.json({
      success: true,
      data: {
        game: game.name,
        userId: cleanUserId,
        zoneId: cleanZoneId || null,
        nickname,
        source: liveNickname ? "live" : "simulation",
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