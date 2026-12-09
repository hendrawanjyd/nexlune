"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BANNERS = [
  {
    src: "/images/banner-1.jpeg",
    alt: "Top Up Kilat 24 Jam Nonstop di Nexlune",
  },
  {
    src: "/images/banner-2.jpeg",
    alt: "Diskon 10 Persen dengan Kode Promo NEXLUNE10",
  },
  {
    src: "/images/banner-3.jpeg",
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
    <section className="mx-auto max-w-6xl px-4 pt-6">
      <div className="group relative overflow-hidden rounded-2xl border border-ice/15 bg-slate-blue shadow-xl">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {BANNERS.map((banner, index) => (
            <div
              key={banner.src}
              className="relative aspect-[16/9] w-full shrink-0 sm:aspect-[2/1] lg:aspect-[2.3/1]"
            >
              <Image
                src={banner.src}
                alt={banner.alt}
                fill
                priority={index === 0}
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Banner sebelumnya"
          className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-navy/70 text-cloud opacity-80 backdrop-blur-sm transition-all hover:bg-glacier hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Banner berikutnya"
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-navy/70 text-cloud opacity-80 backdrop-blur-sm transition-all hover:bg-glacier hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-navy/60 px-3 py-1.5 backdrop-blur-sm">
          {BANNERS.map((banner, idx) => (
            <button
              key={banner.src}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                current === idx
                  ? "w-6 bg-glacier"
                  : "w-2 bg-ice/50 hover:bg-ice"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}