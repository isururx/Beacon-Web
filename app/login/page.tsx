"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { clearAdminAccessToken, setAdminAccessToken } from "@/lib/auth";
import PasswordInput from "@/app/components/PasswordInput";

type LoginResponse = {
  account_type: "admin" | "member";
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in?: number;
};

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    if (!apiBase) {
      setError("The sign-in service is not configured yet.");
      return;
    }
    setLoading(true);
    try {
      // Clear the previous identity before attempting another account.
      clearAdminAccessToken();
      await supabase?.auth.signOut();

      const response = await fetch(`${apiBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || "Unable to sign in. Check your credentials.");

      const session = result as LoginResponse;
      if (session.account_type === "admin") {
        if (!session.access_token) throw new Error("The administrator session could not be created.");
        setAdminAccessToken(session.access_token);
        router.replace("/dashboard");
        return;
      }

      if (!supabase || !session.refresh_token) {
        throw new Error("The member session could not be established.");
      }
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      });
      if (sessionError) throw new Error(sessionError.message);

      const identityResponse = await fetch(`${apiBase}/auth/me`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!identityResponse.ok) throw new Error("Unable to load your account details.");
      const identity = await identityResponse.json();
      router.replace(identity.must_change_password ? "/change-password" : "/membership/status");
    } catch (err) {
      clearAdminAccessToken();
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#020817] px-5 py-16 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-white/[0.04] p-8">
        <div className="text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
          <h1 className="text-2xl font-semibold">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to your Beacon workspace.</p>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-200">Email or admin username</label>
          <input className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none focus:border-blue-400" type="text" required autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-200">Password</label>
          <PasswordInput className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none focus:border-blue-400" required autoComplete="current-password" value={password} onChange={setPassword} />
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
        <p className="text-center text-sm text-slate-400">New to Beacon? <Link href="/register" className="font-medium text-blue-300 hover:text-blue-200">Create an account</Link></p>
      </form>
    </main>
  );
}
