"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const initialForm = {
  full_name: "",
  email: "",
  password: "",
  confirm_password: "",
  phone: "",
  student_id: "",
  faculty: "",
  academic_year: "",
  motivation: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!supabase) {
      setError("Registration is not configured yet. Please try again later.");
      return;
    }
    if (form.password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (form.password !== form.confirm_password) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);
    const { error: signUpError } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/register/verify`,
        data: {
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          student_id: form.student_id.trim(),
          faculty: form.faculty.trim(),
          academic_year: form.academic_year,
          motivation: form.motivation.trim(),
        },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    router.push("/register/check-email");
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400";
  const labelClass = "mb-2 block text-sm font-medium text-slate-200";

  return (
    <main className="min-h-screen bg-[#020817] px-5 py-16 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Join the Beacon community</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Create your account and submit your membership application in one go.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-blue-950/20 sm:p-9">
          <section>
            <h2 className="mb-5 text-lg font-semibold">Account details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Full name</label>
                <input className={inputClass} required minLength={2} autoComplete="name" value={form.full_name} onChange={(e) => update("full_name", e.target.value)} placeholder="Your full name" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>University email</label>
                <input className={inputClass} required type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" />
              </div>
              <div>
                <label className={labelClass}>Password</label>
                <input className={inputClass} required type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 8 characters" />
              </div>
              <div>
                <label className={labelClass}>Confirm password</label>
                <input className={inputClass} required type="password" minLength={8} autoComplete="new-password" value={form.confirm_password} onChange={(e) => update("confirm_password", e.target.value)} placeholder="Enter it again" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Mobile number <span className="text-slate-500">(optional)</span></label>
                <input className={inputClass} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+94 7X XXX XXXX" />
              </div>
            </div>
          </section>

          <div className="h-px bg-white/10" />

          <section>
            <h2 className="mb-5 text-lg font-semibold">Membership application</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Student ID</label>
                <input className={inputClass} required value={form.student_id} onChange={(e) => update("student_id", e.target.value)} placeholder="Your student ID" />
              </div>
              <div>
                <label className={labelClass}>Faculty</label>
                <input className={inputClass} required value={form.faculty} onChange={(e) => update("faculty", e.target.value)} placeholder="Your faculty" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Academic year</label>
                <select className={inputClass} required value={form.academic_year} onChange={(e) => update("academic_year", e.target.value)}>
                  <option value="" disabled>Select your academic year</option>
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Why do you want to join Colombo Beacon?</label>
                <textarea className={inputClass} required minLength={20} maxLength={3000} rows={5} value={form.motivation} onChange={(e) => update("motivation", e.target.value)} placeholder="Tell us a little about your interests and what you hope to contribute..." />
              </div>
            </div>
          </section>

          {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

          <div>
            <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Creating your account..." : "Create account & submit application"}
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-slate-500">
              You will need to verify your email before your application is submitted. Account creation does not automatically grant club membership.
            </p>
            <p className="mt-5 text-center text-sm text-slate-400">
              Already registered? <Link className="font-medium text-blue-300 hover:text-blue-200" href="/login">Sign in</Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}
