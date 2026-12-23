import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Sesi berakhir, silakan masuk kembali" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();

    if (name.length < 2) {
      return NextResponse.json(
        { success: false, message: "Nama lengkap minimal 2 karakter" },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Format alamat email tidak valid" },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findFirst({
      where: {
        email,
        id: { not: currentUser.id },
      },
      select: { id: true },
    });

    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: "Alamat email sudah digunakan akun lain" },
        { status: 409 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: { name, email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    console.error("PATCH /api/account/profile error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui profil" },
      { status: 500 }
    );
  }
}
