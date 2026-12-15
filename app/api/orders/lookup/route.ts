import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function maskEmail(email: string | null) {
  if (!email) return null;
  const parts = email.split("@");
  if (parts.length !== 2) return email;
  const [name, domain] = parts;
  const visible = name.slice(0, Math.min(3, name.length));
  return `${visible}***@${domain}`;
}

function maskAccountId(userId: string) {
  const clean = userId.trim();
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 4)}***${clean.slice(-2)}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawMode = String(searchParams.get("mode") ?? "invoice").toLowerCase();
    const rawQuery = String(
      searchParams.get("q") ?? searchParams.get("invoice") ?? ""
    ).trim();

    if (!rawQuery) {
      return NextResponse.json(
        { success: false, message: "Masukkan kata kunci pencarian terlebih dahulu" },
        { status: 400 }
      );
    }

    const whereClause =
      rawMode === "email"
        ? { customerEmail: { equals: rawQuery, mode: "insensitive" as const } }
        : rawMode === "userid"
          ? { gameUserId: { equals: rawQuery, mode: "insensitive" as const } }
          : {
              invoiceNumber: {
                equals: rawQuery.toUpperCase(),
                mode: "insensitive" as const,
              },
            };

    const orders = await prisma.order.findMany({
      where: whereClause,
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        game: {
          select: {
            slug: true,
            name: true,
            publisher: true,
            imageUrl: true,
          },
        },
        product: {
          select: {
            name: true,
          },
        },
        promoCode: {
          select: {
            code: true,
          },
        },
      },
    });

    if (orders.length === 0) {
      const notFoundText =
        rawMode === "email"
          ? `Tidak ditemukan pesanan untuk email ${rawQuery}`
          : rawMode === "userid"
            ? `Tidak ditemukan pesanan untuk ID akun ${rawQuery}`
            : `Nomor invoice ${rawQuery.toUpperCase()} tidak ditemukan di sistem Nexlune`;

      return NextResponse.json(
        { success: false, message: notFoundText },
        { status: 404 }
      );
    }

    const mapped = orders.map((order) => ({
      id: order.id,
      invoiceNumber: order.invoiceNumber,
      createdAt: order.createdAt.toISOString(),
      paidAt: order.paidAt ? order.paidAt.toISOString() : null,
      amount: order.amount,
      discount: order.discount,
      totalAmount: order.totalAmount,
      status: order.status,
      paymentMethod: order.paymentMethod,
      gameSlug: order.game.slug,
      gameName: order.game.name,
      gamePublisher: order.game.publisher,
      gameImageUrl: order.game.imageUrl,
      productName: order.product.name,
      promoCode: order.promoCode?.code ?? null,
      maskedUserId: maskAccountId(order.gameUserId),
      gameZoneId: order.gameZoneId,
      gameNickname: order.gameNickname,
      maskedEmail: maskEmail(order.customerEmail),
    }));

    return NextResponse.json({
      success: true,
      data: mapped,
    });
  } catch (error) {
    console.error("GET /api/orders/lookup error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat mencari transaksi" },
      { status: 500 }
    );
  }
}