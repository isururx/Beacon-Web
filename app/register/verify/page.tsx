"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type ViewState = "loading" | "success" | "error";

export default function VerifyRegistrationPage() {
  const [state, setState] = useState<ViewState>("loading");
  const [message, setMessage] = useState("Verifying your account and submitting your application...");

  useEffect(() => {
    let active = true;

    async function finishRegistration() {
      if (!supabase) {
        setState("error");
        setMessage("Registration is not configured. Please contact the Beacon team.");
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session) {
        if (active) {
          setState("error");
          setMessage("We could not verify your session. Please sign in to resume your application.");
        }
        return;
      }

      const metadata = data.session.user.user_metadata ?? {};
      const apiBase = process.env.NEXT_PUBLIC_API_URL;
      if (!apiBase) {
        if (active) {
          setState("error");
          setMessage("The application service is not configured. Please contact the Beacon team.");
        }
        return;
      }

      const payload = {
        name_with_initials: metadata.name_with_initials,
        first_name: metadata.first_name,
        middle_name: metadata.middle_name ?? null,
        last_name: metadata.last_name,
        phone: metadata.mobile,
        student_id: metadata.student_id,
        faculty: metadata.faculty,
        academic_year: metadata.academic_year,
        motivation: metadata.motivation ?? null,
      };

      try {
        const response = await fetch(`${apiBase}/membership/applications/me`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.session.access_token}`,
          },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.detail || "We could not submit your membership application.");
        }
        if (active) {
          setState("success");
          setMessage("Your email is verified and your membership application has been submitted. The Beacon team will review it.");
        }
      } catch (err) {
        if (active) {
          setState("error");
          setMessage(err instanceof Error ? err.message : "Something went wrong while submitting your application. Sign in to try again.");
        }
      }
    }

    void finishRegistration();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#020817] px-5 py-16 text-white">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
        <h1 className="text-2xl font-semibold">
          {state === "loading" ? "Finishing registration" : state === "success" ? "Application submitted" : "Registration needs attention"}
        </h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">{message}</p>
        {state === "success" ? (
          <Link href="/membership/status" className="mt-8 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">View application status</Link>
        ) : state === "error" ? (
          <Link href="/login" className="mt-8 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">Sign in / Resume application</Link>
        ) : null}
      </div>
    </main>
  );
}
