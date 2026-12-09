"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useRegion } from "@/components/RegionContext";

type GameItem = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  category: string;
  imageUrl: string;
  isPopular: boolean;
};

const CATALOG_ORDER = [
  "clash-of-clans",
  "clash-royale",
  "hay-day",
  "brawl-stars",
  "sausage-man",
  "monopoly-go",
  "valorant",
  "call-of-duty-mobile",
  "delta-force",
  "apex-legends",
  "efootball",
  "fc-mobile",
];

function TrendingFlameIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="flameOuter" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FF9A3C" />
          <stop offset="55%" stopColor="#FF5E2B" />
          <stop offset="100%" stopColor="#D92D20" />
        </linearGradient>
        <linearGradient id="flameInner" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFF08A" />
          <stop offset="100%" stopColor="#FF8A00" />
        </linearGradient>
      </defs>
      <path
        d="M12.6 2.2C12.9 5.5 10.6 7.3 9.2 9.1C8.3 10.2 8.2 11.4 8.5 12.4C7.4 11.5 7 10.1 7.2 8.7C5.1 10.4 4 12.8 4 15.1C4 19.3 7.5 22 12 22C16.7 22 20 18.7 20 14.3C20 9.4 16.5 4.8 12.6 2.2Z"
        fill="url(#flameOuter)"
      />
      <path
        d="M12.2 11.5C12.4 13.3 11 14.4 10.3 15.6C9.6 16.8 10.2 18.8 12.1 18.8C14 18.8 15.4 17.3 15.4 15.4C15.4 13.7 14 12.3 12.2 11.5Z"
        fill="url(#flameInner)"
      />
    </svg>
  );
}

function GamepadFlatIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 sm:h-6 sm:w-6"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="padBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <path
        d="M6.8 6.5H17.2C19.6 6.5 21.4 8.3 21.7 10.7L22.3 15.1C22.6 17.2 21 19 18.9 19C17.6 19 16.5 18.3 15.9 17.2L14.9 15.5H9.1L8.1 17.2C7.5 18.3 6.4 19 5.1 19C3 19 1.4 17.2 1.7 15.1L2.3 10.7C2.6 8.3 4.4 6.5 6.8 6.5Z"
        fill="url(#padBody)"
      />
      <path
        d="M7.5 9.8V13.2M5.8 11.5H9.2"
        stroke="#121316"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="15.8" cy="10.5" r="1.1" fill="#121316" />
      <circle cx="17.8" cy="12.5" r="1.1" fill="#121316" />
    </svg>
  );
}

export default function HomeCatalog({ games }: { games: GameItem[] }) {
  const { language } = useRegion();
  const isEn = language === "EN";

  const trendingGames = games.filter((game) => game.isPopular);

  const catalogGames = games
    .filter((game) => !game.isPopular)
    .sort((a, b) => {
      const indexA = CATALOG_ORDER.indexOf(a.slug);
      const indexB = CATALOG_ORDER.indexOf(b.slug);
      const safeA = indexA === -1 ? 999 : indexA;
      const safeB = indexB === -1 ? 999 : indexB;
      return safeA - safeB;
    });

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-3.5 pt-6 pb-4 sm:space-y-10 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8">
      <section>
        <div className="mb-4 sm:mb-5">
          <div className="flex items-center gap-2">
            <TrendingFlameIcon />
            <h2 className="text-base font-extrabold tracking-wide text-ink uppercase sm:text-lg">
              Trending
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            {isEn
              ? "Here are some of the most popular games right now"
              : "Berikut adalah beberapa game yang paling populer saat ini"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {trendingGames.map((game) => (
            <Link
              key={game.id}
              href={`/topup/${game.slug}`}
              className="card-sheen group relative flex items-center gap-3 rounded-2xl border border-border-subtle bg-surface p-2.5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent hover:bg-surface-hover hover:shadow-[0_14px_35px_-8px_rgba(56,189,248,0.45)] active:scale-[0.98] sm:gap-4 sm:p-3.5"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-canvas transition-all duration-300 group-hover:border-accent/80 group-hover:shadow-[0_0_18px_-4px_rgba(56,189,248,0.6)] sm:h-18 sm:w-18">
                <Image
                  src={game.imageUrl}
                  alt={game.name}
                  fill
                  sizes="(max-width: 640px) 56px, 72px"
                  className="object-cover transition-all duration-300 group-hover:scale-110 group-hover:brightness-110"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-bold text-ink transition-colors duration-200 group-hover:text-accent sm:text-base">
                  {game.name}
                </h3>
                <p className="mt-0.5 truncate text-xs font-medium text-ink-muted transition-colors duration-200 group-hover:text-ink/80">
                  {game.publisher}
                </p>
              </div>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-canvas/60 text-ink-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-accent group-hover:bg-accent group-hover:text-canvas group-hover:shadow-[0_0_16px_rgba(56,189,248,0.75)] sm:h-9 sm:w-9">
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 sm:mb-5">
          <div className="flex items-center gap-2">
            <GamepadFlatIcon />
            <h2 className="text-base font-extrabold tracking-wide text-ink uppercase sm:text-lg">
              {isEn ? "More Games" : "Game Lainnya"}
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            {isEn
              ? "Other favorite games with instant top-up delivery"
              : "Pilihan game favorit lainnya dengan proses top up instan"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
          {catalogGames.map((game) => (
            <Link
              key={game.id}
              href={`/topup/${game.slug}`}
              className="card-sheen group relative flex flex-col rounded-2xl border border-border-subtle bg-surface p-2.5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-accent hover:bg-surface-hover hover:shadow-[0_18px_40px_-10px_rgba(56,189,248,0.45)] active:scale-[0.97] sm:p-3"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border-subtle/80 bg-canvas transition-colors duration-300 group-hover:border-accent/60">
                <Image
                  src={game.imageUrl}
                  alt={game.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
                  className="object-cover transition-all duration-500 ease-out group-hover:scale-110 group-hover:brightness-110"
                />
              </div>

              <div className="pt-2.5 pb-0.5 sm:pt-3 sm:pb-1">
                <h3 className="truncate text-xs font-bold text-ink transition-colors duration-200 group-hover:text-accent sm:text-sm">
                  {game.name}
                </h3>
                <p className="mt-0.5 truncate text-[11px] font-medium text-ink-muted transition-colors duration-200 group-hover:text-ink/80 sm:text-xs">
                  {game.publisher}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}