import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundPattern from "@/components/BackgroundPattern";
import { RegionProvider } from "@/components/RegionContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Nexlune | Top Up Game Instan dan Terpercaya",
  description:
    "Platform top up diamond dan voucher game tercepat, aman, dan termurah 24 jam nonstop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col bg-canvas font-sans text-ink selection:bg-accent/30 selection:text-ink">
        <Script
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? ""}
          strategy="afterInteractive"
        />
        <RegionProvider>
          <BackgroundPattern />
          <Navbar />
          <main className="relative z-10 flex-1">{children}</main>
          <Footer />
        </RegionProvider>
      </body>
    </html>
  );
}