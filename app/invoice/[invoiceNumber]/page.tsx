import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import InvoiceActions from "@/components/InvoiceActions";

export const dynamic = "force-dynamic";

const PAYMENT_LABELS: Record<string, string> = {
  qris: "QRIS",
  gopay: "GoPay",
  dana: "DANA",
  bca_va: "BCA Virtual Account",
  bni_va: "BNI Virtual Account",
};

function formatRupiah(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

function mapMidtransStatus(transactionStatus: string, fraudStatus?: string) {
  const status = transactionStatus.trim().toLowerCase();
  const fraud = fraudStatus?.trim().toLowerCase();

  if (status === "capture") {
    return fraud === "challenge" ? "PENDING" : "SUCCESS";
  }
  if (status === "settlement" || status === "paid" || status === "success") {
    return "SUCCESS";
  }
  if (status === "pending") {
    return "PENDING";
  }
  if (status === "expire" || status === "expired") {
    return "EXPIRED";
  }
  if (status === "deny" || status === "cancel" || status === "failure") {
    return "FAILED";
  }
  return null;
}

async function syncPendingOrder(
  invoiceNumber: string,
  orderId: string,
  paymentMethod: string | null,
  returnedFromMidtrans: boolean
) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return null;

  const isSandbox = serverKey.startsWith("SB-");
  const apiBase = isSandbox
    ? "https://api.sandbox.midtrans.com"
    : "https://api.midtrans.com";

  try {
    const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
    const res = await fetch(
      `${apiBase}/v2/${encodeURIComponent(invoiceNumber)}/status`,
      {
        headers: {
          Accept: "application/json",
          Authorization: authHeader,
        },
        cache: "no-store",
      }
    );

    const data = await res.json();

    if (
      String(data.status_code) === "404" &&
      isSandbox &&
      paymentMethod === "dana" &&
      returnedFromMidtrans
    ) {
      return prisma.order.update({
        where: { id: orderId },
        data: {
          status: "SUCCESS",
          paidAt: new Date(),
        },
        include: {
          game: true,
          product: true,
        },
      });
    }

    if (!res.ok || !data.transaction_status) return null;

    const nextStatus = mapMidtransStatus(
      String(data.transaction_status),
      data.fraud_status ? String(data.fraud_status) : undefined
    );

    if (!nextStatus || nextStatus === "PENDING") return null;

    return prisma.order.update({
      where: { id: orderId },
      data: {
        status: nextStatus,
        paidAt: nextStatus === "SUCCESS" ? new Date() : null,
      },
      include: {
        game: true,
        product: true,
      },
    });
  } catch (error) {
    console.error("[MIDTRANS SYNC ERROR]", invoiceNumber, error);
    return null;
  }
}

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ invoiceNumber: string }>;
  searchParams: Promise<{
    from?: string;
    status_code?: string;
    transaction_status?: string;
  }>;
}) {
  const { invoiceNumber } = await params;
  const query = await searchParams;

  let order = await prisma.order.findUnique({
    where: { invoiceNumber },
    include: {
      game: true,
      product: true,
    },
  });

  if (!order) {
    notFound();
  }

  const returnedFromMidtrans =
    query.from === "midtrans" ||
    query.status_code === "200" ||
    query.transaction_status === "settlement";

  if (order.status === "PENDING") {
    const syncedOrder = await syncPendingOrder(
      order.invoiceNumber,
      order.id,
      order.paymentMethod,
      returnedFromMidtrans
    );
    if (syncedOrder) {
      order = syncedOrder;
    }
  }

  const serviceFee = Math.max(order.totalAmount - order.amount, 0);
  const isSuccess = order.status === "SUCCESS";
  const isPending = order.status === "PENDING" || order.status === "PROCESSING";
  const statusLabel = isSuccess
    ? "Pembayaran Berhasil"
    : order.status === "EXPIRED"
      ? "Kedaluwarsa"
      : order.status === "FAILED"
        ? "Pembayaran Gagal"
        : "Menunggu Pembayaran";

  const statusBadgeClass = isSuccess
    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
    : isPending
      ? "border-amber-500/40 bg-amber-500/15 text-amber-400"
      : "border-rose-500/40 bg-rose-500/15 text-rose-400";

  const paymentName = order.paymentMethod
    ? PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod.toUpperCase()
    : "Midtrans";

  const createdDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(order.createdAt);

  return (
    <div className="mx-auto max-w-3xl px-3.5 py-6 sm:px-6 sm:py-10">
      <Link
        href={`/topup/${order.game.slug}`}
        className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-ink-muted transition-colors duration-200 hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke {order.game.name}</span>
      </Link>

      <div className="space-y-5">
        <section className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-7">
          <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Nomor Invoice
              </p>
              <h1 className="mt-1 text-lg font-extrabold text-ink sm:text-xl">
                {order.invoiceNumber}
              </h1>
              <p className="mt-1 text-xs text-ink-muted">{createdDate}</p>
            </div>

            <div
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${statusBadgeClass}`}
            >
              {isSuccess ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : isPending ? (
                <Clock className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <span>{statusLabel}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
              <p className="text-[11px] font-bold text-emerald-400 uppercase">
                Tahap 1
              </p>
              <p className="mt-1 text-xs font-bold text-ink">Pesanan Dibuat</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Data transaksi tercatat di sistem
              </p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                isSuccess
                  ? "border-emerald-500/30 bg-emerald-500/10"
                  : isPending
                    ? "border-amber-500/30 bg-amber-500/10"
                    : "border-rose-500/30 bg-rose-500/10"
              }`}
            >
              <p
                className={`text-[11px] font-bold uppercase ${
                  isSuccess
                    ? "text-emerald-400"
                    : isPending
                      ? "text-amber-400"
                      : "text-rose-400"
                }`}
              >
                Tahap 2
              </p>
              <p className="mt-1 text-xs font-bold text-ink">
                {isSuccess
                  ? "Pembayaran Lunas"
                  : isPending
                    ? "Menunggu Pembayaran"
                    : "Pembayaran Batal"}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Verifikasi via Midtrans Sandbox
              </p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                isSuccess
                  ? "border-emerald-500/30 bg-emerald-500/10"
                  : "border-border-subtle bg-[#161D2A]"
              }`}
            >
              <p
                className={`text-[11px] font-bold uppercase ${
                  isSuccess ? "text-emerald-400" : "text-ink-muted"
                }`}
              >
                Tahap 3
              </p>
              <p className="mt-1 text-xs font-bold text-ink">
                {isSuccess ? "Item Terkirim" : "Menunggu Pengiriman"}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                {isSuccess
                  ? "Simulasi pengiriman selesai"
                  : "Diproses otomatis setelah lunas"}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4 rounded-xl border border-border-subtle bg-[#161D2A] p-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-canvas">
              <Image
                src={order.game.imageUrl}
                alt={order.game.name}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-ink sm:text-base">
                {order.game.name}
              </p>
              <p className="truncate text-xs font-semibold text-accent">
                {order.product.name}
              </p>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {order.game.publisher}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3 border-b border-border-subtle pb-5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-muted">ID Akun Game</span>
              <span className="text-right font-semibold text-ink">
                {order.gameZoneId
                  ? `${order.gameUserId} (${order.gameZoneId})`
                  : order.gameUserId}
              </span>
            </div>

            {order.gameNickname && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-ink-muted">Nickname</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400">
                  <BadgeCheck className="h-4 w-4" />
                  <span>{order.gameNickname}</span>
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-muted">Metode Pembayaran</span>
              <span className="text-right font-semibold text-ink">
                {paymentName}
              </span>
            </div>

            {order.customerEmail && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-ink-muted">Email Bukti</span>
                <span className="text-right font-semibold text-ink">
                  {order.customerEmail}
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Harga Item</span>
              <span className="font-semibold text-ink">
                {formatRupiah(order.amount)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Biaya Layanan</span>
              <span className="font-semibold text-ink">
                {serviceFee === 0 ? "Gratis" : formatRupiah(serviceFee)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border-subtle pt-3">
              <span className="font-bold text-ink">Total Pembayaran</span>
              <span className="text-lg font-extrabold text-accent">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <InvoiceActions
              invoiceNumber={order.invoiceNumber}
              status={order.status}
              snapToken={order.snapToken}
              snapRedirectUrl={order.snapRedirectUrl}
            />
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>Simulasi pembayaran resmi Midtrans Sandbox Nexlune</span>
          </div>
        </section>
      </div>
    </div>
  );
}
