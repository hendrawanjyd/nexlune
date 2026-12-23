"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  CreditCard,
  Home,
  Loader2,
  RefreshCw,
} from "lucide-react";

type SnapResult = {
  order_id?: string;
  transaction_id?: string;
  transaction_status?: string;
  status_code?: string;
  payment_type?: string;
};

type SnapWindow = Window & {
  snap?: {
    pay: (
      token: string,
      options?: {
        onSuccess?: (result?: SnapResult) => void;
        onPending?: (result?: SnapResult) => void;
        onError?: (result?: SnapResult) => void;
        onClose?: () => void;
      }
    ) => void;
  };
};

type Props = {
  invoiceNumber: string;
  status: string;
  snapToken: string | null;
  snapRedirectUrl: string | null;
};

export default function InvoiceActions({
  invoiceNumber,
  status,
  snapToken,
  snapRedirectUrl,
}: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function confirmOrderFromSnap(result?: SnapResult) {
    try {
      await fetch("/api/orders/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceNumber,
          source: "snap_on_success",
          snapResult: result ?? null,
        }),
      });
    } catch {
      return;
    }
  }

  async function handleCopyInvoice() {
    try {
      await navigator.clipboard.writeText(invoiceNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleContinuePayment() {
    const snap = (window as SnapWindow).snap;
    if (snapToken && snap) {
      snap.pay(snapToken, {
        onSuccess: async (result) => {
          await confirmOrderFromSnap(result);
          router.refresh();
        },
        onPending: () => router.refresh(),
        onError: () => router.refresh(),
        onClose: () => router.refresh(),
      });
      return;
    }

    if (snapRedirectUrl) {
      window.open(snapRedirectUrl, "_blank", "noopener,noreferrer");
    }
  }

  function handleCheckStatus() {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 900);
  }

  return (
    <div className="space-y-3">
      {status === "PENDING" && (snapToken || snapRedirectUrl) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleContinuePayment}
            className="btn-sheen flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-extrabold text-canvas shadow-[0_0_25px_-5px_rgba(56,189,248,0.65)] transition-all duration-200 hover:bg-accent-soft active:scale-[0.98]"
          >
            <CreditCard className="h-4 w-4" />
            <span>Bayar Sekarang</span>
          </button>

          <button
            type="button"
            onClick={handleCheckStatus}
            disabled={isRefreshing}
            className="btn-sheen flex items-center justify-center gap-2 rounded-xl border border-accent/50 bg-accent/15 px-5 py-3 text-sm font-bold text-accent transition-all duration-200 hover:border-accent hover:bg-accent hover:text-canvas active:scale-[0.98] disabled:opacity-60"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>{isRefreshing ? "Memeriksa..." : "Cek Status Pembayaran"}</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleCopyInvoice}
          className="flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-[#161D2A] px-4 py-2.5 text-xs font-bold text-ink transition-all duration-200 hover:border-accent/60 hover:text-accent active:scale-[0.98]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{copied ? "Nomor Invoice Tersalin" : "Salin Nomor Invoice"}</span>
        </button>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-[#161D2A] px-4 py-2.5 text-xs font-bold text-ink transition-all duration-200 hover:border-accent/60 hover:text-accent active:scale-[0.98]"
        >
          <Home className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}
