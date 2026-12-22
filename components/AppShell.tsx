"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import BackgroundPattern from "@/components/BackgroundPattern";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const STANDALONE_ROUTES = ["/login", "/register", "/admin"];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isStandalonePage = STANDALONE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isStandalonePage) {
    return <main className="min-h-dvh w-full">{children}</main>;
  }

  return (
    <>
      <BackgroundPattern />
      <Navbar />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
    </>
  );
}
