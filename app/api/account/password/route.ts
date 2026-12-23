import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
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
    const currentPassword = String(body.currentPassword ?? "");
    const newPassword = String(body.newPassword ?? "");
    const confirmPassword = String(body.confirmPassword ?? "");

    if (!currentPassword) {
      return NextResponse.json(
        { success: false, message: "Kata sandi saat ini wajib diisi" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "Kata sandi baru minimal 6 karakter" },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "Konfirmasi kata sandi baru tidak cocok" },
        { status: 400 }
      );
    }

    if (newPassword === currentPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Kata sandi baru harus berbeda dari kata sandi saat ini",
        },
        { status: 400 }
      );
    }

    const userRecord = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { id: true, password: true },
    });

    if (!userRecord) {
      return NextResponse.json(
        { success: false, message: "Akun tidak ditemukan" },
        { status: 404 }
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, userRecord.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Kata sandi saat ini tidak sesuai" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { password: hashedPassword },
    });

    return NextResponse.json({
      success: true,
      message: "Kata sandi berhasil diperbarui",
    });
  } catch (error) {
    console.error("PATCH /api/account/password error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui kata sandi" },
      { status: 500 }
    );
  }
}
