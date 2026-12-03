"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AuditLog = {
  id: string; actor_name: string; actor_email: string; action: string;
  target_type: string; target_id: string | null; details: Record<string, unknown>;
  created_at: string;
};

export default function AdminAuditLogsPage() {
  const [rows, setRows] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await supabase!.auth.getSession();
        if (!data.session) throw new Error("Your session has expired. Please sign in again.");
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/audit-logs?limit=100`, {
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          cache: "no-store",
        });
        if (!response.ok) throw new Error(response.status === 403 ? "Administrator access is required." : "Could not load audit logs.");
        const result = await response.json() as AuditLog[];
        if (active) setRows(result);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load audit logs.");
      } finally { if (active) setLoading(false); }
    }
    if (supabase) void load();
    return () => { active = false; };
  }, []);

  return <section className="space-y-6">
    <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">Security & accountability</p><h1 className="mt-2 text-2xl font-extrabold text-slate-900">Admin activity</h1><p className="mt-2 text-sm text-slate-500">A chronological record of privileged and operational actions.</p></div>
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><p className="text-sm font-bold text-slate-800">Audit trail</p><p className="mt-1 text-xs text-slate-500">Latest 100 recorded actions</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">{rows.length} records</span></div>
      {loading ? <p className="p-6 text-sm text-slate-500">Loading activity…</p> : error ? <p className="p-6 text-sm font-medium text-rose-600">{error}</p> : rows.length === 0 ? <p className="p-6 text-sm text-slate-500">No administrative activity has been recorded yet.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3 font-bold">Action</th><th className="px-5 py-3 font-bold">Performed by</th><th className="px-5 py-3 font-bold">Target</th><th className="px-5 py-3 font-bold">Date & time</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map(row => <tr key={row.id} className="align-top"><td className="px-5 py-4"><p className="font-bold text-slate-800">{row.action.replaceAll(".", " ")}</p><p className="mt-1 text-[11px] text-slate-500">{row.details && Object.keys(row.details).length ? JSON.stringify(row.details) : "—"}</p></td><td className="px-5 py-4"><p className="font-semibold text-slate-700">{row.actor_name}</p><p className="mt-1 text-xs text-slate-500">{row.actor_email}</p></td><td className="px-5 py-4 text-xs text-slate-600">{row.target_type}<span className="mt-1 block break-all text-slate-400">{row.target_id || "—"}</span></td><td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{new Date(row.created_at).toLocaleString()}</td></tr>)}</tbody></table></div>}
    </div>
  </section>;
}
