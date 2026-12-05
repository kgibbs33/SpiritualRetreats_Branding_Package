import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { memberDemoEnabled } from "@/lib/member-demo/core";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Your account (demo)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AccountPage() {
  if (!memberDemoEnabled()) notFound();
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
        Demo only. Accounts here are test accounts with made-up listings. Nothing here changes a real listing.
      </p>
      <h1 className="mt-6 text-3xl font-semibold text-celestial-navy">Sign in or create a demo account</h1>
      <p className="mt-3 text-stone-700">Enter your email. You get a one-time sign-in link, no password. Each change you make waits for admin approval.</p>
      <LoginForm />
    </div>
  );
}
