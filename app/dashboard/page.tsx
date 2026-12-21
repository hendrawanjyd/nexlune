import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import MemberDashboard, {
  type MemberOrder,
  type MemberUser,
} from "@/components/MemberDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Member | Nexlune",
  description:
    "Pantau ringkasan belanja dan riwayat seluruh transaksi top up akun Nexlune kamu.",
};

export default async function DashboardPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  if (!dbUser) {
    redirect("/login");
  }

  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { userId: dbUser.id },
        {
          customerEmail: {
            equals: dbUser.email,
            mode: "insensitive",
          },
        },
      ],
    },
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
    },
  });

  const userData: MemberUser = {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    createdAt: dbUser.createdAt.toISOString(),
  };

  const orderList: MemberOrder[] = orders.map((order) => ({
    id: order.id,
    invoiceNumber: order.invoiceNumber,
    createdAt: order.createdAt.toISOString(),
    paidAt: order.paidAt ? order.paidAt.toISOString() : null,
    amount: order.amount,
    totalAmount: order.totalAmount,
    status: order.status,
    paymentMethod: order.paymentMethod,
    gameSlug: order.game.slug,
    gameName: order.game.name,
    gamePublisher: order.game.publisher,
    gameImageUrl: order.game.imageUrl,
    productName: order.product.name,
    gameUserId: order.gameUserId,
    gameZoneId: order.gameZoneId,
    gameNickname: order.gameNickname,
  }));

  return <MemberDashboard user={userData} orders={orderList} />;
}
