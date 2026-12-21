import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk | Nexlune",
  description: "Masuk ke akun Nexlune untuk melihat riwayat top up kamu.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  const params = await searchParams;

  return (
    <AuthForm mode="login" showLogoutSuccess={params.status === "logout"} />
  );
}
