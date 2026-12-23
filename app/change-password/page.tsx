"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken, signOutEverywhere } from "@/lib/auth";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAccessToken().then((value) => {
      if (!value) router.replace("/login");
      else setToken(value);
    }).catch(() => router.replace("/login"));
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 12) { setError("Use at least 12 characters."); return; }
    if (password !== confirm) { setError("The passwords do not match."); return; }
    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    if (!apiBase || !token) { setError("Your session is not ready. Please sign in again."); return; }
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/auth/change-temporary-password`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.detail || "Unable to change your password.");
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change your password.");
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    await signOutEverywhere();
    router.replace("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#071326] px-5 py-12 text-white">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-3xl border border-white/10 bg-white/[0.05] p-8 shadow-2xl">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-300">Colombo Beacon</p>
          <h1 className="mt-3 text-2xl font-extrabold">Choose a new password</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Your administrator issued a temporary password. Set a new password to continue to your workspace.</p>
        </div>
        <label className="block"><span className="mb-2 block text-sm font-medium text-slate-200">New password</span><input required minLength={12} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none focus:border-blue-400" /></label>
        <label className="block"><span className="mb-2 block text-sm font-medium text-slate-200">Confirm new password</span><input required minLength={12} type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm outline-none focus:border-blue-400" /></label>
        {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
        <button disabled={loading || !token} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold hover:bg-blue-500 disabled:opacity-60">{loading ? "Updating password…" : "Save new password"}</button>
        <button type="button" onClick={() => void signOut()} className="w-full rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5">Sign out</button>
      </form>
    </main>
  );
}
