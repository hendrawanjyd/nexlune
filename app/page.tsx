import { prisma } from "@/lib/prisma";
import HeroCarousel from "@/components/HeroCarousel";
import HomeCatalog from "@/components/HomeCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const games = await prisma.game.findMany({
    where: { isActive: true },
    orderBy: [{ isPopular: "desc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      publisher: true,
      category: true,
      imageUrl: true,
      isPopular: true,
    },
  });

  return (
    <>
      <HeroCarousel />
      <HomeCatalog games={games} />
    </>
  );
}