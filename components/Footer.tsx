import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-ice/10 bg-slate-blue/40">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-sm">
            <Image
              src="/images/logo-nexlune.png"
              alt="Nexlune"
              width={128}
              height={34}
              className="h-8 w-auto object-contain"
            />
            <p className="mt-3 text-sm leading-relaxed text-ice/75">
              Platform top up game instan, aman, dan terpercaya 24 jam nonstop untuk gamer Indonesia.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-ice/80">
            <Link href="/" className="transition-colors hover:text-cloud">
              Topup
            </Link>
            <Link href="/invoice" className="transition-colors hover:text-cloud">
              Cek Transaksi
            </Link>
            <Link href="/promo" className="transition-colors hover:text-cloud">
              Promo
            </Link>
            <Link href="/leaderboard" className="transition-colors hover:text-cloud">
              Leaderboard
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-ice/10 pt-6 text-xs text-ice/60">
          © 2026 Nexlune. Seluruh hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}