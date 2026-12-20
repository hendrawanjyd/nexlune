"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BANNERS = [
  {
    src: "/images/banner_1.webp",
    alt: "Top Up Terkece Mobile Legends di Nexlune",
  },
  {
    src: "/images/banner_2.webp",
    alt: "Promo Free Fire Winterlands 2026 Lebih Hemat di Nexlune",
  },
  {
    src: "/images/banner_3.webp",
    alt: "Taklukkan Erangel Subzero PUBG Mobile di Nexlune",
  },
  {
    src: "/images/banner_4.webp",
    alt: "Top Up Robux Roblox Cepat dan Aman di Nexlune",
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, 5000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function resetAutoSlide() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
  }

  function prevSlide() {
    setCurrent((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
    resetAutoSlide();
  }

  function nextSlide() {
    setCurrent((prev) => (prev + 1) % BANNERS.length);
    resetAutoSlide();
  }

  function goToSlide(index: number) {
    setCurrent(index);
    resetAutoSlide();
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - event.changedTouches[0].clientX;
    if (delta > 40) {
      nextSlide();
    } else if (delta < -40) {
      prevSlide();
    }
    touchStartX.current = null;
  }

  return (
    <section className="mx-auto max-w-[1440px] px-3.5 pt-4 sm:px-6 sm:pt-5 lg:px-8">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group relative overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/5 sm:rounded-2xl"
      >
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

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-canvas/75 via-canvas/20 to-transparent sm:h-20" />

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Banner sebelumnya"
          className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-canvas/80 text-ink opacity-90 transition-all duration-200 hover:scale-110 hover:border-accent hover:bg-accent-strong hover:text-canvas hover:opacity-100 active:scale-95 sm:left-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Banner berikutnya"
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-canvas/80 text-ink opacity-90 transition-all duration-200 hover:scale-110 hover:border-accent hover:bg-accent-strong hover:text-canvas hover:opacity-100 active:scale-95 sm:right-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-canvas/80 px-2.5 py-1 sm:bottom-3.5 sm:gap-2 sm:px-3.5 sm:py-1.5">
          {BANNERS.map((banner, idx) => (
            <button
              key={banner.src}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 sm:h-2 ${
                current === idx
                  ? "w-5 bg-accent shadow-[0_0_10px_rgba(56,189,248,0.8)] sm:w-7"
                  : "w-1.5 bg-ink/35 hover:bg-ink/75 sm:w-2"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
