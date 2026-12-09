"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BANNERS = [
  {
    src: "/images/banner_1.jpg",
    alt: "Top Up Kilat 24 Jam Nonstop di Nexlune",
  },
  {
    src: "/images/banner_2.jpg",
    alt: "Diskon 10 Persen dengan Kode Promo NEXLUNE10",
  },
  {
    src: "/images/banner_3.jpg",
    alt: "Top Up Game Aman dan Termurah",
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % BANNERS.length);
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8">
      <div className="group relative overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/5 transition-colors duration-300 hover:border-accent/40">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {BANNERS.map((banner, index) => (
            <div
              key={banner.src}
              className="relative aspect-12/5 w-full shrink-0"
            >
              <Image
                src={banner.src}
                alt={banner.alt}
                fill
                priority={index === 0}
                sizes="(max-width: 1440px) 100vw, 1440px"
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-base/75 via-base/20 to-transparent" />

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Banner sebelumnya"
          className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-base/75 text-ink opacity-90 backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-accent hover:bg-accent-strong hover:text-base hover:opacity-100 active:scale-95 sm:left-4 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Banner berikutnya"
          className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-base/75 text-ink opacity-90 backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-accent hover:bg-accent-strong hover:text-base hover:opacity-100 active:scale-95 sm:right-4 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-3.5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-base/75 px-3.5 py-1.5 backdrop-blur-md">
          {BANNERS.map((banner, idx) => (
            <button
              key={banner.src}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                current === idx
                  ? "w-7 bg-accent shadow-[0_0_10px_rgba(56,189,248,0.8)]"
                  : "w-2 bg-ink/35 hover:bg-ink/75"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}