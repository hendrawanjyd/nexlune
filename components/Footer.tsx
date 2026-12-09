import Image from "next/image";
import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Topup", href: "/" },
  { label: "Cek Transaksi", href: "/invoice" },
  { label: "Promo", href: "/promo" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface/65">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-sm">
            <div className="relative flex h-9 w-32 items-center justify-start overflow-hidden">
              <Image
                src="/images/logo-nexlune.png"
                alt="Nexlune"
                width={185}
                height={185}
                className="h-40 w-40 max-w-none -ml-4 object-contain"
              />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Platform top up game instan, aman, dan terpercaya 24 jam nonstop untuk gamer Indonesia.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-medium text-ink-muted">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-1 transition-colors duration-200 hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-border-subtle/70 pt-6 text-xs text-ink-muted/80">
          © 2026 Nexlune. Seluruh hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}