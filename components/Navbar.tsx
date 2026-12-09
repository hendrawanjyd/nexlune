"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gamepad2,
  LogIn,
  ReceiptText,
  Search,
  TicketPercent,
  Trophy,
  X,
} from "lucide-react";

type SearchGame = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  imageUrl: string;
};

const NAV_ITEMS = [
  { label: "Topup", href: "/", icon: Gamepad2 },
  { label: "Cek Transaksi", href: "/invoice", icon: ReceiptText },
  { label: "Promo", href: "/promo", icon: TicketPercent },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
];

export default function Navbar() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchGame[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    let cancelled = false;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/games?search=${encodeURIComponent(trimmed)}`);
        const json = await res.json();
        if (!cancelled && json.success) {
          setResults(json.data);
          setIsOpen(true);
        }
      } catch {
        if (!cancelled) {
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function handleQueryChange(value: string) {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-ice/10 bg-navy/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/images/logo-nexlune.png"
              alt="Nexlune"
              width={136}
              height={36}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>

          <div ref={searchRef} className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ice/70" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onFocus={() => {
                if (results.length > 0) setIsOpen(true);
              }}
              placeholder="Cari game atau publisher..."
              className="w-full rounded-xl border border-ice/15 bg-slate-blue/80 py-2.5 pl-10 pr-9 text-sm text-cloud placeholder:text-ice/60 transition-colors focus:border-glacier focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ice/70 hover:text-cloud"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {isOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-ice/15 bg-slate-blue shadow-2xl">
                {isLoading ? (
                  <p className="px-4 py-3 text-sm text-ice/80">Mencari game...</p>
                ) : results.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-ice/80">Game tidak ditemukan</p>
                ) : (
                  <ul className="divide-y divide-ice/10">
                    {results.map((game) => (
                      <li key={game.id}>
                        <Link
                          href={`/topup/${game.slug}`}
                          onClick={() => handleQueryChange("")}
                          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-navy/60"
                        >
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-navy">
                            <Image
                              src={game.imageUrl}
                              alt={game.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-cloud">
                              {game.name}
                            </p>
                            <p className="truncate text-xs text-ice/75">
                              {game.publisher}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-xl border border-ice/15 bg-slate-blue/70 px-3 py-2 text-xs font-semibold text-cloud sm:flex">
            <span className="inline-block h-3 w-4 rounded-xs bg-gradient-to-b from-red-500 from-50% to-cloud to-50%" />
            <span>ID / IDR</span>
          </div>
        </div>

        <nav className="flex items-center justify-between gap-4 border-t border-ice/10">
          <div className="flex items-center gap-1 overflow-x-auto sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/topup")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex shrink-0 items-center gap-2 px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-glacier"
                      : "text-ice/80 hover:text-cloud"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-glacier" />
                  )}
                </Link>
              );
            })}
          </div>

          <Link
            href="/login"
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-ice/90 transition-colors hover:bg-slate-blue hover:text-cloud"
          >
            <LogIn className="h-4 w-4" />
            <span>Masuk</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}