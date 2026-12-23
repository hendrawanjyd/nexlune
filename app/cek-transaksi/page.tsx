import type { Metadata } from "next";
import TransactionChecker from "@/components/TransactionChecker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cek Transaksi | Nexlune",
  description:
    "Lacak status transaksi top up game kamu di Nexlune menggunakan nomor invoice, email pembeli, atau ID akun game.",
};

export default function CekTransaksiPage() {
  return <TransactionChecker />;
}
