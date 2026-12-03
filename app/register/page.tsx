"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const faculties = [
  "Faculty of Arts",
  "Faculty of Education",
  "Faculty of Graduate Studies",
  "Faculty of Indigenous Medicine",
  "Faculty of Law",
  "Faculty of Management & Finance",
  "Faculty of Medicine",
  "Faculty of Nursing",
  "Faculty of Science",
  "Faculty of Technology",
  "University of Colombo School of Computing (UCSC)",
  "Sri Palee Campus",
];

const academicYears = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const initialForm = {
  name_with_initials: "",
  first_name: "",
  middle_name: "",
  last_name: "",
  email: "",
  mobile: "",
  password: "",
  confirm_password: "",
  student_id: "",
  faculty: "",
  academic_year: "",
  motivation: "",
};

const passwordRules = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "One number", test: (value: string) => /\d/.test(value) },
  { label: "One special character", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function update(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const mobileDigits = form.mobile.replace(/\D/g, "");
  const mobileIsValid = /^\d{9}$/.test(mobileDigits);
  const passwordIsValid = passwordRules.every((rule) => rule.test(form.password));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!supabase) {
      setError("Registration is not configured yet. Please try again later.");
      return;
    }
    if (!mobileIsValid) {
      setError("Enter a valid Sri Lankan mobile number with 9 digits after +94.");
      return;
    }
    if (!passwordIsValid) {
      setError("Please meet all password requirements.");
      return;
    }
    if (form.password !== form.confirm_password) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: form.email.trim().toLowerCase(),
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/register/verify`,
        data: {
          name_with_initials: form.name_with_initials.trim(),
          first_name: form.first_name.trim(),
          middle_name: form.middle_name.trim() || null,
          last_name: form.last_name.trim(),
          mobile: `+94${mobileDigits}`,
          student_id: form.student_id.trim(),
          faculty: form.faculty,
          academic_year: form.academic_year,
          motivation: form.motivation.trim() || null,
        },
      },
    });
    setLoading(false);

    // Supabase may return an empty identities array for an existing unconfirmed email.
    // Do not show a false success: offer a resend or an email change instead.
    if (!signUpError && signUpData.user && (signUpData.user.identities?.length ?? 0) === 0) {
      router.push(`/register/recovery?email=${encodeURIComponent(form.email.trim().toLowerCase())}`);
      return;
    }

    if (signUpError) {
      const message = /already registered|already exists|user already/i.test(signUpError.message)
        ? "An account with this email already exists. Please log in instead."
        : signUpError.message;
      setError(message);
      return;
    }
    router.push("/register/check-email");
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400";
  const labelClass = "mb-2 block text-sm font-medium text-slate-200";

  return (
    <main className="min-h-screen bg-[#020817] px-5 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Join the Beacon community</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Create your account and submit your membership application together.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-blue-950/20 sm:p-9">
          <section>
            <h2 className="mb-5 text-lg font-semibold">Personal and account details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="name_with_initials">Name with initials *</label>
                <input id="name_with_initials" className={inputClass} required value={form.name_with_initials} onChange={(e) => update("name_with_initials", e.target.value)} placeholder="A. B. Perera" />
                <p className="mt-1 text-xs text-slate-500">Example: A. B. Perera</p>
              </div>
              <div>
                <label className={labelClass} htmlFor="first_name">First name *</label>
                <input id="first_name" className={inputClass} required autoComplete="given-name" value={form.first_name} onChange={(e) => update("first_name", e.target.value)} placeholder="Amal" />
                <p className="mt-1 text-xs text-slate-500">Example: Amal</p>
              </div>
              <div>
                <label className={labelClass} htmlFor="middle_name">Middle name</label>
                <input id="middle_name" className={inputClass} autoComplete="additional-name" value={form.middle_name} onChange={(e) => update("middle_name", e.target.value)} placeholder="Bandara" />
                <p className="mt-1 text-xs text-slate-500">Example: Bandara (optional)</p>
              </div>
              <div>
                <label className={labelClass} htmlFor="last_name">Last name *</label>
                <input id="last_name" className={inputClass} required autoComplete="family-name" value={form.last_name} onChange={(e) => update("last_name", e.target.value)} placeholder="Perera" />
                <p className="mt-1 text-xs text-slate-500">Example: Perera</p>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="email">Email address *</label>
                <input id="email" className={inputClass} required type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="mobile">Mobile number *</label>
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-xl border border-r-0 border-white/10 bg-slate-900 px-4 text-sm text-slate-300">+94</span>
                  <input id="mobile" className={`${inputClass} rounded-l-none`} required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={9} value={mobileDigits} onChange={(e) => update("mobile", e.target.value.replace(/\D/g, "").slice(0, 9))} placeholder="771234567" />
                </div>
                <p className="mt-1 text-xs text-slate-500">Sri Lankan mobile number only. Enter 9 digits after +94.</p>
              </div>
              <div>
                <label className={labelClass} htmlFor="password">Password *</label>
                <div className="relative">
                  <input id="password" className={`${inputClass} pr-16`} required type={showPassword ? "text" : "password"} autoComplete="new-password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Create a strong password" />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-300">{showPassword ? "Hide" : "Show"}</button>
                </div>
                <ul className="mt-3 space-y-1">
                  {passwordRules.map((rule) => (
                    <li key={rule.label} className={`text-xs ${rule.test(form.password) ? "text-emerald-300" : "text-slate-500"}`}>
                      {rule.test(form.password) ? "✓" : "○"} {rule.label}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <label className={labelClass} htmlFor="confirm_password">Confirm password *</label>
                <div className="relative">
                  <input id="confirm_password" className={`${inputClass} pr-16`} required type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={form.confirm_password} onChange={(e) => update("confirm_password", e.target.value)} placeholder="Enter password again" />
                  <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-300">{showConfirmPassword ? "Hide" : "Show"}</button>
                </div>
                {form.confirm_password && <p className={`mt-2 text-xs ${form.password === form.confirm_password ? "text-emerald-300" : "text-red-300"}`}>{form.password === form.confirm_password ? "Passwords match" : "Passwords do not match"}</p>}
              </div>
            </div>
          </section>

          <div className="h-px bg-white/10" />

          <section>
            <h2 className="mb-5 text-lg font-semibold">Membership application</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="student_id">Student ID *</label>
                <input id="student_id" className={inputClass} required value={form.student_id} onChange={(e) => update("student_id", e.target.value)} placeholder="Your university registration number" />
              </div>
              <div>
                <label className={labelClass} htmlFor="faculty">Faculty / Institution *</label>
                <select id="faculty" className={inputClass} required value={form.faculty} onChange={(e) => update("faculty", e.target.value)}>
                  <option value="" disabled>Select your faculty or institution</option>
                  {faculties.map((faculty) => <option key={faculty} value={faculty}>{faculty}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="academic_year">Academic year *</label>
                <select id="academic_year" className={inputClass} required value={form.academic_year} onChange={(e) => update("academic_year", e.target.value)}>
                  <option value="" disabled>Select your academic year</option>
                  {academicYears.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="motivation">Why do you want to join Colombo Beacon?</label>
                <textarea id="motivation" className={inputClass} maxLength={3000} rows={5} value={form.motivation} onChange={(e) => update("motivation", e.target.value)} placeholder="Tell us about your interests and what you hope to contribute (optional)." />
                <p className="mt-1 text-xs text-slate-500">Optional · Maximum 3,000 characters</p>
              </div>
            </div>
          </section>

          {error && <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
            <p>{error}</p>
            {/account with this email already exists/i.test(error) && <Link className="mt-2 inline-block font-semibold text-blue-300 underline" href="/login">Go to sign in</Link>}
          </div>}

          <div>
            <button disabled={loading} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Creating your account..." : "Create Account & Apply"}
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-slate-500">
              Verify your email to complete submission. Email verification does not automatically grant club membership.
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
