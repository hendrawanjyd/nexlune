"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  Gamepad2,
  LayoutDashboard,
  LogIn,
  LogOut,
  ReceiptText,
  Search,
  User,
  X,
} from "lucide-react";
import {
  useRegion,
  type LanguageCode,
  type RegionCode,
} from "@/components/RegionContext";

type SearchGame = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  imageUrl: string;
};

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "MEMBER" | "ADMIN";
};

function IndonesiaFlag({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0 rounded-full`}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="24" height="12" fill="#CE1126" />
      <rect x="0" y="12" width="24" height="12" fill="#F4F6F8" />
    </svg>
  );
}

function MalaysiaFlag({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0 rounded-full`}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="24" height="24" fill="#F4F6F8" />
      <rect x="0" y="0" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="3.4" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="6.8" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="10.2" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="13.6" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="17" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="20.4" width="24" height="1.7" fill="#CC0001" />
      <rect x="0" y="0" width="12.5" height="12" fill="#010066" />
      <circle cx="5.8" cy="6" r="3.2" fill="#FFCC00" />
      <circle cx="6.8" cy="6" r="2.6" fill="#010066" />
      <circle cx="9.2" cy="6" r="1.4" fill="#FFCC00" />
    </svg>
  );
}

function UkFlag({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0 rounded-full`}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#F4F6F8" strokeWidth="4.2" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
      <path d="M12 0V24M0 12H24" stroke="#F4F6F8" strokeWidth="6" />
      <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.4" />
    </svg>
  );
}

const REGIONS: { code: RegionCode; label: string }[] = [
  { code: "ID", label: "Indonesia (IDR)" },
  { code: "MY", label: "Malaysia (MYR)" },
];

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: "ID", label: "ID" },
  { code: "EN", label: "EN" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { region, language, currency, setRegion, setLanguage } = useRegion();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchGame[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { label: "Topup", href: "/", icon: Gamepad2 },
    {
      label: language === "EN" ? "Check Transaction" : "Cek Transaksi",
      href: "/cek-transaksi",
      icon: ReceiptText,
    },
  ];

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
    if (!isRegionModalOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsRegionModalOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isRegionModalOpen]);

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

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) {
          setCurrentUser(json.data);
        }
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      router.push("/login?status=logout");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
    }
  }

  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  const isAdmin = currentUser?.role === "ADMIN";
  const accountHref = isAdmin ? "/admin" : "/dashboard";
  const isDashboardActive =
    pathname.startsWith("/dashboard") || pathname.startsWith("/admin");

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border-subtle bg-canvas/95">
        <div className="mx-auto max-w-[1440px] px-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 py-2.5 sm:h-16 sm:flex-nowrap sm:gap-6 sm:py-0">
            <Link
              href="/"
              className="order-1 relative flex h-9 w-28 shrink-0 items-center justify-start overflow-hidden transition-transform duration-200 hover:scale-[1.03] active:scale-95 sm:h-10 sm:w-36"
            >
              <Image
                src="/images/logo-nexlune.png"
                alt="Nexlune"
                width={210}
                height={210}
                priority
                className="h-36 w-36 max-w-none -ml-3 object-contain sm:h-44 sm:w-44 sm:-ml-4"
              />
            </Link>

            <div
              ref={searchRef}
              className="group order-3 relative w-full basis-full sm:order-2 sm:basis-auto sm:flex-1"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-hover:text-accent group-focus-within:text-accent sm:left-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                onFocus={() => {
                  if (results.length > 0) setIsOpen(true);
                }}
                placeholder={
                  language === "EN"
                    ? "Search games or publishers..."
                    : "Cari game atau publisher..."
                }
                className="w-full rounded-full border border-border-subtle bg-surface py-2 pl-10 pr-9 text-xs text-ink placeholder:text-ink-muted transition-all duration-200 hover:border-accent/50 hover:bg-surface-hover/80 focus:border-accent focus:bg-surface-hover focus:shadow-[0_0_20px_-6px_rgba(56,189,248,0.45)] focus:outline-none sm:py-2.5 sm:pl-11 sm:pr-10 sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => handleQueryChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted transition-all duration-200 hover:rotate-90 hover:bg-accent/15 hover:text-accent sm:right-3.5"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {isOpen && (
                <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-accent/30 bg-surface shadow-2xl shadow-canvas/95">
                  {isLoading ? (
                    <p className="px-4 py-3 text-sm text-ink-muted">
                      {language === "EN" ? "Searching games..." : "Mencari game..."}
                    </p>
                  ) : results.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-ink-muted">
                      {language === "EN" ? "Game not found" : "Game tidak ditemukan"}
                    </p>
                  ) : (
                    <ul className="divide-y divide-border-subtle/70">
                      {results.map((game) => (
                        <li key={game.id}>
                          <Link
                            href={`/topup/${game.slug}`}
                            onClick={() => handleQueryChange("")}
                            className="group/item flex items-center gap-3 px-4 py-2.5 transition-all duration-200 hover:bg-surface-hover hover:pl-5"
                          >
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-canvas transition-colors group-hover/item:border-accent">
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

            <button
              type="button"
              onClick={() => setIsRegionModalOpen(true)}
              aria-label="Pilih lokasi dan bahasa"
              className={`btn-sheen order-2 ml-auto flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 sm:order-3 sm:ml-0 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs ${
                isRegionModalOpen
                  ? "border-accent bg-accent/15 text-accent shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)]"
                  : "border-border-subtle bg-surface text-ink hover:border-accent hover:bg-accent/15 hover:text-accent hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)]"
              }`}
            >
              {region === "MY" ? (
                <MalaysiaFlag className="h-4 w-4" />
              ) : (
                <IndonesiaFlag className="h-4 w-4" />
              )}
              <span>
                {language} / {currency}
              </span>
            </button>
          </div>

          <nav className="flex items-center justify-between gap-2 border-t border-border-subtle/70 sm:gap-4">
            <div className="no-scrollbar flex items-center gap-0.5 overflow-x-auto sm:gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/" || pathname.startsWith("/topup")
                    : item.href === "/cek-transaksi"
                      ? pathname.startsWith("/cek-transaksi") ||
                        pathname.startsWith("/invoice")
                      : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex shrink-0 items-center gap-1.5 px-2.5 py-2.5 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-3 sm:py-3 sm:text-sm ${
                      isActive
                        ? "text-accent"
                        : "text-ink-muted hover:text-accent"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 transition-all duration-200 sm:h-4 sm:w-4 ${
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

            {currentUser ? (
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={accountHref}
                  className={`btn-sheen inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition-all duration-200 active:scale-95 sm:px-3.5 sm:text-sm ${
                    isDashboardActive
                      ? "border-transparent bg-accent font-extrabold text-canvas shadow-[0_0_24px_-6px_rgba(56,189,248,0.65)] hover:bg-accent-soft"
                      : "border-accent/40 bg-accent/12 font-bold text-accent hover:border-accent hover:bg-accent/20"
                  }`}
                >
                  {isAdmin ? (
                    <LayoutDashboard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  ) : (
                    <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  )}
                  <span className="max-w-[110px] truncate sm:max-w-[150px]">
                    {currentUser.name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  title={language === "EN" ? "Sign Out" : "Keluar"}
                  aria-label={language === "EN" ? "Sign Out" : "Keluar"}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-muted transition-colors hover:border-rose-500/45 hover:bg-rose-500/12 hover:text-rose-400 active:scale-95 disabled:opacity-50 sm:h-9 sm:w-9"
                >
                  <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn-sheen group flex shrink-0 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/15 hover:text-accent hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)] active:scale-95 sm:gap-2 sm:px-4 sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
                <span>{language === "EN" ? "Sign In" : "Masuk"}</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!isRegionModalOpen}
        onClick={() => setIsRegionModalOpen(false)}
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 transition-all duration-250 ease-out ${
          isRegionModalOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-subtle bg-surface p-5 shadow-2xl shadow-black/70 transition-all duration-250 ease-out sm:p-6 ${
            isRegionModalOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsRegionModalOpen(false)}
            aria-label="Tutup modal"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>

          <div>
            <h2 className="text-sm font-bold text-ink sm:text-base">
              {language === "EN" ? "Location" : "Lokasi"}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:mt-3.5 sm:grid-cols-2 sm:gap-3">
              {REGIONS.map((item) => {
                const isSelected = region === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setRegion(item.code)}
                    className={`btn-sheen flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 sm:px-4 sm:py-3 sm:text-sm ${
                      isSelected
                        ? "border-accent/50 bg-accent/8 text-accent/90 shadow-[0_0_12px_-6px_rgba(56,189,248,0.25)]"
                        : "border-border-subtle bg-surface text-ink-muted hover:border-accent/50 hover:bg-accent/8 hover:text-accent/90"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.code === "MY" ? (
                        <MalaysiaFlag className="h-5 w-5" />
                      ) : (
                        <IndonesiaFlag className="h-5 w-5" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 text-accent" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 sm:mt-6">
            <h2 className="text-sm font-bold text-ink sm:text-base">
              {language === "EN" ? "Language" : "Bahasa"}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-3.5 sm:gap-3">
              {LANGUAGES.map((item) => {
                const isSelected = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={`btn-sheen flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 sm:px-4 sm:py-3 sm:text-sm ${
                      isSelected
                        ? "border-accent/50 bg-accent/8 text-accent/90 shadow-[0_0_12px_-6px_rgba(56,189,248,0.25)]"
                        : "border-border-subtle bg-surface text-ink-muted hover:border-accent/50 hover:bg-accent/8 hover:text-accent/90"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      {item.code === "EN" ? (
                        <UkFlag className="h-5 w-5" />
                      ) : (
                        <IndonesiaFlag className="h-5 w-5" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 text-accent" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
