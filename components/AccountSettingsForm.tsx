"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useRegion } from "@/components/RegionContext";

type Props = {
  initialName: string;
  initialEmail: string;
  onProfileUpdated: (updated: { name: string; email: string }) => void;
};

type FormFeedback = {
  type: "success" | "error";
  message: string;
};

export default function AccountSettingsForm({
  initialName,
  initialEmail,
  onProfileUpdated,
}: Props) {
  const { language } = useRegion();
  const isEn = language === "EN";

  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<FormFeedback | null>(
    null
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<FormFeedback | null>(
    null
  );

  const isProfileChanged =
    name.trim() !== initialName.trim() ||
    email.trim().toLowerCase() !== initialEmail.trim().toLowerCase();

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    setProfileFeedback(null);

    if (name.trim().length < 2) {
      setProfileFeedback({
        type: "error",
        message: isEn
          ? "Full name must be at least 2 characters"
          : "Nama lengkap minimal 2 karakter",
      });
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setProfileFeedback({
        type: "error",
        message: isEn
          ? "Please enter a valid email address"
          : "Masukkan alamat email yang valid",
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setProfileFeedback({
          type: "error",
          message:
            json.message ||
            (isEn ? "Failed to update profile" : "Gagal memperbarui profil"),
        });
        return;
      }

      onProfileUpdated({
        name: json.data.name,
        email: json.data.email,
      });

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("nexlune-user-updated"));
      }

      setProfileFeedback({
        type: "success",
        message: isEn
          ? "Profile updated successfully"
          : "Profil berhasil diperbarui",
      });
    } catch {
      setProfileFeedback({
        type: "error",
        message: isEn
          ? "Network error, please try again"
          : "Terjadi kesalahan koneksi, silakan coba lagi",
      });
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({
        type: "error",
        message: isEn
          ? "Current password is required"
          : "Kata sandi saat ini wajib diisi",
      });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordFeedback({
        type: "error",
        message: isEn
          ? "New password must be at least 6 characters"
          : "Kata sandi baru minimal 6 karakter",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: "error",
        message: isEn
          ? "New password confirmation does not match"
          : "Konfirmasi kata sandi baru tidak cocok",
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setPasswordFeedback({
          type: "error",
          message:
            json.message ||
            (isEn
              ? "Failed to update password"
              : "Gagal memperbarui kata sandi"),
        });
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFeedback({
        type: "success",
        message: isEn
          ? "Password changed successfully"
          : "Kata sandi berhasil diperbarui",
      });
    } catch {
      setPasswordFeedback({
        type: "error",
        message: isEn
          ? "Network error, please try again"
          : "Terjadi kesalahan koneksi, silakan coba lagi",
      });
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleProfileSubmit}
        className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6"
      >
        <div>
          <h2 className="text-base font-bold text-ink sm:text-lg">
            {isEn ? "Profile" : "Profil"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            {isEn
              ? "This information is private, so be careful with what you share."
              : "Informasi ini bersifat rahasia, jadi berhati-hatilah dengan apa yang kamu bagikan."}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              {isEn ? "Your Name" : "Nama Lengkap"}
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setProfileFeedback(null);
              }}
              placeholder={
                isEn ? "Enter your full name" : "Masukkan nama lengkap"
              }
              className="w-full rounded-xl border border-border-subtle bg-[#161D2A] px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              {isEn ? "Email Address" : "Alamat Email"}
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setProfileFeedback(null);
              }}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-border-subtle bg-[#161D2A] px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
            />
          </div>
        </div>

        {profileFeedback && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              profileFeedback.type === "success"
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/35 bg-rose-500/10 text-rose-300"
            }`}
          >
            {profileFeedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{profileFeedback.message}</span>
          </div>
        )}

        <div className="mt-5">
          <button
            type="submit"
            disabled={!isProfileChanged || isSavingProfile}
            className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-extrabold text-canvas shadow-[0_0_20px_-6px_rgba(56,189,248,0.65)] transition-all duration-200 hover:bg-accent-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {isSavingProfile
                ? isEn
                  ? "Saving..."
                  : "Menyimpan..."
                : isEn
                  ? "Update Profile"
                  : "Ubah Profil"}
            </span>
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6"
      >
        <div>
          <h2 className="text-base font-bold text-ink sm:text-lg">
            {isEn ? "Change Password" : "Ubah Kata Sandi"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            {isEn
              ? "Make sure you remember your new password before updating it."
              : "Pastikan kamu mengingat kata sandi baru kamu sebelum mengubahnya."}
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              {isEn ? "Current Password" : "Kata Sandi Saat Ini"}
            </label>
            <div className="relative">
              <input
                id="current-password"
                type={showCurrent ? "text" : "password"}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setPasswordFeedback(null);
                }}
                placeholder={isEn ? "Current Password" : "Kata Sandi Saat Ini"}
                className="w-full rounded-xl border border-border-subtle bg-[#161D2A] py-2.5 pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label="Tampilkan atau sembunyikan kata sandi"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-xs font-semibold text-ink-muted"
              >
                {isEn ? "New Password" : "Kata Sandi Baru"}
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordFeedback(null);
                  }}
                  placeholder={
                    isEn ? "Minimum 6 characters" : "Minimal 6 karakter"
                  }
                  className="w-full rounded-xl border border-border-subtle bg-[#161D2A] py-2.5 pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label="Tampilkan atau sembunyikan kata sandi baru"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink"
                >
                  {showNew ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="mb-1.5 block text-xs font-semibold text-ink-muted"
              >
                {isEn ? "Confirm New Password" : "Konfirmasi Kata Sandi Baru"}
              </label>
              <div className="relative">
                <input
                  id="confirm-new-password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordFeedback(null);
                  }}
                  placeholder={
                    isEn
                      ? "Re-enter your new password"
                      : "Ulangi kata sandi baru"
                  }
                  className="w-full rounded-xl border border-border-subtle bg-[#161D2A] py-2.5 pl-3.5 pr-11 text-sm text-ink placeholder:text-ink-muted/60 transition-all duration-200 hover:border-white/20 focus:border-accent focus:bg-[#1A2232] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label="Tampilkan atau sembunyikan konfirmasi kata sandi"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {passwordFeedback && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              passwordFeedback.type === "success"
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/35 bg-rose-500/10 text-rose-300"
            }`}
          >
            {passwordFeedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{passwordFeedback.message}</span>
          </div>
        )}

        <div className="mt-5">
          <button
            type="submit"
            disabled={isSavingPassword}
            className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-extrabold text-canvas shadow-[0_0_20px_-6px_rgba(56,189,248,0.65)] transition-all duration-200 hover:bg-accent-soft active:scale-95 disabled:opacity-60"
          >
            {isSavingPassword && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            <span>
              {isSavingPassword
                ? isEn
                  ? "Updating..."
                  : "Memperbarui..."
                : isEn
                  ? "Change Password"
                  : "Ubah Kata Sandi"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
