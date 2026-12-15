"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Headset,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  Tag,
  UserCheck,
  X,
  Zap,
} from "lucide-react";
import { useRegion } from "@/components/RegionContext";
import {
  getGameAccountConfig,
  validateGameAccount,
} from "@/lib/game-account-config";

type ProductItem = {
  id: string;
  name: string;
  amount: number;
  price: number;
  originalPrice: number | null;
  badge: string | null;
  category: string | null;
  imageUrl: string | null;
};

type GameDetail = {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  category: string;
  imageUrl: string;
  bannerUrl: string;
  needsZoneId: boolean;
  products: ProductItem[];
};

type AppliedPromo = {
  promoId: string;
  code: string;
  discount: number;
  totalAmount: number;
};

type PaymentMethod = {
  id: string;
  name: string;
  categoryId: string;
  categoryEn: string;
  fee: number;
  logo: string;
  imgClass: string;
};

type CheckoutNotice = {
  type: "error" | "info";
  message: string;
};

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "qris",
    name: "QRIS",
    categoryId: "Semua Bank & E-Wallet",
    categoryEn: "All Banks & E-Wallets",
    fee: 0,
    logo: "/images/payments/qris.png",
    imgClass: "w-14",
  },
  {
    id: "gopay",
    name: "GoPay",
    categoryId: "E-Wallet Instan",
    categoryEn: "Instant E-Wallet",
    fee: 0,
    logo: "/images/payments/gopay.png",
    imgClass: "w-16",
  },
  {
    id: "dana",
    name: "DANA",
    categoryId: "E-Wallet Instan",
    categoryEn: "Instant E-Wallet",
    fee: 0,
    logo: "/images/payments/dana.jpg",
    imgClass: "w-16",
  },
  {
    id: "bca_va",
    name: "BCA Virtual Account",
    categoryId: "Transfer Otomatis",
    categoryEn: "Auto Bank Transfer",
    fee: 2500,
    logo: "/images/payments/bca.jpg",
    imgClass: "w-15",
  },
  {
    id: "bni_va",
    name: "BNI Virtual Account",
    categoryId: "Transfer Otomatis",
    categoryEn: "Auto Bank Transfer",
    fee: 2500,
    logo: "/images/payments/bni.jpg",
    imgClass: "w-15",
  },
];

const CATEGORY_ORDER = [
  "Genesis Crystals",
  "Chronal Nexus",
  "Coins",
  "Membership",
  "Pass",
  "Diamonds",
  "Farm Pass",
  "UC",
  "Tokens",
  "Robux",
];
const MYR_RATE = 3600;

function formatPrice(idrValue: number, currency: "IDR" | "MYR") {
  if (currency === "MYR") {
    return `RM ${(idrValue / MYR_RATE).toFixed(2)}`;
  }
  return `Rp ${idrValue.toLocaleString("id-ID")}`;
}

function groupProducts(products: ProductItem[]) {
  const hasCategories = products.some((p) => Boolean(p.category));
  if (!hasCategories) {
    return [{ title: null as string | null, items: products }];
  }

  const map = new Map<string, ProductItem[]>();
  for (const product of products) {
    const key = product.category || "Lainnya";
    const list = map.get(key) ?? [];
    list.push(product);
    map.set(key, list);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => {
      const idxA = CATEGORY_ORDER.indexOf(a);
      const idxB = CATEGORY_ORDER.indexOf(b);
      const safeA = idxA === -1 ? 999 : idxA;
      const safeB = idxB === -1 ? 999 : idxB;
      return safeA - safeB;
    })
    .map(([title, items]) => ({ title, items }));
}

export default function TopupForm({ game }: { game: GameDetail }) {
  const { language, currency } = useRegion();
  const router = useRouter();
  const isEn = language === "EN";
  const accountConfig = getGameAccountConfig(game.slug);
  const needsSecondary = accountConfig.secondaryType !== "none" || game.needsZoneId;
  const productGroups = groupProducts(game.products);
  const hasMultipleCategories = productGroups.length > 1;
  const [activeCategory, setActiveCategory] = useState<string>(
    productGroups[0]?.title ?? ""
  );
  const visibleGroups = hasMultipleCategories
    ? productGroups.filter((group) => group.title === activeCategory)
    : productGroups;
  const defaultProduct = productGroups[0]?.items[0] ?? null;

  const [userId, setUserId] = useState("");
  const [zoneId, setZoneId] = useState(
    accountConfig.secondaryType === "select"
      ? (accountConfig.serverOptions?.[0] ?? "")
      : ""
  );
  const [nickname, setNickname] = useState<string | null>(null);
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [isCheckingNick, setIsCheckingNick] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    defaultProduct
  );
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(
    null
  );

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);

  const [email, setEmail] = useState("");
  const [checkoutNotice, setCheckoutNotice] = useState<CheckoutNotice | null>(
    null
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const subtotal = selectedProduct?.price ?? 0;
  const discount = appliedPromo?.discount ?? 0;
  const adminFee = selectedPayment?.fee ?? 0;
  const grandTotal = Math.max(subtotal - discount, 0) + adminFee;

  useEffect(() => {
    const check = validateGameAccount(game.slug, userId, zoneId, isEn);
    if (!check.valid) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsCheckingNick(true);
      setNicknameError(null);
      try {
        const res = await fetch("/api/check-nickname", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gameSlug: game.slug,
            userId: check.normalizedUserId,
            zoneId: check.normalizedZoneId,
            lang: language,
          }),
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success && json.data?.nickname) {
          setNickname(json.data.nickname);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setNickname(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsCheckingNick(false);
        }
      }
    }, 850);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [game.slug, userId, zoneId, isEn, language]);

  async function handleCheckNickname() {
    setNicknameError(null);
    setNickname(null);
    setCheckoutNotice(null);

    const check = validateGameAccount(game.slug, userId, zoneId, isEn);
    if (!check.valid) {
      setNicknameError(
        check.error || (isEn ? "Invalid account format" : "Format akun tidak valid")
      );
      return;
    }

    setIsCheckingNick(true);
    try {
      const res = await fetch("/api/check-nickname", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug: game.slug,
          userId: check.normalizedUserId,
          zoneId: check.normalizedZoneId,
          lang: language,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setNicknameError(
          json.message || (isEn ? "Failed to verify account" : "Gagal memeriksa akun")
        );
        return;
      }
      setNickname(json.data.nickname);
    } catch {
      setNicknameError(
        isEn
          ? "Network error while checking account"
          : "Terjadi kesalahan koneksi saat memeriksa akun"
      );
    } finally {
      setIsCheckingNick(false);
    }
  }

  function handleSelectProduct(product: ProductItem) {
    setSelectedProduct(product);
    setAppliedPromo(null);
    setPromoError(null);
    setCheckoutNotice(null);
  }

  async function handleApplyPromo() {
    setPromoError(null);
    setCheckoutNotice(null);

    if (!selectedProduct) {
      setPromoError(
        isEn ? "Please select a top-up item first" : "Pilih nominal top up terlebih dahulu"
      );
      return;
    }

    if (!promoInput.trim()) {
      setPromoError(
        isEn ? "Please enter a promo code" : "Masukkan kode promo terlebih dahulu"
      );
      return;
    }

    setIsCheckingPromo(true);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoInput.trim(),
          amount: selectedProduct.price,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setAppliedPromo(null);
        setPromoError(
          json.message || (isEn ? "Invalid promo code" : "Kode promo tidak valid")
        );
        return;
      }
      setAppliedPromo(json.data);
      setPromoInput(json.data.code);
    } catch {
      setPromoError(
        isEn ? "Failed to validate promo code" : "Gagal memvalidasi kode promo"
      );
    } finally {
      setIsCheckingPromo(false);
    }
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError(null);
  }

  async function handleCheckout() {
    const accountCheck = validateGameAccount(game.slug, userId, zoneId, isEn);
    if (!accountCheck.valid) {
      setCheckoutNotice({
        type: "error",
        message:
          accountCheck.error ||
          (isEn
            ? "Please complete your game account information first"
            : "Lengkapi informasi akun game kamu terlebih dahulu"),
      });
      return;
    }
    if (!selectedProduct) {
      setCheckoutNotice({
        type: "error",
        message: isEn
          ? "Please choose a top-up nominal first"
          : "Pilih nominal top up terlebih dahulu",
      });
      return;
    }
    if (!selectedPayment) {
      setCheckoutNotice({
        type: "error",
        message: isEn
          ? "Please select a payment method first"
          : "Pilih metode pembayaran terlebih dahulu",
      });
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setCheckoutNotice({
        type: "error",
        message: isEn
          ? "Enter a valid email address for your receipt"
          : "Masukkan alamat email yang valid untuk bukti transaksi",
      });
      return;
    }

    setCheckoutNotice(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug: game.slug,
          productId: selectedProduct.id,
          userId: accountCheck.normalizedUserId,
          zoneId: accountCheck.normalizedZoneId,
          nickname,
          paymentMethod: selectedPayment.id,
          email: email.trim(),
          promoCode: appliedPromo?.code ?? null,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setCheckoutNotice({
          type: "error",
          message:
            json.message ||
            (isEn
              ? "Failed to create payment session"
              : "Gagal membuat sesi pembayaran"),
        });
        return;
      }

      const { invoiceNumber, snapToken, snapRedirectUrl } = json.data as {
        invoiceNumber: string;
        snapToken: string;
        snapRedirectUrl: string | null;
      };

      const snapWindow = window as Window & {
        snap?: {
          pay: (
            token: string,
            options?: {
              onSuccess?: () => void;
              onPending?: () => void;
              onError?: () => void;
              onClose?: () => void;
            }
          ) => void;
        };
      };

      if (snapWindow.snap && snapToken) {
        snapWindow.snap.pay(snapToken, {
          onSuccess: () => router.push(`/invoice/${invoiceNumber}`),
          onPending: () => router.push(`/invoice/${invoiceNumber}`),
          onError: () => router.push(`/invoice/${invoiceNumber}`),
          onClose: () => router.push(`/invoice/${invoiceNumber}`),
        });
      } else if (snapRedirectUrl) {
        window.location.href = snapRedirectUrl;
      } else {
        router.push(`/invoice/${invoiceNumber}`);
      }
    } catch {
      setCheckoutNotice({
        type: "error",
        message: isEn
          ? "Network error while processing payment"
          : "Terjadi kesalahan koneksi saat memproses pembayaran",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <section className="relative border-b border-border-subtle bg-surface/90">
        <div className="mx-auto max-w-[1440px] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-ink-muted transition-colors duration-200 hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isEn ? "Back to Catalog" : "Kembali ke Katalog"}</span>
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
            <div className="shrink-0 py-1 pl-1">
              <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-white/15 bg-canvas shadow-[0_18px_36px_-10px_rgba(0,0,0,0.85)] transition-transform duration-300 ease-out [transform:perspective(550px)_rotateY(14deg)_rotate(-3deg)] hover:[transform:perspective(550px)_rotateY(4deg)_rotate(0deg)_scale(1.03)] sm:h-28 sm:w-28">
                <Image
                  src={game.imageUrl}
                  alt={game.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 96px, 112px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-wide text-ink uppercase sm:text-2xl">
                {game.name}
              </h1>
              <p className="mt-0.5 text-xs font-semibold text-ink-muted sm:text-sm">
                {game.publisher}
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink/90 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <Zap className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{isEn ? "Fast Process" : "Proses Cepat"}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Headset className="h-4 w-4 text-indigo-400" />
                  <span>{isEn ? "24/7 Support" : "Layanan 24/7"}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-sky-400" />
                  <span>{isEn ? "Secure Payment" : "Pembayaran Aman"}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-3.5 pt-6 pb-4 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="space-y-5 sm:space-y-6 lg:col-span-8">
            <section className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
              <div className="mb-5">
                <h2 className="text-base font-bold text-ink sm:text-lg">
                  {isEn ? "Select Top-Up Nominal" : "Pilih Nominal Top Up"}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {isEn
                    ? `${game.products.length} official packages available with instant delivery`
                    : `Tersedia ${game.products.length} paket resmi dengan pengiriman kilat`}
                </p>
              </div>

              {hasMultipleCategories && (
                <div className="mb-5 flex flex-wrap items-center gap-2.5">
                  {productGroups.map((group) => {
                    if (!group.title) return null;
                    const isTabActive = activeCategory === group.title;

                    return (
                      <button
                        key={group.title}
                        type="button"
                        onClick={() => setActiveCategory(group.title!)}
                        className={`btn-sheen rounded-xl border px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 sm:px-5 sm:py-2.5 sm:text-sm ${
                          isTabActive
                            ? "border-accent bg-accent/15 text-accent shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)]"
                            : "border-border-subtle bg-surface text-ink-muted hover:-translate-y-0.5 hover:border-accent hover:bg-accent/15 hover:text-accent hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.55)]"
                        }`}
                      >
                        {group.title}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="space-y-6">
                {visibleGroups.map((group, groupIndex) => (
                  <div key={group.title ?? groupIndex}>
                    {!hasMultipleCategories && group.title && (
                      <h3 className="mb-3 text-xs font-extrabold tracking-wider text-ink-muted uppercase">
                        {group.title}
                      </h3>
                    )}

                    <div
                      className={
                        group.items.some((item) => Boolean(item.imageUrl))
                          ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
                          : "grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3"
                      }
                    >
                      {group.items.map((product) => {
                        const isSelected = selectedProduct?.id === product.id;
                        const savings =
                          product.originalPrice && product.originalPrice > product.price
                            ? product.originalPrice - product.price
                            : 0;

                        if (product.imageUrl) {
                          const isTransparentIcon =
                            product.imageUrl.toLowerCase().endsWith(".png") ||
                            [
                              "roblox",
                              "honor-of-kings",
                              "clash-of-clans",
                              "clash-royale",
                              "hay-day",
                              "brawl-stars",
                              "monopoly-go",
                              "valorant",
                              "blood-strike",
                              "fc-mobile",
                            ].includes(game.slug);

                          return (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => handleSelectProduct(product)}
                              className={`card-sheen group relative flex flex-col overflow-hidden rounded-xl border bg-[#161D2A] text-left transition-all duration-200 active:scale-[0.98] ${
                                isSelected
                                  ? "border-accent shadow-[0_10px_24px_-8px_rgba(56,189,248,0.55)] ring-1 ring-accent/50"
                                  : "border-border-subtle hover:-translate-y-0.5 hover:border-accent/60"
                              }`}
                            >
                              {isSelected && (
                                <CheckCircle2 className="absolute right-2 top-2 z-10 h-3.5 w-3.5 text-accent" />
                              )}

                              {isTransparentIcon ? (
                                <div
                                  className={`flex h-28 w-full items-center justify-center bg-[#161D2A] px-4 sm:h-30 ${
                                    game.slug === "monopoly-go"
                                      ? "py-2"
                                      : "py-3"
                                  }`}
                                >
                                  <Image
                                    src={product.imageUrl}
                                    alt={product.name}
                                    width={110}
                                    height={110}
                                    unoptimized
                                    className={`w-auto rounded-xl object-contain transition-transform duration-300 ${
                                      game.slug === "monopoly-go"
                                        ? "h-24 max-w-[108px] scale-110 group-hover:scale-125"
                                        : "max-h-16 max-w-[76px] group-hover:scale-110 sm:max-h-[74px]"
                                    }`}
                                  />
                                </div>
                              ) : (
                                <div className="relative aspect-square w-full overflow-hidden bg-[#161D2A]">
                                  <Image
                                    src={product.imageUrl}
                                    alt={product.name}
                                    fill
                                    unoptimized
                                    sizes="(max-width: 640px) 45vw, 160px"
                                    className="object-cover object-center transition-transform duration-300 will-change-transform group-hover:scale-105"
                                  />
                                  <div className="pointer-events-none absolute -inset-x-px -bottom-px h-7 bg-linear-to-t from-[#161D2A] from-5% via-[#161D2A]/40 to-transparent" />
                                </div>
                              )}

                              <div
                                className={`relative z-10 -mt-px flex flex-1 flex-col justify-between bg-[#161D2A] ${
                                  isTransparentIcon
                                    ? "p-2.5"
                                    : "px-2.5 pt-2 pb-2.5"
                                }`}
                              >
                                <p className="line-clamp-2 text-xs font-bold leading-snug text-ink transition-colors group-hover:text-accent">
                                  {product.name}
                                </p>

                                <div className="mt-2">
                                  <div className="flex flex-col items-start gap-1">
                                    <span className="text-xs font-extrabold text-accent sm:text-[13px]">
                                      {formatPrice(product.price, currency)}
                                    </span>
                                    {savings > 0 && (
                                      <span className="rounded bg-amber-500/18 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                                        -{formatPrice(savings, currency)}
                                      </span>
                                    )}
                                  </div>

                                  {product.originalPrice && (
                                    <p className="mt-0.5 text-[10px] font-medium text-ink-muted line-through">
                                      {formatPrice(product.originalPrice, currency)}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        }

                        return (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => handleSelectProduct(product)}
                            className={`card-sheen group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 active:scale-[0.98] ${
                              isSelected
                                ? "border-accent bg-accent/12 shadow-[0_10px_28px_-10px_rgba(56,189,248,0.5)] ring-1 ring-accent/40"
                                : "border-border-subtle bg-canvas/70 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-surface-hover"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-bold text-ink transition-colors group-hover:text-accent">
                                {product.name}
                              </span>
                              {isSelected && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                              )}
                            </div>

                            <div className="mt-4 flex items-end justify-between gap-2">
                              <div>
                                <p className="text-sm font-extrabold text-accent">
                                  {formatPrice(product.price, currency)}
                                </p>
                                {product.originalPrice && (
                                  <p className="text-[11px] text-ink-muted line-through">
                                    {formatPrice(product.originalPrice, currency)}
                                  </p>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
              <div className="mb-4 sm:mb-5">
                <h2 className="text-base font-bold text-ink sm:text-lg">
                  {isEn ? "Select Payment Method" : "Pilih Metode Pembayaran"}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {isEn
                    ? "Automatic 24/7 payment verification via Midtrans"
                    : "Verifikasi pembayaran otomatis 24 jam lewat Midtrans"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedPayment?.id === method.id;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedPayment(method);
                        setCheckoutNotice(null);
                      }}
                      className={`card-sheen group relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border bg-[#161D2A] p-3.5 text-left transition-all duration-200 active:scale-[0.98] sm:p-4 ${
                        isSelected
                          ? "border-accent shadow-[0_10px_24px_-8px_rgba(56,189,248,0.55)] ring-1 ring-accent/50"
                          : "border-border-subtle hover:-translate-y-0.5 hover:border-accent/60"
                      }`}
                    >
                      {isSelected && (
                        <CheckCircle2 className="absolute right-2.5 top-2.5 z-10 h-3.5 w-3.5 text-accent" />
                      )}

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F1F3F5] px-2">
                          <Image
                            src={method.logo}
                            alt={method.name}
                            width={80}
                            height={36}
                            unoptimized
                            className={`${method.imgClass} h-auto object-contain mix-blend-multiply`}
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
                            {method.name}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {isEn ? method.categoryEn : method.categoryId}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 self-end text-right">
                        <p className="text-xs font-bold text-accent">
                          {method.fee === 0
                            ? isEn
                              ? "Free"
                              : "Gratis"
                            : `+${formatPrice(method.fee, currency)}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
              <div className="mb-4 sm:mb-5">
                <h2 className="text-base font-bold text-ink sm:text-lg">
                  {isEn ? "Promo Code & Receipt Email" : "Kode Promo & Bukti Transaksi"}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {isEn
                    ? "Try active voucher codes like NEXLUNE10 or HEMAT5K"
                    : "Gunakan kode voucher aktif seperti NEXLUNE10 atau HEMAT5K"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-muted">
                    {isEn ? "Promo Code (Optional)" : "Kode Promo (Opsional)"}
                  </label>
                  <div className="flex gap-2">
                    <div className="group relative flex-1">
                      <Tag className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-focus-within:text-accent" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value.toUpperCase());
                          setPromoError(null);
                        }}
                        placeholder={isEn ? "Enter promo code" : "Masukkan kode promo"}
                        className="w-full rounded-full border border-border-subtle bg-[#1C212B] py-2.5 pl-11 pr-4 text-sm font-semibold text-ink uppercase placeholder:font-normal placeholder:normal-case placeholder:text-ink-muted/65 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={isCheckingPromo}
                      className="btn-sheen shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-canvas transition-all duration-200 hover:bg-accent-soft hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.6)] active:scale-95 disabled:opacity-60"
                    >
                      {isCheckingPromo ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isEn ? (
                        "Apply"
                      ) : (
                        "Pakai"
                      )}
                    </button>
                  </div>

                  {appliedPromo && (
                    <div className="mt-2.5 flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
                      <span className="font-semibold">
                        {isEn
                          ? `Promo ${appliedPromo.code} saved ${formatPrice(appliedPromo.discount, currency)}`
                          : `Promo ${appliedPromo.code} hemat ${formatPrice(appliedPromo.discount, currency)}`}
                      </span>
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        aria-label="Hapus promo"
                        className="rounded-md p-0.5 text-emerald-300 transition-colors hover:bg-emerald-500/20"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {promoError && (
                    <p className="mt-2 text-xs font-medium text-rose-400">{promoError}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-muted">
                    {isEn ? "Receipt Email" : "Email Bukti Transaksi"}
                  </label>
                  <div className="group relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-focus-within:text-accent" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setCheckoutNotice(null);
                      }}
                      placeholder="nama@email.com"
                      className="w-full rounded-full border border-border-subtle bg-[#1C212B] py-2.5 pl-11 pr-4 text-sm text-ink placeholder:text-ink-muted/65 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <section className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
              <h2 className="text-base font-bold text-ink sm:text-lg">
                {isEn ? "Top-Up Information" : "Informasi Top Up"}
              </h2>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-muted">
                    <span className="mr-1 text-rose-400">*</span>
                    {accountConfig.primaryLabel}
                  </label>
                  <input
                    type="text"
                    value={userId}
                    onChange={(e) => {
                      setUserId(e.target.value);
                      setNickname(null);
                      setNicknameError(null);
                      setCheckoutNotice(null);
                    }}
                    placeholder={
                      isEn
                        ? accountConfig.primaryPlaceholderEn
                        : accountConfig.primaryPlaceholderId
                    }
                    className="w-full rounded-full border border-border-subtle bg-[#1C212B] px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)] focus:outline-none"
                  />
                </div>

                {needsSecondary && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-ink-muted">
                      <span className="mr-1 text-rose-400">*</span>
                      {accountConfig.secondaryLabel ?? "Zone ID"}
                    </label>
                    {accountConfig.secondaryType === "select" ? (
                      <div className="group relative">
                        <select
                          value={zoneId}
                          onChange={(e) => {
                            setZoneId(e.target.value);
                            setNickname(null);
                            setNicknameError(null);
                            setCheckoutNotice(null);
                          }}
                          className="w-full cursor-pointer appearance-none rounded-full border border-border-subtle bg-[#1C212B] py-2.5 pl-4 pr-10 text-sm text-ink transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)] focus:outline-none"
                        >
                          {(accountConfig.serverOptions ?? []).map((server) => (
                            <option
                              key={server}
                              value={server}
                              className="bg-[#1C212B] text-ink"
                            >
                              {server}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-focus-within:text-accent" />
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={zoneId}
                        onChange={(e) => {
                          setZoneId(e.target.value);
                          setNickname(null);
                          setNicknameError(null);
                          setCheckoutNotice(null);
                        }}
                        placeholder={
                          isEn
                            ? (accountConfig.secondaryPlaceholderEn ??
                              "Enter Zone ID...")
                            : (accountConfig.secondaryPlaceholderId ??
                              "Masukkan Zone ID kamu...")
                        }
                        className="w-full rounded-full border border-border-subtle bg-[#1C212B] px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/65 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1F2532] focus:shadow-[0_0_16px_-6px_rgba(56,189,248,0.45)] focus:outline-none"
                      />
                    )}
                  </div>
                )}

                <p className="px-1 text-[11px] leading-relaxed italic text-ink-muted/85">
                  {isEn ? accountConfig.helperEn : accountConfig.helperId}
                </p>

                <button
                  type="button"
                  onClick={handleCheckNickname}
                  disabled={isCheckingNick}
                  className="btn-sheen flex w-full items-center justify-center gap-2 rounded-xl border border-accent/50 bg-accent/15 px-4 py-2.5 text-xs font-bold text-accent transition-all duration-200 hover:border-accent hover:bg-accent hover:text-canvas hover:shadow-[0_0_20px_-4px_rgba(56,189,248,0.6)] active:scale-[0.98] disabled:opacity-60"
                >
                  {isCheckingNick ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserCheck className="h-4 w-4" />
                  )}
                  <span>
                    {isCheckingNick
                      ? isEn
                        ? "Checking..."
                        : "Memeriksa Akun..."
                      : isEn
                        ? "Check Nickname"
                        : "Cek Nickname"}
                  </span>
                </button>

                {nickname && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-bold text-emerald-400">
                      {isEn ? "Welcome" : "Selamat Datang"}
                    </p>
                    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/15 py-1.5 pl-2 pr-3.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-canvas">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                      <span className="truncate text-xs font-extrabold text-emerald-300">
                        {nickname}
                      </span>
                    </div>
                  </div>
                )}

                {nicknameError && (
                  <p className="text-xs font-medium text-rose-400">
                    {nicknameError}
                  </p>
                )}
              </div>
            </section>

            <div className="sticky top-28 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
              <div className="flex items-center gap-3.5 border-b border-border-subtle pb-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-canvas">
                  <Image
                    src={game.imageUrl}
                    alt={game.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-ink">{game.name}</h3>
                  <p className="truncate text-xs text-ink-muted">{game.publisher}</p>
                </div>
              </div>

              <div className="space-y-3 border-b border-border-subtle py-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">
                    {isEn ? "Selected Item" : "Item Dipilih"}
                  </span>
                  <span className="text-right font-semibold text-ink">
                    {selectedProduct
                      ? selectedProduct.name
                      : isEn
                        ? "Not selected"
                        : "Belum dipilih"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">
                    {isEn ? "Account ID" : "ID Akun"}
                  </span>
                  <span className="text-right font-semibold text-ink">
                    {userId.trim()
                      ? needsSecondary && zoneId.trim()
                        ? `${userId.trim()} (${zoneId.trim()})`
                        : userId.trim()
                      : isEn
                        ? "Not filled"
                        : "Belum diisi"}
                  </span>
                </div>

                {nickname && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-ink-muted">Nickname</span>
                    <span className="text-right font-bold text-emerald-400">
                      {nickname}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">
                    {isEn ? "Payment" : "Pembayaran"}
                  </span>
                  <span
                    className={`text-right font-semibold ${
                      selectedPayment ? "text-ink" : "text-ink-muted"
                    }`}
                  >
                    {selectedPayment
                      ? selectedPayment.name
                      : isEn
                        ? "Not selected"
                        : "Belum dipilih"}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 py-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">
                    {isEn ? "Item Price" : "Harga Item"}
                  </span>
                  <span className="font-semibold text-ink">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">
                    {isEn ? "Service Fee" : "Biaya Layanan"}
                  </span>
                  <span className="font-semibold text-ink">
                    {!selectedPayment
                      ? "-"
                      : adminFee === 0
                        ? isEn
                          ? "Free"
                          : "Gratis"
                        : formatPrice(adminFee, currency)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>{isEn ? "Promo Discount" : "Diskon Promo"}</span>
                    <span className="font-bold">
                      -{formatPrice(discount, currency)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                  <span className="font-bold text-ink">
                    {isEn ? "Total Payment" : "Total Pembayaran"}
                  </span>
                  <span className="text-lg font-extrabold text-accent">
                    {formatPrice(grandTotal, currency)}
                  </span>
                </div>
              </div>

              {checkoutNotice && (
                <div
                  className={`mb-4 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                    checkoutNotice.type === "error"
                      ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                      : "border-accent/35 bg-accent/10 text-ink"
                  }`}
                >
                  {checkoutNotice.message}
                </div>
              )}

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="btn-sheen flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-extrabold text-canvas shadow-[0_0_25px_-5px_rgba(56,189,248,0.65)] transition-all duration-200 hover:bg-accent-soft active:scale-[0.98] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>
                  {isSubmitting
                    ? isEn
                      ? "Processing..."
                      : "Memproses..."
                    : isEn
                      ? "Pay Now"
                      : "Bayar Sekarang"}
                </span>
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-muted">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span>
                  {isEn
                    ? "Safe and encrypted automatic transaction"
                    : "Transaksi aman dan terenkripsi otomatis"}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}