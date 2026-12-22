"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function RegistrationRecoveryPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[80vh] items-center justify-center bg-[#020817] px-5 py-16 text-white">
          <p className="text-sm text-slate-400">Loading registration recovery...</p>
        </main>
      }
    >
      <RegistrationRecoveryForm />
    </Suspense>
  );
}

function RegistrationRecoveryForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function resendConfirmation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!supabase) {
      setError("The account service is not configured. Please contact the Beacon team.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Enter the email address used during registration.");
      return;
    }

    setLoading(true);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: normalizedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/register/verify`,
        },
      });

      if (resendError) {
        setError(resendError.message);
      } else {
        setNotice(
          "Supabase accepted the confirmation resend request. Check your inbox and spam folder. This response does not confirm that the email was delivered."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to request a confirmation email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#020817] px-5 py-16 text-white">
      <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-8">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
        <h1 className="text-center text-2xl font-semibold">Recover your registration</h1>
        <p className="mt-4 text-center text-sm leading-6 text-slate-400">
          Already started registration? Request another email confirmation link using the same address.
        </p>

        <form onSubmit={resendConfirmation} className="mt-8 space-y-5">
          <div>
            <label htmlFor="recovery-email" className="mb-2 block text-sm font-medium text-slate-200">Email address</label>
            <input
              id="recovery-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none focus:border-blue-400"
              placeholder="you@example.com"
            />
          </div>

          {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
          {notice && <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{notice}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Requesting..." : "Resend confirmation email"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already verified? <Link href="/login" className="font-medium text-blue-300 hover:text-blue-200">Sign in</Link>
        </p>
        <p className="mt-3 text-center text-xs text-slate-500">
          Need to use a different email address? Contact the Beacon team so an existing unverified account can be handled safely.
        </p>
      </section>
    </main>
  );
}
