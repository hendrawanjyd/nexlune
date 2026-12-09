"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Flame, Sparkles, Zap } from "lucide-react";

type GameItem = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  category: string;
  imageUrl: string;
  isPopular: boolean;
};

const CATEGORIES = ["Semua", "MOBA", "FPS", "RPG", "Battle Royale", "Sandbox"];

export default function HomeCatalog({ games }: { games: GameItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const trendingGames = games.filter((game) => game.isPopular);
  const filteredGames =
    selectedCategory === "Semua"
      ? games
      : games.filter((game) => game.category === selectedCategory);

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <section>
        <div className="mb-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-accent/40 bg-accent/15 text-accent shadow-[0_0_18px_rgba(56,189,248,0.3)]">
              <Flame className="h-4 w-4" />
            </span>
            <h2 className="text-lg font-extrabold tracking-wide text-ink uppercase">
              Trending
            </h2>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Berikut adalah beberapa game yang paling populer saat ini
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trendingGames.map((game) => (
            <Link
              key={game.id}
              href={`/topup/${game.slug}`}
              className="card-sheen group relative flex items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-3.5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent hover:bg-surface-hover hover:shadow-[0_14px_35px_-8px_rgba(56,189,248,0.45)] active:scale-[0.98]"
            >
              <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-base transition-all duration-300 group-hover:border-accent/80 group-hover:shadow-[0_0_18px_-4px_rgba(56,189,248,0.6)]">
                <Image
                  src={game.imageUrl}
                  alt={game.name}
                  fill
                  sizes="72px"
                  className="object-cover transition-all duration-300 group-hover:scale-110 group-hover:brightness-110"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-bold text-ink transition-colors duration-200 group-hover:text-accent">
                  {game.name}
                </h3>
                <p className="mt-0.5 truncate text-xs font-medium text-ink-muted transition-colors duration-200 group-hover:text-ink/80">
                  {game.publisher}
                </p>
              </div>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-base/60 text-ink-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-base group-hover:shadow-[0_0_16px_rgba(56,189,248,0.75)]">
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`btn-sheen rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                  isActive
                    ? "bg-accent text-base font-bold shadow-[0_0_24px_rgba(56,189,248,0.6)] ring-2 ring-accent-soft/70"
                    : "border border-border-subtle bg-surface text-ink-muted hover:-translate-y-0.5 hover:border-accent hover:bg-accent/10 hover:text-accent hover:shadow-[0_0_18px_-4px_rgba(56,189,248,0.45)]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredGames.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-surface/60 py-14 text-center">
            <Sparkles className="mb-2 h-6 w-6 text-ink-muted" />
            <p className="text-sm text-ink-muted">
              Belum ada game untuk kategori ini
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredGames.map((game) => (
              <Link
                key={game.id}
                href={`/topup/${game.slug}`}
                className="card-sheen group relative flex flex-col rounded-2xl border border-border-subtle bg-surface p-3 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent hover:bg-surface-hover hover:shadow-[0_18px_40px_-10px_rgba(56,189,248,0.45)] active:scale-[0.97]"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border-subtle/80 bg-base transition-colors duration-300 group-hover:border-accent/60">
                  <Image
                    src={game.imageUrl}
                    alt={game.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
                    className="object-cover transition-all duration-500 ease-out group-hover:scale-110 group-hover:brightness-110"
                  />

                  <span className="pointer-events-none absolute right-2 top-2 flex -translate-y-1 items-center gap-1 rounded-full border border-accent/60 bg-base/85 px-2.5 py-1 text-[11px] font-bold text-accent opacity-0 shadow-[0_0_15px_rgba(56,189,248,0.5)] backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <Zap className="h-3 w-3 fill-accent" />
                    <span>Top Up</span>
                  </span>
                </div>

                <div className="pt-3 pb-1">
                  <h3 className="truncate text-sm font-bold text-ink transition-colors duration-200 group-hover:text-accent">
                    {game.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs font-medium text-ink-muted transition-colors duration-200 group-hover:text-ink/80">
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