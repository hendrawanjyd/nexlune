import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import TransactionChecker, {
  type OrderRecord,
} from "@/components/TransactionChecker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cek Transaksi | Nexlune",
  description:
    "Lacak detail pembelian dan status pesanan top up game kamu dengan cepat di Nexlune.",
};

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

export default async function CekTransaksiPage() {
  const orders = await prisma.order.findMany({
    take: 12,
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

  const recentOrders: OrderRecord[] = orders.map((order) => ({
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

  return <TransactionChecker recentOrders={recentOrders} />;
}