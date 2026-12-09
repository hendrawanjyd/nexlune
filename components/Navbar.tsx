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
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-base/90 backdrop-blur-xl">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="relative flex h-10 w-36 shrink-0 items-center justify-start overflow-hidden transition-transform duration-200 hover:scale-[1.03] active:scale-95"
          >
            <Image
              src="/images/logo-nexlune.png"
              alt="Nexlune"
              width={210}
              height={210}
              priority
              className="h-44 w-44 max-w-none -ml-4 object-contain"
            />
          </Link>

          <div ref={searchRef} className="group relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-hover:text-accent group-focus-within:text-accent" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onFocus={() => {
                if (results.length > 0) setIsOpen(true);
              }}
              placeholder="Cari game atau publisher..."
              className="w-full rounded-full border border-border-subtle bg-surface py-2.5 pl-11 pr-10 text-sm text-ink placeholder:text-ink-muted transition-all duration-200 hover:border-accent/50 hover:bg-surface-hover/80 focus:border-accent focus:bg-surface-hover focus:shadow-[0_0_20px_-6px_rgba(56,189,248,0.45)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted transition-all duration-200 hover:rotate-90 hover:bg-accent/15 hover:text-accent"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {isOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-accent/30 bg-surface shadow-2xl shadow-base/95">
                {isLoading ? (
                  <p className="px-4 py-3 text-sm text-ink-muted">Mencari game...</p>
                ) : results.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-ink-muted">Game tidak ditemukan</p>
                ) : (
                  <ul className="divide-y divide-border-subtle/70">
                    {results.map((game) => (
                      <li key={game.id}>
                        <Link
                          href={`/topup/${game.slug}`}
                          onClick={() => handleQueryChange("")}
                          className="group/item flex items-center gap-3 px-4 py-2.5 transition-all duration-200 hover:bg-surface-hover hover:pl-5"
                        >
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-base transition-colors group-hover/item:border-accent">
                            <Image
                              src={game.imageUrl}
                              alt={game.name}
                              fill
                              sizes="40px"
                              className="object-cover transition-transform duration-300 group-hover/item:scale-110"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink transition-colors group-hover/item:text-accent">
                              {game.name}
                            </p>
                            <p className="truncate text-xs text-ink-muted">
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

          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-200 hover:border-accent/40 sm:flex">
            <span className="inline-block h-3 w-4 rounded-xs bg-linear-to-b from-red-500 from-50% to-ink to-50%" />
            <span>ID / IDR</span>
          </div>
        </div>

        <nav className="flex items-center justify-between gap-4 border-t border-border-subtle/70">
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
                  className={`group flex shrink-0 items-center gap-2 px-3 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "text-accent"
                      : "text-ink-muted hover:text-accent"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 transition-all duration-200 ${
                      isActive
                        ? "text-accent drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]"
                        : "text-ink-muted group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-accent group-hover:drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <Link
            href="/login"
            className="btn-sheen group flex shrink-0 items-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-1.5 text-sm font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/15 hover:text-accent hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)] active:scale-95"
          >
            <LogIn className="h-4 w-4 text-accent transition-transform duration-200 group-hover:translate-x-0.5" />
            <span>Masuk</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}