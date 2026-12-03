"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Application = {
  id: string;
  student_id: string;
  faculty: string;
  academic_year: string;
  status: "pending" | "approved" | "rejected" | "withdrawn";
  review_note?: string | null;
  submitted_at: string;
  reviewed_at?: string | null;
};

const statusCopy = {
  pending: { title: "Application under review", description: "The Beacon team has received your application. You will see an update here after it has been reviewed." },
  approved: { title: "Welcome to Colombo Beacon!", description: "Your membership application has been approved." },
  withdrawn: { title: "Application withdrawn", description: "Your previous application was withdrawn. You can submit a new application." },
  rejected: { title: "Application not approved", description: "Your application has been reviewed. Please read the note below if one was provided." },
};

export default function MembershipStatusPage() {
  const [application, setApplication] = useState<Application | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadStatus() {
      if (!supabase) {
        if (active) { setError("The account service is not configured."); setLoading(false); }
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        window.location.href = "/login";
        return;
      }
      const apiBase = process.env.NEXT_PUBLIC_API_URL;
      if (!apiBase) {
        if (active) { setError("The application service is not configured."); setLoading(false); }
        return;
      }
      try {
        const authHeaders = { Authorization: `Bearer ${data.session.access_token}` };
        let response = await fetch(`${apiBase}/membership/applications/me`, {
          headers: authHeaders,
        });

        // If email verification succeeded but the callback's application POST failed,
        // resume submission from the registration details saved in Supabase metadata.
        if (response.status === 404) {
          const metadata = data.session.user.user_metadata ?? {};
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
          if (!payload.name_with_initials || !payload.first_name || !payload.last_name ||
              !payload.phone || !payload.student_id || !payload.faculty || !payload.academic_year) {
            throw new Error("We couldn't find your saved registration details. Please contact the Beacon team.");
          }
          response = await fetch(`${apiBase}/membership/applications/me`, {
            method: "POST",
            headers: { ...authHeaders, "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
        }

        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || "Unable to load your application.");
        if (active) setApplication(result.application ?? result);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load your application.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadStatus();
    return () => { active = false; };
  }, []);

  async function signOut() {
    await supabase?.auth.signOut();
    window.location.href = "/";
  }

  return (
    <main className="min-h-[80vh] bg-[#020817] px-5 py-16 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">Colombo Beacon</p>
            <h1 className="mt-2 text-2xl font-semibold">Membership status</h1>
          </div>
          <button onClick={signOut} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5">Sign out</button>
        </div>
        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-7">
          {loading ? <p className="text-sm text-slate-400">Loading your application...</p> :
            error ? <div><p className="text-sm text-red-200">{error}</p><Link href="/register" className="mt-5 inline-block text-sm text-blue-300">Submit an application</Link></div> :
            application ? <>
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${application.status === "approved" ? "bg-emerald-400/10 text-emerald-300" : application.status === "rejected" ? "bg-red-400/10 text-red-300" : application.status === "withdrawn" ? "bg-slate-400/10 text-slate-300" : "bg-amber-400/10 text-amber-200"}`}>{application.status.toUpperCase()}</span>
              <h2 className="mt-5 text-xl font-semibold">{statusCopy[application.status].title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{statusCopy[application.status].description}</p>
              <dl className="mt-7 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
                <div><dt className="text-xs text-slate-500">Student ID</dt><dd className="mt-1 text-sm">{application.student_id}</dd></div>
                <div><dt className="text-xs text-slate-500">Faculty</dt><dd className="mt-1 text-sm">{application.faculty}</dd></div>
                <div><dt className="text-xs text-slate-500">Academic year</dt><dd className="mt-1 text-sm">{application.academic_year}</dd></div>
                <div><dt className="text-xs text-slate-500">Submitted</dt><dd className="mt-1 text-sm">{new Date(application.submitted_at).toLocaleDateString()}</dd></div>
              </dl>
              {application.review_note && <div className="mt-6 rounded-xl bg-white/5 p-4"><p className="text-xs font-medium text-slate-400">Review note</p><p className="mt-2 text-sm">{application.review_note}</p></div>}
            </> : null}
        </section>
      </div>
    </main>
  );
}
