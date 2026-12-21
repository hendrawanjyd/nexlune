"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, ShieldCheck, Zap } from "lucide-react";
import { useRegion } from "@/components/RegionContext";

const PAYMENT_LOGOS = [
  { name: "QRIS", src: "/images/payments/qris.png", imgClass: "w-15 sm:w-16" },
  { name: "GoPay", src: "/images/payments/gopay.png", imgClass: "w-[70px] sm:w-[74px]" },
  { name: "DANA", src: "/images/payments/dana.jpg", imgClass: "w-[68px] sm:w-[72px]" },
  { name: "BCA", src: "/images/payments/bca.jpg", imgClass: "w-[64px] sm:w-[68px]" },
  { name: "BNI", src: "/images/payments/bni.jpg", imgClass: "w-[64px] sm:w-[68px]" },
];

function InstagramIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
      <defs>
        <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="5%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="60%" stopColor="#D6249F" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="36" height="36" rx="9" fill="url(#igGrad)" />
      <rect
        x="8.5"
        y="8.5"
        width="19"
        height="19"
        rx="5.5"
        fill="none"
        stroke="#F4F6F8"
        strokeWidth="2.3"
      />
      <circle
        cx="18"
        cy="18"
        r="4.5"
        fill="none"
        stroke="#F4F6F8"
        strokeWidth="2.3"
      />
      <circle cx="23.5" cy="12.5" r="1.4" fill="#F4F6F8" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
      <rect
        width="36"
        height="36"
        rx="9"
        fill="#141519"
        stroke="#2C303A"
        strokeWidth="1.2"
      />
      <path
        d="M21.4 9H18.4V21.1C18.4 22.8 17 24.1 15.3 24.1C13.6 24.1 12.2 22.7 12.2 21C12.2 19.3 13.6 17.9 15.3 17.9C15.7 17.9 16 18 16.3 18.1V15C16 14.9 15.7 14.9 15.3 14.9C11.9 14.9 9.2 17.6 9.2 21C9.2 24.4 11.9 27.1 15.3 27.1C18.7 27.1 21.4 24.4 21.4 21V14.7C22.7 15.7 24.3 16.2 26 16.2V13.2C23.5 13.2 21.4 11.3 21.4 9Z"
        fill="#25F4EE"
        transform="translate(-0.8 -0.6)"
      />
      <path
        d="M21.4 9H18.4V21.1C18.4 22.8 17 24.1 15.3 24.1C13.6 24.1 12.2 22.7 12.2 21C12.2 19.3 13.6 17.9 15.3 17.9C15.7 17.9 16 18 16.3 18.1V15C16 14.9 15.7 14.9 15.3 14.9C11.9 14.9 9.2 17.6 9.2 21C9.2 24.4 11.9 27.1 15.3 27.1C18.7 27.1 21.4 24.4 21.4 21V14.7C22.7 15.7 24.3 16.2 26 16.2V13.2C23.5 13.2 21.4 11.3 21.4 9Z"
        fill="#FE2C55"
        transform="translate(0.8 0.6)"
      />
      <path
        d="M21.4 9H18.4V21.1C18.4 22.8 17 24.1 15.3 24.1C13.6 24.1 12.2 22.7 12.2 21C12.2 19.3 13.6 17.9 15.3 17.9C15.7 17.9 16 18 16.3 18.1V15C16 14.9 15.7 14.9 15.3 14.9C11.9 14.9 9.2 17.6 9.2 21C9.2 24.4 11.9 27.1 15.3 27.1C18.7 27.1 21.4 24.4 21.4 21V14.7C22.7 15.7 24.3 16.2 26 16.2V13.2C23.5 13.2 21.4 11.3 21.4 9Z"
        fill="#F4F6F8"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
      <rect width="36" height="36" rx="9" fill="#1877F2" />
      <path
        d="M23.5 23.2L24.3 18.2H19.5V15C19.5 13.6 20.2 12.3 22.4 12.3H24.6V8C24.6 8 22.6 7.7 20.7 7.7C16.7 7.7 14.1 10.1 14.1 14.5V18.2H9.7V23.2H14.1V36H19.5V23.2H23.5Z"
        fill="#F4F6F8"
      />
    </svg>
  );
}

export default function Footer() {
  const { language } = useRegion();
  const pathname = usePathname();
    if (pathname === "/login" || pathname === "/register") {
      return null;
    }
  const isEn = language === "EN";
  const footerLinks = [
    { label: "Topup", href: "/" },
    {
      label: isEn ? "Check Transaction" : "Cek Transaksi",
      href: "/cek-transaksi",
    },
  ];

  return (
    <footer className="relative z-10 mt-0 border-t border-border-subtle bg-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="relative flex h-11 w-40 items-center justify-start overflow-hidden sm:h-12 sm:w-44">
              <Image
                src="/images/logo-nexlune.png"
                alt="Nexlune"
                width={230}
                height={230}
                className="h-46 w-46 max-w-none -ml-4 object-contain sm:h-50 sm:w-50 sm:-ml-5"
              />
            </div>

            <p className="mt-3 max-w-sm text-xs leading-relaxed text-ink-muted sm:text-sm">
              {isEn
                ? "Instant, secure, and trusted 24/7 game top-up platform with complete payment options."
                : "Platform top up game instan, aman, dan terpercaya 24 jam nonstop dengan pilihan pembayaran lengkap untuk gamer Indonesia."}
            </p>

            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Nexlune"
                className="transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Nexlune"
                className="transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105"
              >
                <TikTokIcon />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Nexlune"
                className="transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105"
              >
                <FacebookIcon />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 lg:col-span-4 lg:gap-8">
            <div>
              <h3 className="text-xs font-extrabold tracking-wider text-ink uppercase">
                {isEn ? "Navigation" : "Navigasi"}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink-muted">
                {footerLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors duration-200 hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-extrabold tracking-wider text-ink uppercase">
                {isEn ? "Highlights" : "Keunggulan"}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink-muted">
                <li className="flex items-center gap-2">
                  <Zap className="h-4 w-4 shrink-0 text-accent" />
                  <span>{isEn ? "Instant Process" : "Proses Kilat"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-accent" />
                  <span>{isEn ? "Active 24/7" : "Aktif 24 Jam"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
                  <span>{isEn ? "Secure Payment" : "Transaksi Aman"}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-4">
            <h3 className="text-xs font-extrabold tracking-wider text-ink uppercase">
              {isEn ? "Support & Payments" : "Bantuan & Pembayaran"}
            </h3>

            <a
              href="mailto:support@nexlune.id"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors duration-200 hover:text-accent"
            >
              <Mail className="h-4 w-4 text-accent" />
              <span>support@nexlune.id</span>
            </a>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              {PAYMENT_LOGOS.map((payment) => (
                <div
                  key={payment.name}
                  className="flex h-10 items-center justify-center overflow-hidden rounded-lg bg-[#F1F3F5] px-2 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 sm:w-24"
                >
                  <Image
                    src={payment.src}
                    alt={payment.name}
                    width={96}
                    height={40}
                    unoptimized
                    className={`${payment.imgClass} h-auto object-contain mix-blend-multiply`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-border-subtle/80 pt-6 text-center text-xs text-ink-muted sm:mt-10 sm:flex-row sm:text-left">
          <p>
            {isEn
              ? "© 2026 Nexlune. All rights reserved."
              : "© 2026 Nexlune. Seluruh hak cipta dilindungi."}
          </p>
        </div>
      </div>
    </footer>
  );
}