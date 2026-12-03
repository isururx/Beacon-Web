"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAccessToken } from "@/lib/auth";

type Profile = { full_name: string; role: string | null; is_admin: boolean; account_type: "admin" | "member" };
type Application = { id: string; name_with_initials: string; email: string; faculty: string; submitted_at: string };

function StatCard({ label, value, note, tone }: { label: string; value: string; note: string; tone: string }) {
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
    <p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p><p className={`mt-2 text-[11px] font-semibold ${tone}`}>{note}</p>
  </div>;
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pending, setPending] = useState<Application[]>([]);
  const [reviewAccess, setReviewAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const accessToken = await getAccessToken();
        if (!accessToken) return;
        const base = process.env.NEXT_PUBLIC_API_URL!;
        const headers = { Authorization: `Bearer ${accessToken}` };
        const me = await fetch(`${base}/auth/me`, { headers });
        if (!me.ok) throw new Error("Unable to load profile");
        const user = await me.json() as Profile;
        if (!alive) return;
        setProfile(user);
        if (user.is_admin || user.role) {
          const queue = await fetch(`${base}/admin/membership-applications?status_filter=pending`, { headers });
          if (queue.ok) {
            const rows = await queue.json() as Application[];
            if (alive) { setPending(rows); setReviewAccess(true); }
          }
        }
      } catch { /* The shell handles authentication and access failures. */ }
      finally { if (alive) setLoading(false); }
    }
    void load();
    return () => { alive = false; };
  }, []);

  const name = profile?.full_name?.trim().split(/\s+/)[0] || "there";
  const isAdmin = profile?.account_type === "admin" || profile?.is_admin === true;
  const isStaff = Boolean(isAdmin || reviewAccess);
  return <div className="space-y-8">
    <section className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3986a6]">Your workspace</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Good to see you, {name}.</h1><p className="mt-2 text-sm text-slate-500">Here’s what’s happening across Colombo Beacon today.</p></div>
      <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-500">{profile?.role || (profile?.is_admin ? "System administrator" : "Membership applicant")}</span>
    </section>

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Account status" value={loading ? "…" : (profile?.is_admin || profile?.role) ? "Active" : "Pending"} note={profile?.is_admin || profile?.role ? "Your Beacon access is active" : "Membership review in progress"} tone="text-emerald-600" />
      <StatCard label="Pending reviews" value={reviewAccess ? String(pending.length) : "—"} note={reviewAccess ? "Applications awaiting action" : "No review assignment"} tone="text-amber-600" />
      <StatCard label="Your role" value={profile?.is_admin ? "Admin" : profile?.role ? "Member" : "Applicant"} note="Based on your account permissions" tone="text-sky-700" />
      <StatCard label="Workspace" value="Ready" note="Your authorized tools in one place" tone="text-emerald-600" />
    </section>

    <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between gap-3"><div><h2 className="text-base font-extrabold text-slate-900">Quick access</h2><p className="mt-1 text-xs text-slate-500">Jump back into your work</p></div><span className="text-xs text-slate-400">Workspace tools</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {isStaff && <Link href="/admin" className="group rounded-xl border border-slate-200 p-4 transition hover:border-sky-300 hover:bg-sky-50/50"><span className="text-lg text-sky-700">▤</span><p className="mt-3 text-sm font-bold text-slate-800">Membership applications</p><p className="mt-1 text-xs text-slate-500">Review and process applications</p></Link>}
          {profile?.is_admin && <Link href="/admin/functions" className="group rounded-xl border border-slate-200 p-4 transition hover:border-sky-300 hover:bg-sky-50/50"><span className="text-lg text-sky-700">⚙</span><p className="mt-3 text-sm font-bold text-slate-800">Function assignments</p><p className="mt-1 text-xs text-slate-500">Manage operational responsibilities</p></Link>}
          {!loading && profile && !isAdmin && !profile.role && <Link href="/membership/status" className="group rounded-xl border border-slate-200 p-4 transition hover:border-sky-300 hover:bg-sky-50/50"><span className="text-lg text-sky-700">◉</span><p className="mt-3 text-sm font-bold text-slate-800">My membership</p><p className="mt-1 text-xs text-slate-500">Track your application status</p></Link>}
          <Link href="/" className="group rounded-xl border border-slate-200 p-4 transition hover:border-sky-300 hover:bg-sky-50/50"><span className="text-lg text-sky-700">↗</span><p className="mt-3 text-sm font-bold text-slate-800">Public website</p><p className="mt-1 text-xs text-slate-500">Visit the Colombo Beacon site</p></Link>
        </div>
      </div>
      <div className="rounded-2xl bg-[#14263b] p-6 text-white shadow-[0_12px_28px_rgba(15,23,42,0.12)]">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">Beacon operations</p><h2 className="mt-4 text-xl font-extrabold leading-snug">One workspace.<br/>Clear responsibilities.</h2><p className="mt-3 text-xs leading-6 text-slate-300">Your sidebar is tailored to your role and assigned functions. Only authorized tools are shown.</p><div className="mt-7 h-px bg-white/10"/><p className="mt-4 text-[11px] font-semibold text-slate-300">Colombo Beacon · University of Colombo</p>
      </div>
    </section>

    {reviewAccess && <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between gap-3"><div><h2 className="text-base font-extrabold text-slate-900">Membership review queue</h2><p className="mt-1 text-xs text-slate-500">Latest applications waiting for review</p></div><Link href="/admin" className="text-xs font-bold text-sky-700 hover:text-sky-900">Open queue →</Link></div>
      {pending.length === 0 ? <p className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">There are no pending applications.</p> : <div className="mt-4 divide-y divide-slate-100">{pending.slice(0,4).map((app) => <div key={app.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold text-slate-800">{app.name_with_initials}</p><p className="mt-1 text-xs text-slate-500">{app.email} · {app.faculty}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-700">Pending</span></div>)}</div>}
    </section>}
  </div>;
}
