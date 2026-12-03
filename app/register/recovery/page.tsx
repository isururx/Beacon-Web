"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function RegistrationRecoveryPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEmail(new URLSearchParams(window.location.search).get("email") ?? "");
  }, []);

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`${API_BASE}/membership/registration/resend-confirmation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Could not request a confirmation email.");
      setMessage(data.message || "Confirmation request accepted. Check your inbox and spam folder.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#020817] px-5 py-12 text-white">
      <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-blue-950/20 sm:p-9">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
        <h1 className="text-2xl font-semibold tracking-tight">Recover your registration</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          It looks like this email may already have a registration waiting for verification. Request a fresh confirmation email below.
        </p>
        <form onSubmit={handleResend} className="mt-7 space-y-4">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-200">Registration email</label>
            <input id="email" type="email" required maxLength={320} autoComplete="email" value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-400"
              placeholder="you@example.com" />
          </div>
          {message && <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm leading-6 text-emerald-200">{message}</p>}
          {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Requesting email..." : "Resend confirmation email"}
          </button>
        </form>
        <p className="mt-5 text-xs leading-5 text-slate-500">
          A successful request means the authentication service accepted it, not that delivery is guaranteed. Check spam and wait before retrying.
        </p>
        <div className="mt-7 flex flex-wrap justify-between gap-3 text-sm">
          <Link href="/register" className="text-blue-300 hover:text-blue-200">Back to registration</Link>
          <Link href="/login" className="text-blue-300 hover:text-blue-200">Go to sign in</Link>
        </div>
      </section>
    </main>
  );
}
