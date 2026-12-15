"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ClipboardPaste,
  Clock,
  Copy,
  CreditCard,
  History,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useRegion } from "@/components/RegionContext";

export type OrderRecord = {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  paidAt: string | null;
  amount: number;
  discount: number;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  gameSlug: string;
  gameName: string;
  gamePublisher: string;
  gameImageUrl: string;
  productName: string;
  promoCode: string | null;
  maskedUserId: string;
  gameZoneId: string | null;
  gameNickname: string | null;
  maskedEmail: string | null;
};

type SearchMode = "invoice" | "email" | "userid";
type StatusFilter = "ALL" | "SUCCESS" | "PENDING" | "FAILED";

const MYR_RATE = 3600;
const RECENT_SEARCH_KEY = "nexlune_recent_searches";
const EMPTY_SEARCHES: string[] = [];

let recentListeners: Array<() => void> = [];
let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_SEARCHES;

function subscribeRecentSearches(callback: () => void) {
  recentListeners.push(callback);
  return () => {
    recentListeners = recentListeners.filter((fn) => fn !== callback);
  };
}

function getRecentSearchesSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_SEARCHES;
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedParsed = Array.isArray(parsed)
      ? parsed
          .filter((item): item is string => typeof item === "string")
          .slice(0, 4)
      : EMPTY_SEARCHES;
    return cachedParsed;
  } catch {
    return EMPTY_SEARCHES;
  }
}

function getRecentSearchesServerSnapshot(): string[] {
  return EMPTY_SEARCHES;
}

function saveRecentSearch(value: string) {
  if (typeof window === "undefined") return;
  const trimmed = value.trim();
  if (!trimmed) return;
  try {
    const current = getRecentSearchesSnapshot();
    const next = [
      trimmed,
      ...current.filter((item) => item !== trimmed),
    ].slice(0, 4);
    const raw = JSON.stringify(next);
    window.localStorage.setItem(RECENT_SEARCH_KEY, raw);
    cachedRaw = raw;
    cachedParsed = next;
    recentListeners.forEach((fn) => fn());
  } catch {
    return;
  }
}

const PAYMENT_LABELS: Record<string, string> = {
  qris: "QRIS",
  gopay: "GoPay",
  dana: "DANA",
  bca_va: "BCA Virtual Account",
  bni_va: "BNI Virtual Account",
};

const PAYMENT_SHORT_LABELS: Record<string, string> = {
  qris: "QRIS",
  gopay: "GoPay",
  dana: "DANA",
  bca_va: "BCA VA",
  bni_va: "BNI VA",
};

function TrackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M5 3.5C5 2.67157 5.67157 2 6.5 2H17.5C18.3284 2 19 2.67157 19 3.5V21.2C19 21.82 18.28 22.17 17.79 21.79L15.5 20L13.21 21.79C12.5 22.34 11.5 22.34 10.79 21.79L8.5 20L6.21 21.79C5.72 22.17 5 21.82 5 21.2V3.5Z"
        fill="#38BDF8"
      />
      <rect x="8" y="6.5" width="8" height="2" rx="1" fill="#0B1120" />
      <rect x="8" y="10.5" width="8" height="2" rx="1" fill="#0B1120" />
      <rect x="8" y="14.5" width="5" height="2" rx="1" fill="#0B1120" />
    </svg>
  );
}

function RecentBoltIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient
          id="nexluneBolt"
          x1="4"
          y1="2"
          x2="20"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      </defs>
      <path
        d="M13.5 2L4.5 13.2H11.4L10.3 22L19.5 10.8H12.6L13.5 2Z"
        fill="url(#nexluneBolt)"
      />
    </svg>
  );
}

function formatPrice(idrValue: number, currency: "IDR" | "MYR") {
  if (currency === "MYR") {
    return `RM ${(idrValue / MYR_RATE).toFixed(2)}`;
  }
  return `Rp ${idrValue.toLocaleString("id-ID")}`;
}

function formatDateTime(isoString: string, isEn: boolean) {
  return new Intl.DateTimeFormat(isEn ? "en-GB" : "id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
}

function getStatusStyle(status: string, isEn: boolean) {
  if (status === "SUCCESS") {
    return {
      label: isEn ? "Success" : "Berhasil",
      pillClass: "border-emerald-500/35 bg-emerald-500/12 text-emerald-400",
      dotClass: "bg-emerald-400",
    };
  }
  if (status === "PROCESSING") {
    return {
      label: isEn ? "Processing" : "Diproses",
      pillClass: "border-sky-500/35 bg-sky-500/12 text-sky-400",
      dotClass: "bg-sky-400",
    };
  }
  if (status === "PENDING") {
    return {
      label: isEn ? "Pending" : "Menunggu",
      pillClass: "border-amber-500/35 bg-amber-500/12 text-amber-400",
      dotClass: "bg-amber-400",
    };
  }
  if (status === "EXPIRED") {
    return {
      label: isEn ? "Expired" : "Kedaluwarsa",
      pillClass: "border-rose-500/35 bg-rose-500/12 text-rose-400",
      dotClass: "bg-rose-400",
    };
  }
  return {
    label: isEn ? "Failed" : "Gagal",
    pillClass: "border-rose-500/35 bg-rose-500/12 text-rose-400",
    dotClass: "bg-rose-400",
  };
}

export default function TransactionChecker({
  recentOrders,
}: {
  recentOrders: OrderRecord[];
}) {
  const { language, currency } = useRegion();
  const router = useRouter();
  const isEn = language === "EN";

  const recentSearches = useSyncExternalStore(
    subscribeRecentSearches,
    getRecentSearchesSnapshot,
    getRecentSearchesServerSnapshot
  );

  const [searchMode, setSearchMode] = useState<SearchMode>("invoice");
  const [queryInput, setQueryInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [searchResults, setSearchResults] = useState<OrderRecord[] | null>(null);
  const [appliedQueryLabel, setAppliedQueryLabel] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("ALL");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    recentOrders[0]?.id ?? null
  );
  const [copiedInvoice, setCopiedInvoice] = useState<string | null>(null);

  const sourceList = searchResults ?? recentOrders;
  const displayedOrders = sourceList.filter((order) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "SUCCESS") return order.status === "SUCCESS";
    if (activeFilter === "PENDING") {
      return order.status === "PENDING" || order.status === "PROCESSING";
    }
    return order.status === "FAILED" || order.status === "EXPIRED";
  });

  const activeOrder =
    displayedOrders.find((order) => order.id === selectedOrderId) ??
    displayedOrders[0] ??
    null;

  const modeTabs: {
    id: SearchMode;
    label: string;
    placeholder: string;
    helper: string;
  }[] = [
    {
      id: "invoice",
      label: isEn ? "Invoice Number" : "Nomor Invoice",
      placeholder: isEn
        ? "Enter invoice number (e.g. INV-NX-261215-9110)"
        : "Masukkan nomor invoice (contoh INV-NX-261215-9110)",
      helper: isEn
        ? "Enter the invoice number from your receipt. Forgot your invoice? Switch to Buyer Email or Game ID above."
        : "Masukkan nomor invoice sesuai struk pembayaran Anda. Lupa nomor invoice? Gunakan tab Email Pembeli atau ID Akun Game di kanan atas.",
    },
    {
      id: "email",
      label: isEn ? "Buyer Email" : "Email Pembeli",
      placeholder: isEn
        ? "Enter receipt email used at checkout"
        : "Masukkan email bukti transaksi saat pembelian",
      helper: isEn
        ? "Enter the exact email address used during checkout to display all transactions linked to your email."
        : "Masukkan alamat email yang Anda pakai saat checkout untuk menampilkan seluruh riwayat pesanan Anda di Nexlune.",
    },
    {
      id: "userid",
      label: isEn ? "Game ID" : "ID Akun Game",
      placeholder: isEn
        ? "Enter game User ID, UID, or Username"
        : "Masukkan User ID, UID, atau Username akun game",
      helper: isEn
        ? "Enter only the primary User ID, UID, Player Tag, or Username used at top-up without Zone ID. Example 987654321."
        : "Masukkan User ID, UID, Player Tag, atau Username utama akun game Anda tanpa Zone ID. Contoh 987654321.",
    },
  ];

  const activeModeMeta =
    modeTabs.find((tab) => tab.id === searchMode) ?? modeTabs[0];

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: "ALL", label: isEn ? "All" : "Semua" },
    { id: "SUCCESS", label: isEn ? "Success" : "Berhasil" },
    { id: "PENDING", label: isEn ? "Pending" : "Menunggu" },
    { id: "FAILED", label: isEn ? "Failed" : "Gagal" },
  ];

  async function executeLookup(rawValue: string, mode: SearchMode) {
    setErrorMessage(null);
    const cleaned =
      mode === "invoice" ? rawValue.trim().toUpperCase() : rawValue.trim();

    if (!cleaned) {
      setErrorMessage(
        isEn
          ? "Please enter a search keyword first"
          : "Silakan masukkan kata kunci pencarian terlebih dahulu"
      );
      return;
    }

    setIsSearching(true);
    try {
      const params = new URLSearchParams({
        mode,
        q: cleaned,
      });
      const res = await fetch(`/api/orders/lookup?${params.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMessage(
          json.message ||
            (isEn ? "Transaction not found" : "Transaksi tidak ditemukan")
        );
        return;
      }

      const foundOrders = json.data as OrderRecord[];
      setSearchResults(foundOrders);
      setAppliedQueryLabel(cleaned);
      setActiveFilter("ALL");
      setSelectedOrderId(foundOrders[0]?.id ?? null);

      if (mode === "invoice") {
        saveRecentSearch(cleaned);
      }
    } catch {
      setErrorMessage(
        isEn
          ? "Connection error while searching transactions"
          : "Terjadi kesalahan koneksi saat mencari transaksi"
      );
    } finally {
      setIsSearching(false);
    }
  }

  function handleSubmitSearch(e: FormEvent) {
    e.preventDefault();
    executeLookup(queryInput, searchMode);
  }

  function handleResetSearch() {
    setSearchResults(null);
    setAppliedQueryLabel(null);
    setQueryInput("");
    setErrorMessage(null);
    setActiveFilter("ALL");
    setSelectedOrderId(recentOrders[0]?.id ?? null);
  }

  function handleQuickInvoice(invoiceNumber: string) {
    setSearchMode("invoice");
    setQueryInput(invoiceNumber);
    executeLookup(invoiceNumber, "invoice");
  }

  async function handlePasteClipboard() {
    setErrorMessage(null);
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setQueryInput(
          searchMode === "invoice" ? text.trim().toUpperCase() : text.trim()
        );
      }
    } catch {
      setErrorMessage(
        isEn
          ? "Clipboard blocked by browser, paste manually"
          : "Akses clipboard dibatasi browser, tempel secara manual"
      );
    }
  }

  async function handleCopyInvoice(invoiceNumber: string) {
    try {
      await navigator.clipboard.writeText(invoiceNumber);
      setCopiedInvoice(invoiceNumber);
      setTimeout(() => setCopiedInvoice(null), 1800);
    } catch {
      setCopiedInvoice(null);
    }
  }

  function handleRefreshList() {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 750);
  }

  const quickChips =
    recentSearches.length > 0
      ? recentSearches
      : recentOrders.slice(0, 2).map((order) => order.invoiceNumber);

  const activeServiceFee = activeOrder
    ? Math.max(
        activeOrder.totalAmount -
          Math.max(activeOrder.amount - activeOrder.discount, 0),
        0
      )
    : 0;

  const isSuccess = activeOrder?.status === "SUCCESS";
  const isPending =
    activeOrder?.status === "PENDING" || activeOrder?.status === "PROCESSING";
  const isFailed =
    activeOrder?.status === "FAILED" || activeOrder?.status === "EXPIRED";

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-3.5 py-7 sm:px-6 sm:py-9 lg:px-8">
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <TrackIcon />
            <h1 className="text-lg font-extrabold tracking-wide text-ink uppercase sm:text-xl">
              {isEn ? "Track Transaction" : "Lacak Transaksi"}
            </h1>
          </div>

          <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1">
            {modeTabs.map((tab) => {
              const isModeActive = searchMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSearchMode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                    isModeActive
                      ? "bg-accent text-canvas shadow-[0_0_16px_-6px_rgba(56,189,248,0.7)]"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleSubmitSearch}
          className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="group relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-focus-within:text-accent" />
              <input
                type={searchMode === "email" ? "email" : "text"}
                value={queryInput}
                onChange={(e) => {
                  setQueryInput(
                    searchMode === "invoice"
                      ? e.target.value.toUpperCase()
                      : e.target.value
                  );
                  setErrorMessage(null);
                }}
                placeholder={activeModeMeta.placeholder}
                className={`w-full rounded-full border border-border-subtle bg-[#1C212B] py-3 pl-11 pr-20 text-xs font-semibold text-ink placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-ink-muted/65 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)] focus:outline-none sm:text-sm ${
                  searchMode === "invoice" ? "font-mono uppercase" : ""
                }`}
              />

              <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                {queryInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryInput("");
                      setErrorMessage(null);
                    }}
                    aria-label={isEn ? "Clear input" : "Hapus input"}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  title={isEn ? "Paste from clipboard" : "Tempel dari clipboard"}
                  aria-label={isEn ? "Paste" : "Tempel"}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/10 hover:text-accent"
                >
                  <ClipboardPaste className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="btn-sheen flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-extrabold text-canvas shadow-[0_0_22px_-6px_rgba(56,189,248,0.6)] transition-all duration-200 hover:bg-accent-soft active:scale-95 disabled:opacity-60"
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span>
                {isSearching
                  ? isEn
                    ? "Searching..."
                    : "Mencari..."
                  : isEn
                    ? "Track Order"
                    : "Lacak Pesanan"}
              </span>
            </button>
          </div>

          <div className="mt-3.5 flex flex-col gap-3 px-1 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-[11px] leading-relaxed italic text-ink-muted/85">
              {activeModeMeta.helper}
            </p>

            {quickChips.length > 0 && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                  <History className="h-3.5 w-3.5" />
                  <span>
                    {recentSearches.length > 0
                      ? isEn
                        ? "Recent searches"
                        : "Terakhir dicari"
                      : isEn
                        ? "Quick try"
                        : "Coba cepat"}
                  </span>
                </span>

                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleQuickInvoice(chip)}
                    className="rounded-lg border border-border-subtle bg-[#161D2A] px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-muted transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>

          {errorMessage && (
            <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <RecentBoltIcon />
            <h2 className="text-lg font-extrabold tracking-wide text-ink uppercase sm:text-xl">
              {appliedQueryLabel
                ? isEn
                  ? "Search Results"
                  : "Hasil Pencarian"
                : isEn
                  ? "Recent Transactions"
                  : "Transaksi Terbaru"}
            </h2>
            {appliedQueryLabel && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/12 px-2.5 py-1 text-xs font-semibold text-accent transition-colors hover:bg-accent/20"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{isEn ? "Reset" : "Tampilkan Semua"}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1">
              {filterTabs.map((tab) => {
                const isTabActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                      isTabActive
                        ? "bg-accent text-canvas shadow-[0_0_16px_-6px_rgba(56,189,248,0.7)]"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {!appliedQueryLabel && (
              <button
                type="button"
                onClick={handleRefreshList}
                disabled={isRefreshing}
                aria-label={isEn ? "Refresh list" : "Perbarui daftar"}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink-muted transition-colors hover:border-white/20 hover:text-ink disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">
                  {isEn ? "Refresh" : "Perbarui"}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border-subtle bg-surface p-2.5 sm:p-3 lg:col-span-7">
            {displayedOrders.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-sm font-bold text-ink">
                  {isEn ? "No transactions found" : "Tidak ada transaksi ditemukan"}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {isEn
                    ? "Try switching the status filter or resetting the search."
                    : "Coba ubah filter status atau tampilkan semua pesanan terbaru."}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {displayedOrders.map((order) => {
                  const statusStyle = getStatusStyle(order.status, isEn);
                  const isSelected = activeOrder?.id === order.id;
                  const paymentLabel = order.paymentMethod
                    ? PAYMENT_SHORT_LABELS[order.paymentMethod] ??
                      order.paymentMethod.toUpperCase()
                    : "Midtrans";

                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`group flex w-full items-center justify-between gap-3.5 rounded-xl border px-3.5 py-3 text-left transition-all duration-150 sm:px-4 sm:py-3.5 ${
                        isSelected
                          ? "border-accent/70 bg-[#161D2A] shadow-[0_8px_22px_-12px_rgba(56,189,248,0.5)] ring-1 ring-accent/30"
                          : "border-transparent bg-transparent hover:border-white/10 hover:bg-[#161D2A]/60"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-canvas">
                          <Image
                            src={order.gameImageUrl}
                            alt={order.gameName}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-bold transition-colors ${
                              isSelected
                                ? "text-accent"
                                : "text-ink group-hover:text-accent"
                            }`}
                          >
                            {order.gameName}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {order.productName}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
                            <span className="font-mono font-semibold text-ink/85">
                              {order.invoiceNumber}
                            </span>
                            <span className="rounded bg-white/6 px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                              {paymentLabel}
                            </span>
                            <span className="hidden sm:inline">
                              {formatDateTime(order.createdAt, isEn)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
                        <p className="text-sm font-extrabold text-accent">
                          {formatPrice(order.totalAmount, currency)}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusStyle.pillClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`}
                          />
                          <span>{statusStyle.label}</span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:col-span-5">
            {activeOrder ? (
              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-[#131924]">
                <div className="flex items-start justify-between gap-3 p-5">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-canvas">
                      <Image
                        src={activeOrder.gameImageUrl}
                        alt={activeOrder.gameName}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-ink sm:text-base">
                        {activeOrder.gameName}
                      </p>
                      <p className="truncate text-xs font-semibold text-accent">
                        {activeOrder.productName}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {activeOrder.gamePublisher}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                      getStatusStyle(activeOrder.status, isEn).pillClass
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        getStatusStyle(activeOrder.status, isEn).dotClass
                      }`}
                    />
                    <span>{getStatusStyle(activeOrder.status, isEn).label}</span>
                  </span>
                </div>

                <div className="px-5 pb-5">
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border-subtle bg-surface/75 p-3">
                    <div className="flex flex-col items-center text-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                      <p className="mt-1.5 text-[11px] font-bold text-ink">
                        {isEn ? "Created" : "Dibuat"}
                      </p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          isSuccess
                            ? "bg-emerald-500/20 text-emerald-400"
                            : isPending
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-rose-500/20 text-rose-400"
                        }`}
                      >
                        {isSuccess ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : isPending ? (
                          <Clock className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <p className="mt-1.5 text-[11px] font-bold text-ink">
                        {isSuccess
                          ? isEn
                            ? "Paid"
                            : "Lunas"
                          : isPending
                            ? isEn
                              ? "Awaiting Pay"
                              : "Menunggu"
                            : isEn
                              ? "Cancelled"
                              : "Batal"}
                      </p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                          isSuccess
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-white/8 text-ink-muted"
                        }`}
                      >
                        {isSuccess ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : isFailed ? (
                          <X className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <p
                        className={`mt-1.5 text-[11px] font-bold ${
                          isSuccess ? "text-ink" : "text-ink-muted"
                        }`}
                      >
                        {isSuccess
                          ? isEn
                            ? "Delivered"
                            : "Terkirim"
                          : isEn
                            ? "Delivery"
                            : "Pengiriman"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative border-t border-dashed border-border-subtle">
                  <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-border-subtle bg-canvas" />
                  <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-border-subtle bg-canvas" />
                </div>

                <div className="space-y-2.5 p-5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-muted">
                      {isEn ? "Invoice" : "Nomor Invoice"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyInvoice(activeOrder.invoiceNumber)}
                      className="inline-flex items-center gap-1.5 font-mono font-bold text-ink transition-colors hover:text-accent"
                    >
                      <span>{activeOrder.invoiceNumber}</span>
                      {copiedInvoice === activeOrder.invoiceNumber ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-ink-muted" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-muted">
                      {isEn ? "Account ID" : "ID Akun"}
                    </span>
                    <span className="font-semibold text-ink">
                      {activeOrder.gameZoneId
                        ? `${activeOrder.maskedUserId} (${activeOrder.gameZoneId})`
                        : activeOrder.maskedUserId}
                    </span>
                  </div>

                  {activeOrder.gameNickname && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-ink-muted">Nickname</span>
                      <span className="font-bold text-emerald-400">
                        {activeOrder.gameNickname}
                      </span>
                    </div>
                  )}

                  {activeOrder.maskedEmail && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-ink-muted">Email</span>
                      <span className="font-semibold text-ink">
                        {activeOrder.maskedEmail}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-muted">
                      {isEn ? "Payment Method" : "Metode Pembayaran"}
                    </span>
                    <span className="font-semibold text-ink">
                      {activeOrder.paymentMethod
                        ? PAYMENT_LABELS[activeOrder.paymentMethod] ??
                          activeOrder.paymentMethod.toUpperCase()
                        : "Midtrans"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-muted">
                      {isEn ? "Order Time" : "Waktu Pesanan"}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatDateTime(activeOrder.createdAt, isEn)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-border-subtle px-5 py-4 text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">
                        {isEn ? "Item Price" : "Harga Item"}
                      </span>
                      <span className="font-semibold text-ink">
                        {formatPrice(activeOrder.amount, currency)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-ink-muted">
                        {isEn ? "Service Fee" : "Biaya Layanan"}
                      </span>
                      <span className="font-semibold text-ink">
                        {activeServiceFee === 0
                          ? isEn
                            ? "Free"
                            : "Gratis"
                          : formatPrice(activeServiceFee, currency)}
                      </span>
                    </div>

                    {activeOrder.discount > 0 && (
                      <div className="flex items-center justify-between text-emerald-400">
                        <span>
                          {isEn ? "Promo" : "Diskon"}{" "}
                          {activeOrder.promoCode ? `(${activeOrder.promoCode})` : ""}
                        </span>
                        <span className="font-bold">
                          -{formatPrice(activeOrder.discount, currency)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-sm">
                      <span className="font-bold text-ink">
                        {isEn ? "Total" : "Total Bayar"}
                      </span>
                      <span className="font-extrabold text-accent">
                        {formatPrice(activeOrder.totalAmount, currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 border-t border-border-subtle bg-surface/60 p-4 sm:grid-cols-2">
                  <Link
                    href={`/invoice/${activeOrder.invoiceNumber}`}
                    className="btn-sheen flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-extrabold text-canvas shadow-[0_0_20px_-6px_rgba(56,189,248,0.65)] transition-all duration-200 hover:bg-accent-soft active:scale-95"
                  >
                    {isPending ? (
                      <CreditCard className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                    <span>
                      {isPending
                        ? isEn
                          ? "Continue Payment"
                          : "Lanjutkan Bayar"
                        : isEn
                          ? "Full Receipt"
                          : "Buka Struk"}
                    </span>
                  </Link>

                  <Link
                    href={`/topup/${activeOrder.gameSlug}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-[#161D2A] px-4 py-2.5 text-xs font-bold text-ink transition-colors hover:border-accent/60 hover:text-accent active:scale-95"
                  >
                    <span>{isEn ? "Order Again" : "Top Up Lagi"}</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center">
                <p className="text-sm font-bold text-ink">
                  {isEn ? "No order selected" : "Belum ada pesanan dipilih"}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {isEn
                    ? "Search an invoice or pick a transaction on the left to inspect its live progress."
                    : "Cari transaksi di atas atau pilih pesanan di sebelah kiri untuk melihat detail pelacakan."}
                </p>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}