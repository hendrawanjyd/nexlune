"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Gamepad2,
  ReceiptText,
  Search,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import { useRegion } from "@/components/RegionContext";
import AccountSettingsForm from "@/components/AccountSettingsForm";

export type MemberUser = {
  id: string;
  name: string;
  email: string;
  role: "MEMBER" | "ADMIN";
  createdAt: string;
};

export type MemberOrder = {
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
  gamePublisher: string;
  gameImageUrl: string;
  productName: string;
  gameUserId: string;
  gameZoneId: string | null;
  gameNickname: string | null;
};

type DashboardTab = "orders" | "settings";
type StatusFilter = "ALL" | "SUCCESS" | "PENDING" | "FAILED";

const MYR_RATE = 3600;

const PAYMENT_LABELS: Record<string, string> = {
  qris: "QRIS",
  gopay: "GoPay",
  dana: "DANA",
  bca_va: "BCA VA",
  bni_va: "BNI VA",
};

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

function formatJoinDate(isoString: string, isEn: boolean) {
  return new Intl.DateTimeFormat(isEn ? "en-GB" : "id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(isoString));
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "NX";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getStatusStyle(status: string, isEn: boolean) {
  if (status === "SUCCESS") {
    return {
      label: isEn ? "Success" : "Berhasil",
      pillClass: "border-emerald-500/35 bg-emerald-500/12 text-emerald-400",
    };
  }
  if (status === "PROCESSING") {
    return {
      label: isEn ? "Processing" : "Diproses",
      pillClass: "border-sky-500/35 bg-sky-500/12 text-sky-400",
    };
  }
  if (status === "PENDING") {
    return {
      label: isEn ? "Pending" : "Menunggu",
      pillClass: "border-amber-500/35 bg-amber-500/12 text-amber-400",
    };
  }
  if (status === "EXPIRED") {
    return {
      label: isEn ? "Expired" : "Kedaluwarsa",
      pillClass: "border-rose-500/35 bg-rose-500/12 text-rose-400",
    };
  }
  return {
    label: isEn ? "Failed" : "Gagal",
    pillClass: "border-rose-500/35 bg-rose-500/12 text-rose-400",
  };
}

export default function MemberDashboard({
  user,
  orders,
}: {
  user: MemberUser;
  orders: MemberOrder[];
}) {
  const { language, currency } = useRegion();
  const router = useRouter();
  const isEn = language === "EN";

  const [profile, setProfile] = useState(user);
  const [activeTab, setActiveTab] = useState<DashboardTab>("orders");
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedInvoice, setCopiedInvoice] = useState<string | null>(null);

  const totalOrders = orders.length;
  const successOrders = orders.filter((order) => order.status === "SUCCESS");
  const pendingCount = orders.filter(
    (order) => order.status === "PENDING" || order.status === "PROCESSING"
  ).length;
  const totalSpent = successOrders.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    const matchStatus =
      activeFilter === "ALL"
        ? true
        : activeFilter === "SUCCESS"
          ? order.status === "SUCCESS"
          : activeFilter === "PENDING"
            ? order.status === "PENDING" || order.status === "PROCESSING"
            : order.status === "FAILED" || order.status === "EXPIRED";

    if (!matchStatus) return false;
    if (!normalizedQuery) return true;

    return (
      order.invoiceNumber.toLowerCase().includes(normalizedQuery) ||
      order.gameName.toLowerCase().includes(normalizedQuery) ||
      order.productName.toLowerCase().includes(normalizedQuery)
    );
  });

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: "ALL", label: isEn ? "All" : "Semua" },
    { id: "SUCCESS", label: isEn ? "Success" : "Berhasil" },
    { id: "PENDING", label: isEn ? "Pending" : "Menunggu" },
    { id: "FAILED", label: isEn ? "Failed" : "Gagal" },
  ];

  async function handleCopyInvoice(invoiceNumber: string) {
    try {
      await navigator.clipboard.writeText(invoiceNumber);
      setCopiedInvoice(invoiceNumber);
      setTimeout(() => setCopiedInvoice(null), 1800);
    } catch {
      setCopiedInvoice(null);
    }
  }

  function handleProfileUpdated(updated: { name: string; email: string }) {
    setProfile((prev) => ({
      ...prev,
      name: updated.name,
      email: updated.email,
    }));
    router.refresh();
  }

  const roleLabel = profile.role === "ADMIN" ? "Admin" : "Member";

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-3.5 py-7 sm:space-y-8 sm:px-6 sm:py-9 lg:px-8">
      <section className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#24272F] text-sm font-bold text-ink ring-1 ring-white/10 sm:h-14 sm:w-14 sm:text-base">
              {getInitials(profile.name)}
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-ink sm:text-xl">
                {profile.name}
              </h1>
              <p className="mt-0.5 truncate text-xs text-ink-muted sm:text-sm">
                {profile.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-border-subtle pt-4 sm:flex sm:items-center sm:gap-8 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-[11px] font-medium text-ink-muted">
                {isEn ? "Account Role" : "Status Akun"}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink sm:text-sm">
                {roleLabel}
              </p>
            </div>

            <div className="sm:border-l sm:border-border-subtle sm:pl-8">
              <p className="text-[11px] font-medium text-ink-muted">
                {isEn ? "Joined" : "Bergabung"}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink sm:text-sm">
                {formatJoinDate(profile.createdAt, isEn)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 ${
            activeTab === "orders"
              ? "bg-accent text-canvas shadow-[0_0_16px_-6px_rgba(56,189,248,0.7)]"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <ReceiptText className="h-3.5 w-3.5" />
          <span>{isEn ? "Order History" : "Riwayat Pesanan"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 ${
            activeTab === "settings"
              ? "bg-accent text-canvas shadow-[0_0_16px_-6px_rgba(56,189,248,0.7)]"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>{isEn ? "Account Settings" : "Pengaturan Akun"}</span>
        </button>
      </div>

      {activeTab === "settings" ? (
        <AccountSettingsForm
          initialName={profile.name}
          initialEmail={profile.email}
          onProfileUpdated={handleProfileUpdated}
        />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-ink-muted">
                  {isEn ? "Total Orders" : "Total Transaksi"}
                </p>
                <ReceiptText className="h-4 w-4 text-ink-muted" />
              </div>
              <p className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
                {totalOrders}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                {pendingCount > 0
                  ? isEn
                    ? `${pendingCount} awaiting payment`
                    : `${pendingCount} menunggu pembayaran`
                  : isEn
                    ? "All orders recorded on your account"
                    : "Seluruh pesanan tercatat di akun kamu"}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-ink-muted">
                  {isEn ? "Successful Orders" : "Transaksi Berhasil"}
                </p>
                <CheckCircle2 className="h-4 w-4 text-ink-muted" />
              </div>
              <p className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
                {successOrders.length}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                {isEn
                  ? "Completed and delivered items"
                  : "Pesanan lunas dan item terkirim"}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-ink-muted">
                  {isEn ? "Total Spending" : "Total Belanja"}
                </p>
                <Wallet className="h-4 w-4 text-ink-muted" />
              </div>
              <p className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
                {formatPrice(totalSpent, currency)}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                {isEn
                  ? "Calculated from successful transactions"
                  : "Akumulasi dari transaksi berhasil"}
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-extrabold tracking-wide text-ink uppercase sm:text-xl">
                  {isEn ? "My Order History" : "Riwayat Pesanan Saya"}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {isEn
                    ? "Track all transactions linked to your Nexlune account."
                    : "Pantau seluruh transaksi yang terhubung dengan akun Nexlune kamu."}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="group relative sm:w-64">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors group-focus-within:text-accent" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isEn
                        ? "Search invoice or game..."
                        : "Cari invoice atau game..."
                    }
                    className="w-full rounded-xl border border-border-subtle bg-surface py-2 pl-10 pr-8 text-xs text-ink placeholder:text-ink-muted/65 transition-all focus:border-accent focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={isEn ? "Clear search" : "Hapus pencarian"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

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
              </div>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-3 sm:p-4">
              {filteredOrders.length === 0 ? (
                <div className="px-4 py-14 text-center">
                  <p className="text-sm font-bold text-ink">
                    {orders.length === 0
                      ? isEn
                        ? "You don't have any transactions yet"
                        : "Belum ada transaksi di akun kamu"
                      : isEn
                        ? "No matching orders found"
                        : "Tidak ada pesanan yang cocok"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {orders.length === 0
                      ? isEn
                        ? "Start topping up your favorite games and your history will appear here automatically."
                        : "Mulai top up game favorit kamu dan riwayat transaksi akan otomatis tersimpan di sini."
                      : isEn
                        ? "Try changing the status filter or search keyword."
                        : "Coba ubah filter status atau kata kunci pencarian kamu."}
                  </p>
                  {orders.length === 0 && (
                    <Link
                      href="/"
                      className="btn-sheen mt-5 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-extrabold text-canvas transition-all hover:bg-accent-soft active:scale-95"
                    >
                      <Gamepad2 className="h-4 w-4" />
                      <span>{isEn ? "Browse Games" : "Jelajahi Game"}</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => {
                    const statusStyle = getStatusStyle(order.status, isEn);
                    const isPending =
                      order.status === "PENDING" ||
                      order.status === "PROCESSING";
                    const paymentLabel = order.paymentMethod
                      ? PAYMENT_LABELS[order.paymentMethod] ??
                        order.paymentMethod.toUpperCase()
                      : "Midtrans";

                    return (
                      <div
                        key={order.id}
                        className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-[#131924] p-4 transition-colors hover:border-white/15 md:flex-row md:items-center"
                      >
                        <div className="flex min-w-0 items-start gap-3.5">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-canvas sm:h-14 sm:w-14">
                            <Image
                              src={order.gameImageUrl}
                              alt={order.gameName}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-extrabold text-ink sm:text-base">
                                {order.gameName}
                              </p>
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusStyle.pillClass}`}
                              >
                                {statusStyle.label}
                              </span>
                            </div>

                            <p className="text-xs font-semibold text-accent">
                              {order.productName}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-muted">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyInvoice(order.invoiceNumber)
                                }
                                className="inline-flex items-center gap-1 font-mono font-semibold text-ink/90 transition-colors hover:text-accent"
                              >
                                <span>{order.invoiceNumber}</span>
                                {copiedInvoice === order.invoiceNumber ? (
                                  <Check className="h-3 w-3 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3 w-3 text-ink-muted" />
                                )}
                              </button>

                              <span className="rounded bg-white/6 px-1.5 py-0.5 text-[10px] font-semibold">
                                {paymentLabel}
                              </span>

                              <span>
                                {formatDateTime(order.createdAt, isEn)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-border-subtle/70 pt-3 md:shrink-0 md:flex-col md:items-end md:justify-center md:gap-2.5 md:border-t-0 md:pt-0">
                          <div className="md:text-right">
                            <p className="text-[11px] font-medium text-ink-muted">
                              Total
                            </p>
                            <p className="text-base font-extrabold text-accent sm:text-lg">
                              {formatPrice(order.totalAmount, currency)}
                            </p>
                          </div>

                          {isPending ? (
                            <Link
                              href={`/invoice/${order.invoiceNumber}`}
                              className="btn-sheen inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-extrabold text-canvas shadow-[0_0_18px_-6px_rgba(56,189,248,0.65)] transition-all hover:bg-accent-soft active:scale-95"
                            >
                              <CreditCard className="h-3.5 w-3.5" />
                              <span>
                                {isEn
                                  ? "Continue Payment"
                                  : "Lanjutkan Bayar"}
                              </span>
                            </Link>
                          ) : (
                            <Link
                              href={`/invoice/${order.invoiceNumber}`}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-bold text-ink transition-colors hover:border-accent/60 hover:text-accent active:scale-95"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                              <span>{isEn ? "Receipt" : "Buka Struk"}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
