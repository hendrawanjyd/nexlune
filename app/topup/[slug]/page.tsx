import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TopupForm from "@/components/TopupForm";

export const dynamic = "force-dynamic";

export default async function GameTopupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const game = await prisma.game.findUnique({
    where: { slug, isActive: true },
    include: {
      products: {
        where: { isActive: true },
        orderBy: [{ amount: "asc" }, { price: "asc" }],
      },
    },
  });

  if (!game) {
    notFound();
  }

  const formattedGame = {
    id: game.id,
    slug: game.slug,
    name: game.name,
    publisher: game.publisher ?? "",
    category: game.category ?? "",
    imageUrl: game.imageUrl ?? "/images/banner_1.jpg",
    bannerUrl: game.bannerUrl ?? "/images/banner_1.jpg",
    needsZoneId: Boolean(game.needsZoneId),
    products: game.products.map((product) => ({
      id: product.id,
      name: product.name,
      amount: Number(product.amount ?? 0),
      price: Number(product.price),
      originalPrice:
        product.originalPrice != null ? Number(product.originalPrice) : null,
      badge: product.badge ?? null,
      category: product.category ?? null,
      imageUrl: product.imageUrl ?? null,
    })),
  };

  return <TopupForm game={formattedGame} />;
}