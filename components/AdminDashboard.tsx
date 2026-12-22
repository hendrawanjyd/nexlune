"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  Save,
  Search,
  Store,
  User,
  Wallet,
  X,
} from "lucide-react";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
};

export type AdminOrder = {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  paidAt: string | null;
  amount: number;
  totalAmount: number;
  status: string;
  paymentMethod: string | null;
  gameSlug: string;
  gameName: string;
  gameImageUrl: string;
  productName: string;
  gameUserId: string;
  gameZoneId: string | null;
  gameNickname: string | null;
  customerEmail: string | null;
};

export type AdminProduct = {
  id: string;
  name: string;
  category: string | null;
  price: number;
  originalPrice: number | null;
  isActive: boolean;
};

export type AdminGame = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  imageUrl: string;
  isActive: boolean;
  products: AdminProduct[];
};

type AdminTab = "overview" | "orders" | "products";
type OrderFilter = "ALL" | "SUCCESS" | "PENDING" | "FAILED";
type ToastNotice = { type: "success" | "error"; title: string; message: string };
type ProductDraft = { price: string; originalPrice: string; isActive: boolean };

const ORDER_STATUS_OPTIONS = [
  { value: "PENDING", label: "Menunggu" },
  { value: "PROCESSING", label: "Diproses" },
  { value: "SUCCESS", label: "Berhasil" },
  { value: "FAILED", label: "Gagal" },
  { value: "EXPIRED", label: "Kedaluwarsa" },
];

const PAYMENT_LABELS: Record<string, string> = {
  qris: "QRIS",
  gopay: "GoPay",
  dana: "DANA",
  bca_va: "BCA VA",
  bni_va: "BNI VA",
};

function formatRupiah(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

function formatDateTime(isoString: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
}

function getStatusBadge(status: string) {
  if (status === "SUCCESS") {
    return {
      label: "Berhasil",
      pillClass: "border-emerald-500/35 bg-emerald-500/12 text-emerald-400",
    };
  }
  if (status === "PROCESSING" || status === "PAID") {
    return {
      label: status === "PAID" ? "Dibayar" : "Diproses",
      pillClass: "border-sky-500/35 bg-sky-500/12 text-sky-400",
    };
  }
  if (status === "PENDING") {
    return {
      label: "Menunggu",
      pillClass: "border-amber-500/35 bg-amber-500/12 text-amber-400",
    };
  }
  if (status === "EXPIRED") {
    return {
      label: "Kedaluwarsa",
      pillClass: "border-rose-500/35 bg-rose-500/12 text-rose-400",
    };
  }
  return {
    label: "Gagal",
    pillClass: "border-rose-500/35 bg-rose-500/12 text-rose-400",
  };
}

function buildInitialDrafts(games: AdminGame[]) {
  const drafts: Record<string, ProductDraft> = {};
  for (const game of games) {
    for (const product of game.products) {
      drafts[product.id] = {
        price: String(product.price),
        originalPrice: product.originalPrice ? String(product.originalPrice) : "",
        isActive: product.isActive,
      };
    }
  }
  return drafts;
}

export default function AdminDashboard({
  admin,
  initialOrders,
  initialGames,
}: {
  admin: AdminUser;
  initialOrders: AdminOrder[];
  initialGames: AdminGame[];
}) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("ALL");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const [games, setGames] = useState<AdminGame[]>(initialGames);
  const [selectedGameId, setSelectedGameId] = useState<string>(
    initialGames[0]?.id ?? ""
  );
  const [isGameDropdownOpen, setIsGameDropdownOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, ProductDraft>>(() =>
    buildInitialDrafts(initialGames)
  );
  const [savingProductId, setSavingProductId] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gameDropdownRef = useRef<HTMLDivElement>(null);

  const dismissToast = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setIsToastVisible(false);
    if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
    unmountTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 300);
  }, []);

  const showToast = useCallback(
    (nextToast: ToastNotice) => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
      setToast(nextToast);
      setTimeout(() => setIsToastVisible(true), 20);
      hideTimerRef.current = setTimeout(() => {
        dismissToast();
      }, 3600);
    },
    [dismissToast]
  );

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isGameDropdownOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        gameDropdownRef.current &&
        !gameDropdownRef.current.contains(event.target as Node)
      ) {
        setIsGameDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsGameDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isGameDropdownOpen]);

  const successOrders = orders.filter((o) => o.status === "SUCCESS");
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING" || o.status === "PROCESSING" || o.status === "PAID"
  );
  const totalRevenue = successOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeProductsCount = games.reduce(
    (sum, g) => sum + g.products.filter((p) => p.isActive).length,
    0
  );
  const totalProductsCount = games.reduce((sum, g) => sum + g.products.length, 0);

  const normalizedOrderQuery = orderSearch.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const matchStatus =
      orderFilter === "ALL"
        ? true
        : orderFilter === "SUCCESS"
          ? order.status === "SUCCESS"
          : orderFilter === "PENDING"
            ? order.status === "PENDING" ||
              order.status === "PROCESSING" ||
              order.status === "PAID"
            : order.status === "FAILED" || order.status === "EXPIRED";

    if (!matchStatus) return false;
    if (!normalizedOrderQuery) return true;

    return (
      order.invoiceNumber.toLowerCase().includes(normalizedOrderQuery) ||
      order.gameName.toLowerCase().includes(normalizedOrderQuery) ||
      order.productName.toLowerCase().includes(normalizedOrderQuery) ||
      order.gameUserId.toLowerCase().includes(normalizedOrderQuery) ||
      (order.customerEmail ?? "").toLowerCase().includes(normalizedOrderQuery)
    );
  });

  const selectedGame =
    games.find((g) => g.id === selectedGameId) ?? games[0] ?? null;

  const normalizedProductQuery = productSearch.trim().toLowerCase();
  const visibleProducts = (selectedGame?.products ?? []).filter((product) => {
    if (!normalizedProductQuery) return true;
    return (
      product.name.toLowerCase().includes(normalizedProductQuery) ||
      (product.category ?? "").toLowerCase().includes(normalizedProductQuery)
    );
  });

  async function handleStatusChange(orderId: string, nextStatus: string) {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        showToast({
          type: "error",
          title: "Gagal memperbarui",
          message: json.message || "Status pesanan tidak dapat diubah",
        });
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: json.data.status, paidAt: json.data.paidAt }
            : order
        )
      );
      showToast({
        type: "success",
        title: "Status diperbarui",
        message: `Pesanan berhasil diubah ke ${getStatusBadge(json.data.status).label}`,
      });
    } catch {
      showToast({
        type: "error",
        title: "Kesalahan jaringan",
        message: "Gagal menghubungi server, silakan coba lagi",
      });
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function updateProductDraft(
    productId: string,
    patch: Partial<ProductDraft>
  ) {
    setDrafts((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        ...patch,
      },
    }));
  }

  function isProductModified(product: AdminProduct) {
    const draft = drafts[product.id];
    if (!draft) return false;
    const savedOriginal = product.originalPrice
      ? String(product.originalPrice)
      : "";
    return (
      draft.price.trim() !== String(product.price) ||
      draft.originalPrice.trim() !== savedOriginal ||
      draft.isActive !== product.isActive
    );
  }

  async function handleSaveProduct(product: AdminProduct) {
    const draft = drafts[product.id];
    if (!draft) return;

    const priceNum = Number(draft.price);
    if (!Number.isFinite(priceNum) || priceNum < 100) {
      showToast({
        type: "error",
        title: "Harga tidak valid",
        message: "Harga jual minimal Rp 100",
      });
      return;
    }

    const originalTrimmed = draft.originalPrice.trim();
    let originalNum: number | null = null;
    if (originalTrimmed !== "") {
      originalNum = Number(originalTrimmed);
      if (!Number.isFinite(originalNum) || originalNum <= priceNum) {
        showToast({
          type: "error",
          title: "Harga coret tidak valid",
          message: "Harga coret harus lebih tinggi dari harga jual",
        });
        return;
      }
    }

    setSavingProductId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: priceNum,
          originalPrice: originalNum,
          isActive: draft.isActive,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        showToast({
          type: "error",
          title: "Gagal menyimpan",
          message: json.message || "Perubahan produk gagal disimpan",
        });
        return;
      }

      setGames((prev) =>
        prev.map((game) => ({
          ...game,
          products: game.products.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  price: json.data.price,
                  originalPrice: json.data.originalPrice,
                  isActive: json.data.isActive,
                }
              : item
          ),
        }))
      );

      setDrafts((prev) => ({
        ...prev,
        [product.id]: {
          price: String(json.data.price),
          originalPrice: json.data.originalPrice
            ? String(json.data.originalPrice)
            : "",
          isActive: json.data.isActive,
        },
      }));

      showToast({
        type: "success",
        title: "Produk diperbarui",
        message: `${product.name} berhasil disimpan`,
      });
    } catch {
      showToast({
        type: "error",
        title: "Kesalahan jaringan",
        message: "Gagal menghubungi server saat menyimpan produk",
      });
    } finally {
      setSavingProductId(null);
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login?status=logout");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebarItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    {
      id: "orders",
      label: "Pesanan Masuk",
      icon: ReceiptText,
      badge: pendingOrders.length > 0 ? pendingOrders.length : undefined,
    },
    { id: "products", label: "Produk & Harga", icon: Package },
  ];

  const tabTitles: Record<AdminTab, string> = {
    overview: "Ringkasan Toko",
    orders: "Pesanan Masuk",
    products: "Produk & Harga",
  };

  function selectTab(tab: AdminTab) {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  }

  function renderSidebar(collapsed: boolean, isMobile = false) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <div
            className={`flex h-16 items-center border-b border-border-subtle ${
              collapsed ? "justify-center px-2" : "justify-between pl-2.5 pr-3"
            }`}
          >
            {!collapsed && (
              <Link
                href="/"
                className="relative flex h-9 w-28 shrink-0 items-center justify-start overflow-hidden"
              >
                <Image
                  src="/images/logo-nexlune.png"
                  alt="Nexlune"
                  width={190}
                  height={190}
                  priority
                  className="h-36 w-36 max-w-none -ml-4 object-contain"
                />
              </Link>
            )}

            {isMobile ? (
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-canvas text-ink-muted transition-colors hover:border-white/25 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                title={collapsed ? "Perbesar sidebar" : "Kecilkan sidebar"}
                aria-label={collapsed ? "Perbesar sidebar" : "Kecilkan sidebar"}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-canvas text-ink-muted transition-colors hover:border-accent/50 hover:text-accent"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          <nav className={`space-y-1.5 ${collapsed ? "p-2.5" : "p-3"}`}>
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`relative flex w-full items-center rounded-xl text-sm font-semibold transition-all duration-150 ${
                    collapsed
                      ? "justify-center p-2.5"
                      : "justify-between px-3.5 py-2.5"
                  } ${
                    isActive
                      ? "bg-accent text-canvas shadow-[0_0_20px_-6px_rgba(56,189,248,0.65)]"
                      : "text-ink-muted hover:bg-surface-hover hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>

                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isActive
                          ? "bg-canvas/20 text-canvas"
                          : "bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {collapsed && item.badge !== undefined && (
                    <span
                      className={`absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-extrabold ${
                        isActive
                          ? "bg-canvas text-accent"
                          : "bg-amber-500 text-canvas"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`border-t border-border-subtle ${collapsed ? "p-2.5" : "p-3.5"}`}>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={collapsed ? "Keluar" : undefined}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-canvas text-xs font-semibold text-ink-muted transition-colors hover:border-rose-500/45 hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50 ${
              collapsed ? "p-2.5" : "px-3.5 py-2.5"
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh w-full bg-canvas text-ink">
      {toast && (
        <div
          role="status"
          className={`fixed left-1/2 top-5 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-stretch overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] transition-all duration-300 ease-out ${
            isToastVisible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-8 opacity-0"
          }`}
        >
          <div className="flex flex-1 items-start gap-3 px-4 py-3.5">
            {toast.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink">{toast.title}</p>
              <p className="mt-0.5 text-xs text-ink-muted">{toast.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            className="shrink-0 border-l border-border-subtle px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover hover:text-accent"
          >
            Tutup
          </button>
        </div>
      )}

      <aside
        className={`sticky top-0 hidden h-dvh shrink-0 border-r border-border-subtle bg-surface transition-[width] duration-200 lg:block ${
          isSidebarCollapsed ? "w-[74px]" : "w-60"
        }`}
      >
        {renderSidebar(isSidebarCollapsed)}
      </aside>

      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-64 border-r border-border-subtle bg-surface"
          >
            {renderSidebar(false, true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-canvas/95 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Buka menu admin"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-base font-extrabold text-ink sm:text-lg">
              {tabTitles[activeTab]}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Lihat Toko</span>
            </Link>

            <div className="hidden h-7 w-px bg-border-subtle sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#24272F] text-ink-muted ring-1 ring-white/10">
                <User className="h-4 w-4" />
              </div>
              <div className="hidden min-w-0 leading-tight sm:block">
                <p className="truncate text-xs font-bold text-ink">
                  {admin.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                  {admin.email}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === "overview" && (
            <>
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-ink-muted">
                      Total Omzet Lunas
                    </p>
                    <Wallet className="h-4 w-4 text-ink-muted" />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-ink">
                    {formatRupiah(totalRevenue)}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Dari {successOrders.length} transaksi berhasil
                  </p>
                </div>

                <div className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-ink-muted">
                      Pesanan Berhasil
                    </p>
                    <CheckCircle2 className="h-4 w-4 text-ink-muted" />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-ink">
                    {successOrders.length}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Total {orders.length} pesanan masuk tercatat
                  </p>
                </div>

                <div className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-ink-muted">
                      Menunggu Proses
                    </p>
                    <Clock className="h-4 w-4 text-ink-muted" />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-ink">
                    {pendingOrders.length}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Pesanan berstatus menunggu atau diproses
                  </p>
                </div>

                <div className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-ink-muted">
                      Produk Aktif
                    </p>
                    <Package className="h-4 w-4 text-ink-muted" />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-ink">
                    {activeProductsCount}
                    <span className="ml-1 text-sm font-medium text-ink-muted">
                      / {totalProductsCount}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    Tersebar di {games.length} katalog game
                  </p>
                </div>
              </section>

              <section className="rounded-2xl border border-border-subtle bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
                  <div>
                    <h2 className="text-sm font-extrabold tracking-wide text-ink uppercase">
                      Pesanan Masuk Terbaru
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      5 transaksi paling baru di sistem Nexlune
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="inline-flex items-center gap-1 text-xs font-bold text-accent transition-colors hover:text-accent-soft"
                  >
                    <span>Kelola Semua</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="border-b border-border-subtle text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3.5">Invoice</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Game & Item</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Pembeli</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Total</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle/70">
                      {orders.slice(0, 5).map((order) => {
                        const badge = getStatusBadge(order.status);
                        return (
                          <tr
                            key={order.id}
                            className="transition-colors hover:bg-surface-hover/40"
                          >
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <p className="font-mono font-bold text-ink">
                                {order.invoiceNumber}
                              </p>
                              <p className="mt-0.5 text-[11px] text-ink-muted">
                                {formatDateTime(order.createdAt)}
                              </p>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-canvas">
                                  <Image
                                    src={order.gameImageUrl}
                                    alt={order.gameName}
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-ink">
                                    {order.gameName}
                                  </p>
                                  <p className="truncate text-[11px] text-accent">
                                    {order.productName}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="whitespace-nowrap font-semibold text-ink">
                                {order.gameZoneId
                                  ? `${order.gameUserId} (${order.gameZoneId})`
                                  : order.gameUserId}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                                {order.customerEmail || "-"}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-extrabold text-accent">
                              {formatRupiah(order.totalAmount)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.pillClass}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                              <Link
                                href={`/invoice/${order.invoiceNumber}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
                              >
                                <span>Struk</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                      {orders.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-12 text-center text-ink-muted"
                          >
                            Belum ada pesanan masuk.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === "orders" && (
            <section className="space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="group relative w-full lg:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors group-focus-within:text-accent" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Cari invoice, game, email, atau ID..."
                    className="w-full rounded-xl border border-border-subtle bg-surface py-2.5 pl-10 pr-8 text-xs text-ink placeholder:text-ink-muted/65 transition-all focus:border-accent focus:outline-none"
                  />
                  {orderSearch && (
                    <button
                      type="button"
                      onClick={() => setOrderSearch("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1">
                  {(
                    [
                      { id: "ALL", label: "Semua" },
                      { id: "SUCCESS", label: "Berhasil" },
                      { id: "PENDING", label: "Menunggu" },
                      { id: "FAILED", label: "Gagal" },
                    ] as const
                  ).map((tab) => {
                    const isTabActive = orderFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOrderFilter(tab.id)}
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
              </div>

              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[840px] text-left text-xs">
                    <thead className="border-b border-border-subtle text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Invoice & Waktu
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Game & Paket
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Akun & Email
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Pembayaran
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Struk
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle/70">
                      {filteredOrders.map((order) => {
                        const badge = getStatusBadge(order.status);
                        const isUpdating = updatingOrderId === order.id;
                        const paymentLabel = order.paymentMethod
                          ? PAYMENT_LABELS[order.paymentMethod] ??
                            order.paymentMethod.toUpperCase()
                          : "Midtrans";

                        return (
                          <tr
                            key={order.id}
                            className="transition-colors hover:bg-surface-hover/40"
                          >
                            <td className="whitespace-nowrap px-4 py-3.5">
                              <p className="font-mono font-bold text-ink">
                                {order.invoiceNumber}
                              </p>
                              <p className="mt-0.5 text-[11px] text-ink-muted">
                                {formatDateTime(order.createdAt)}
                              </p>
                            </td>

                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-canvas">
                                  <Image
                                    src={order.gameImageUrl}
                                    alt={order.gameName}
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0 max-w-[180px]">
                                  <p className="truncate font-bold text-ink">
                                    {order.gameName}
                                  </p>
                                  <p className="truncate text-[11px] text-accent">
                                    {order.productName}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <div className="max-w-[200px]">
                                <p className="truncate font-semibold text-ink">
                                  {order.gameZoneId
                                    ? `${order.gameUserId} (${order.gameZoneId})`
                                    : order.gameUserId}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                                  {order.customerEmail || "-"}
                                </p>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5">
                              <p className="font-extrabold text-accent">
                                {formatRupiah(order.totalAmount)}
                              </p>
                              <p className="mt-0.5 text-[11px] text-ink-muted">
                                {paymentLabel}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5">
                              <div className="inline-flex items-center gap-2">
                                <div className="relative">
                                  <select
                                    value={order.status}
                                    disabled={isUpdating}
                                    onChange={(e) =>
                                      handleStatusChange(order.id, e.target.value)
                                    }
                                    aria-label={`Ubah status ${order.invoiceNumber}`}
                                    className={`cursor-pointer appearance-none rounded-full border py-1.5 pl-3.5 pr-8 text-[11px] font-bold transition-colors focus:outline-none disabled:opacity-50 ${badge.pillClass}`}
                                  >
                                    {ORDER_STATUS_OPTIONS.map((opt) => (
                                      <option
                                        key={opt.value}
                                        value={opt.value}
                                        className="bg-[#161D2A] text-ink"
                                      >
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-80" />
                                </div>
                                {isUpdating && (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                                )}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                              <Link
                                href={`/invoice/${order.invoiceNumber}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
                              >
                                <span>Buka</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredOrders.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-14 text-center text-ink-muted"
                          >
                            Tidak ada pesanan yang cocok dengan filter saat ini.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {activeTab === "products" && (
            <section className="space-y-4">
              <div className="flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
                  <div ref={gameDropdownRef} className="relative sm:w-72">
                    <label className="mb-1.5 block text-[11px] font-semibold text-ink-muted">
                      Pilih Katalog Game
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsGameDropdownOpen((prev) => !prev)}
                      aria-haspopup="listbox"
                      aria-expanded={isGameDropdownOpen}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-full border bg-[#1C212B] py-2 pl-2.5 pr-4 text-left text-xs font-semibold text-ink transition-all duration-200 hover:border-white/20 ${
                        isGameDropdownOpen
                          ? "border-accent bg-[#1F2532] shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)]"
                          : "border-border-subtle"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {selectedGame && (
                          <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full border border-white/10 bg-canvas">
                            <Image
                              src={selectedGame.imageUrl}
                              alt={selectedGame.name}
                              fill
                              sizes="24px"
                              className="object-cover"
                            />
                          </span>
                        )}
                        <span className="truncate">
                          {selectedGame?.name ?? "Pilih game"}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ${
                          isGameDropdownOpen ? "rotate-180 text-accent" : ""
                        }`}
                      />
                    </button>

                    {isGameDropdownOpen && (
                      <div
                        role="listbox"
                        className="absolute left-0 right-0 top-full z-40 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-border-subtle bg-[#161D2A] p-1.5 shadow-2xl shadow-black/80"
                      >
                        {games.map((game) => {
                          const isSelected = game.id === selectedGame?.id;
                          return (
                            <button
                              key={game.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedGameId(game.id);
                                setProductSearch("");
                                setIsGameDropdownOpen(false);
                              }}
                              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                                isSelected
                                  ? "bg-accent/15 text-accent"
                                  : "text-ink hover:bg-surface-hover"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-canvas">
                                  <Image
                                    src={game.imageUrl}
                                    alt={game.name}
                                    fill
                                    sizes="28px"
                                    className="object-cover"
                                  />
                                </span>
                                <span className="truncate">{game.name}</span>
                              </span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 sm:max-w-xs">
                    <label
                      htmlFor="admin-product-search"
                      className="mb-1.5 block text-[11px] font-semibold text-ink-muted"
                    >
                      Cari Paket
                    </label>
                    <div className="group relative">
                      <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted transition-colors group-focus-within:text-accent" />
                      <input
                        id="admin-product-search"
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Cari nama paket..."
                        className="w-full rounded-full border border-border-subtle bg-[#1C212B] py-2.5 pl-10 pr-8 text-xs text-ink placeholder:text-ink-muted/60 transition-all hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:outline-none"
                      />
                      {productSearch && (
                        <button
                          type="button"
                          onClick={() => setProductSearch("")}
                          aria-label="Hapus pencarian paket"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {selectedGame && (
                  <Link
                    href={`/topup/${selectedGame.slug}`}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-canvas px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <span>Lihat Halaman Game</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="border-b border-border-subtle text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3.5">Nama Paket</th>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Harga Jual (IDR)
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Harga Coret (Opsional)
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Simpan
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle/70">
                      {visibleProducts.map((product) => {
                        const draft = drafts[product.id] ?? {
                          price: String(product.price),
                          originalPrice: product.originalPrice
                            ? String(product.originalPrice)
                            : "",
                          isActive: product.isActive,
                        };
                        const modified = isProductModified(product);
                        const isSaving = savingProductId === product.id;

                        return (
                          <tr
                            key={product.id}
                            className="transition-colors hover:bg-surface-hover/40"
                          >
                            <td className="px-4 py-3.5">
                              <p className="font-bold text-ink">
                                {product.name}
                              </p>
                              {product.category && (
                                <p className="mt-0.5 text-[11px] text-ink-muted">
                                  {product.category}
                                </p>
                              )}
                            </td>

                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                min={100}
                                value={draft.price}
                                onChange={(e) =>
                                  updateProductDraft(product.id, {
                                    price: e.target.value,
                                  })
                                }
                                className="w-36 rounded-lg border border-border-subtle bg-[#161D2A] px-3 py-2 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
                              />
                            </td>

                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                min={0}
                                value={draft.originalPrice}
                                onChange={(e) =>
                                  updateProductDraft(product.id, {
                                    originalPrice: e.target.value,
                                  })
                                }
                                placeholder="Opsional"
                                className="w-36 rounded-lg border border-border-subtle bg-[#161D2A] px-3 py-2 text-xs text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
                              />
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductDraft(product.id, {
                                    isActive: !draft.isActive,
                                  })
                                }
                                className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                                  draft.isActive
                                    ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-400 hover:bg-emerald-500/20"
                                    : "border-rose-500/35 bg-rose-500/12 text-rose-400 hover:bg-rose-500/20"
                                }`}
                              >
                                {draft.isActive ? "Aktif" : "Nonaktif"}
                              </button>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                              <button
                                type="button"
                                disabled={!modified || isSaving}
                                onClick={() => handleSaveProduct(product)}
                                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all active:scale-95 ${
                                  modified
                                    ? "btn-sheen bg-accent text-canvas shadow-[0_0_18px_-6px_rgba(56,189,248,0.65)] hover:bg-accent-soft"
                                    : "border border-border-subtle bg-canvas text-ink-muted/60"
                                } disabled:cursor-not-allowed`}
                              >
                                {isSaving ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Save className="h-3.5 w-3.5" />
                                )}
                                <span>{isSaving ? "Menyimpan..." : "Simpan"}</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {visibleProducts.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-12 text-center text-ink-muted"
                          >
                            Tidak ada paket produk yang cocok.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
