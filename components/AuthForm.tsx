"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  X,
} from "lucide-react";
import { useRegion } from "@/components/RegionContext";

type AuthMode = "login" | "register";

export default function AuthForm({
  mode,
  showLogoutSuccess = false,
}: {
  mode: AuthMode;
  showLogoutSuccess?: boolean;
}) {
  const { language } = useRegion();
  const router = useRouter();
  const isEn = language === "EN";
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isToastMounted, setIsToastMounted] = useState(showLogoutSuccess);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissLogoutAlert = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setIsToastVisible(false);
    if (
      typeof window !== "undefined" &&
      window.location.search.includes("status=logout")
    ) {
      window.history.replaceState(null, "", "/login");
    }
    if (unmountTimerRef.current) {
      clearTimeout(unmountTimerRef.current);
    }
    unmountTimerRef.current = setTimeout(() => {
      setIsToastMounted(false);
    }, 320);
  }, []);

  useEffect(() => {
    if (!showLogoutSuccess) return;

    const enterTimer = setTimeout(() => {
      setIsToastVisible(true);
    }, 20);

    hideTimerRef.current = setTimeout(() => {
      dismissLogoutAlert();
    }, 4000);

    return () => {
      clearTimeout(enterTimer);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (unmountTimerRef.current) clearTimeout(unmountTimerRef.current);
    };
  }, [showLogoutSuccess, dismissLogoutAlert]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    if (isToastMounted) {
      dismissLogoutAlert();
    }

    if (isRegister && name.trim().length < 2) {
      setErrorMessage(
        isEn
          ? "Full name must be at least 2 characters"
          : "Nama lengkap minimal 2 karakter"
      );
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setErrorMessage(
        isEn
          ? "Please enter a valid email address"
          : "Masukkan alamat email yang valid"
      );
      return;
    }

    if (password.length < 6) {
      setErrorMessage(
        isEn
          ? "Password must be at least 6 characters"
          : "Kata sandi minimal 6 karakter"
      );
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setErrorMessage(
        isEn
          ? "Password confirmation does not match"
          : "Konfirmasi kata sandi tidak cocok"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? {
            name: name.trim(),
            email: email.trim(),
            password,
            confirmPassword,
          }
        : {
            email: email.trim(),
            password,
            rememberMe,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMessage(
          json.message ||
            (isEn ? "Authentication failed" : "Proses autentikasi gagal")
        );
        return;
      }

      const targetPath = json.data?.role === "ADMIN" ? "/admin" : "/";
      router.push(targetPath);
      router.refresh();
    } catch {
      setErrorMessage(
        isEn
          ? "Network error, please try again"
          : "Terjadi kesalahan koneksi, silakan coba lagi"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-dvh w-full bg-canvas lg:flex lg:h-dvh lg:overflow-hidden">
      {isToastMounted && (
        <div
          role="status"
          className={`fixed left-1/2 top-5 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-stretch overflow-hidden rounded-xl border border-border-subtle bg-surface shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] transition-all duration-300 ease-out ${
            isToastVisible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-8 opacity-0"
          }`}
        >
          <div className="flex flex-1 items-start gap-3 px-4 py-3.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink">
                {isEn ? "Success!" : "Berhasil!"}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {isEn
                  ? "You have been signed out"
                  : "Anda telah berhasil keluar"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissLogoutAlert}
            className="shrink-0 border-l border-border-subtle px-5 text-xs font-semibold text-ink transition-colors hover:bg-surface-hover hover:text-accent"
          >
            {isEn ? "Close" : "Tutup"}
          </button>
        </div>
      )}

      <div className="hidden lg:flex lg:h-full lg:shrink-0 lg:items-center lg:p-4 xl:p-5">
        <div className="relative h-full aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#0D1321] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
          <Image
            src="/images/poster_auth.webp"
            alt="Nexlune Top Up Game Terpercaya"
            fill
            priority
            sizes="(max-width: 1024px) 0vw, 55vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      <div className="relative flex min-h-dvh flex-1 flex-col items-center overflow-y-auto px-5 py-14 sm:px-10 lg:min-h-0 lg:py-8">
        <Link
          href="/"
          aria-label={isEn ? "Back to home" : "Kembali ke beranda"}
          title={isEn ? "Back to home" : "Kembali ke beranda"}
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/8 text-ink transition-all duration-200 hover:bg-white/15 hover:text-accent active:scale-95 sm:right-7 sm:top-6"
        >
          <X className="h-5 w-5" />
        </Link>

        <div className="my-auto w-full max-w-[390px]">
          <div className="flex flex-col items-center text-center">
            <Link
              href="/"
              className="relative flex h-11 w-36 items-center justify-center overflow-hidden"
            >
              <Image
                src="/images/logo-nexlune.png"
                alt="Nexlune"
                width={220}
                height={220}
                priority
                className="h-44 w-44 max-w-none object-contain"
              />
            </Link>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink">
              {isRegister
                ? isEn
                  ? "Create Account"
                  : "Daftar Akun"
                : isEn
                  ? "Welcome Back"
                  : "Masuk ke Akun"}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
              {isRegister
                ? isEn
                  ? "Create a Nexlune account to save your top-up history."
                  : "Buat akun Nexlune untuk menyimpan riwayat top up kamu."
                : isEn
                  ? "Sign in to access your Nexlune account and orders."
                  : "Masuk untuk melihat riwayat pesanan dan status transaksi."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-3.5">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  {isEn ? "Full Name" : "Nama Lengkap"}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder={
                    isEn ? "Enter your full name" : "Masukkan nama lengkap"
                  }
                  className="w-full rounded-xl border border-border-subtle bg-[#161D2A] px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold text-ink-muted"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-border-subtle bg-[#161D2A] px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-semibold text-ink-muted"
              >
                {isEn ? "Password" : "Kata Sandi"}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder={
                    isEn ? "Minimum 6 characters" : "Minimal 6 karakter"
                  }
                  className="w-full rounded-xl border border-border-subtle bg-[#161D2A] py-2.5 pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? isEn
                        ? "Hide password"
                        : "Sembunyikan kata sandi"
                      : isEn
                        ? "Show password"
                        : "Tampilkan kata sandi"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  {isEn ? "Confirm Password" : "Konfirmasi Kata Sandi"}
                </label>
                <div className="relative">
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrorMessage(null);
                    }}
                    placeholder={
                      isEn ? "Re-enter your password" : "Ulangi kata sandi kamu"
                    }
                    className="w-full rounded-xl border border-border-subtle bg-[#161D2A] py-2.5 pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? isEn
                          ? "Hide password"
                          : "Sembunyikan kata sandi"
                        : isEn
                          ? "Show password"
                          : "Tampilkan kata sandi"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {!isRegister && (
              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-muted select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 cursor-pointer rounded border-border-subtle bg-[#161D2A] accent-accent"
                  />
                  <span>
                    {isEn ? "Remember me for 30 days" : "Ingat saya selama 30 hari"}
                  </span>
                </label>
              </div>
            )}

            {errorMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-sheen mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-extrabold text-canvas shadow-[0_0_24px_-6px_rgba(56,189,248,0.65)] transition-all duration-200 hover:bg-accent-soft active:scale-[0.98] disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? isEn
                    ? "Processing..."
                    : "Memproses..."
                  : isRegister
                    ? isEn
                      ? "Sign Up"
                      : "Daftar Sekarang"
                    : isEn
                      ? "Sign In"
                      : "Masuk"}
              </span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-ink-muted sm:text-sm">
            {isRegister
              ? isEn
                ? "Already have an account? "
                : "Sudah punya akun? "
              : isEn
                ? "Don't have an account? "
                : "Belum punya akun? "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-bold text-ink underline decoration-ink-muted/60 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              {isRegister
                ? isEn
                  ? "Sign in"
                  : "Masuk"
                : isEn
                  ? "Sign up"
                  : "Daftar"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
