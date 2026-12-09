"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Flame, Sparkles } from "lucide-react";

type GameItem = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  category: string;
  imageUrl: string;
  isPopular: boolean;
};

const CATEGORIES = ["Semua", "MOBA", "FPS", "RPG", "Battle Royale"];

export default function HomeCatalog({ games }: { games: GameItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const trendingGames = games.filter((game) => game.isPopular);
  const filteredGames =
    selectedCategory === "Semua"
      ? games
      : games.filter((game) => game.category === selectedCategory);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <section>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-glacier" />
            <h2 className="text-lg font-bold tracking-wide text-cloud uppercase">
              Trending
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-ice/75">
            Berikut adalah beberapa game yang paling populer saat ini
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {trendingGames.map((game) => (
            <Link
              key={game.id}
              href={`/topup/${game.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-ice/10 bg-slate-blue/70 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-glacier/70 hover:bg-slate-blue"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy">
                <Image
                  src={game.imageUrl}
                  alt={game.name}
                  fill
                  sizes="64px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-cloud transition-colors group-hover:text-ice">
                  {game.name}
                </h3>
                <p className="mt-0.5 truncate text-xs text-ice/70">
                  {game.publisher}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-glacier text-cloud shadow-md shadow-glacier/20"
                    : "border border-ice/10 bg-slate-blue/70 text-ice/80 hover:border-ice/25 hover:text-cloud"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredGames.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-ice/10 bg-slate-blue/40 py-14 text-center">
            <Sparkles className="mb-2 h-6 w-6 text-ice/60" />
            <p className="text-sm text-ice/80">
              Belum ada game untuk kategori ini
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredGames.map((game) => (
              <Link
                key={game.id}
                href={`/topup/${game.slug}`}
                className="group overflow-hidden rounded-2xl border border-ice/10 bg-slate-blue/70 transition-all duration-200 hover:-translate-y-1 hover:border-glacier hover:shadow-lg hover:shadow-glacier/15"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-navy">
                  <Image
                    src={game.imageUrl}
                    alt={game.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 180px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <h3 className="truncate text-sm font-bold text-cloud transition-colors group-hover:text-ice">
                    {game.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-ice/70">
                    {game.publisher}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}