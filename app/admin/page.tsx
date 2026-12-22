import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminDashboard, {
  type AdminGame,
  type AdminOrder,
} from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Panel | Nexlune",
  description:
    "Panel manajemen pesanan masuk, harga produk, dan ringkasan toko Nexlune.",
};

export default async function AdminPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    redirect("/login");
  }

  if (sessionUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [orders, games] = await Promise.all([
    prisma.order.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: {
        game: {
          select: {
            slug: true,
            name: true,
            imageUrl: true,
          },
        },
        product: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.game.findMany({
      orderBy: { name: "asc" },
      include: {
        products: {
          orderBy: { price: "asc" },
          select: {
            id: true,
            name: true,
            category: true,
            price: true,
            originalPrice: true,
            isActive: true,
          },
        },
      },
    }),
  ]);

  const mappedOrders: AdminOrder[] = orders.map((order) => ({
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
    gameImageUrl: order.game.imageUrl,
    productName: order.product.name,
    gameUserId: order.gameUserId,
    gameZoneId: order.gameZoneId,
    gameNickname: order.gameNickname,
    customerEmail: order.customerEmail,
  }));

  const mappedGames: AdminGame[] = games.map((game) => ({
    id: game.id,
    slug: game.slug,
    name: game.name,
    publisher: game.publisher,
    imageUrl: game.imageUrl,
    isActive: game.isActive,
    products: game.products,
  }));

  return (
    <AdminDashboard
      admin={{
        id: sessionUser.id,
        name: sessionUser.name,
        email: sessionUser.email,
      }}
      initialOrders={mappedOrders}
      initialGames={mappedGames}
    />
  );
}
