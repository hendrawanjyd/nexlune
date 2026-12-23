import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipRate = checkRateLimit(`login-ip:${ip}`, 20, 5 * 60_000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Terlalu banyak percobaan login, tunggu beberapa menit",
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipRate.retryAfterSec) },
        }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Format permintaan tidak valid" },
        { status: 400 }
      );
    }

    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(body.password ?? "");
    const rememberMe = Boolean(body.rememberMe);

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email dan kata sandi wajib diisi" },
        { status: 400 }
      );
    }

    if (email.length > 120 || password.length > 128) {
      return NextResponse.json(
        { success: false, message: "Email atau kata sandi tidak valid" },
        { status: 400 }
      );
    }

    const accountRate = checkRateLimit(
      `login-acct:${ip}:${email}`,
      10,
      5 * 60_000
    );
    if (!accountRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Terlalu banyak percobaan pada akun ini, coba lagi nanti",
        },
        {
          status: 429,
          headers: { "Retry-After": String(accountRate.retryAfterSec) },
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Email atau kata sandi tidak sesuai" },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Email atau kata sandi tidak sesuai" },
        { status: 401 }
      );
    }

    await setSessionCookie(user.id, user.role, rememberMe);

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat memproses login" },
      { status: 500 }
    );
  }
}
