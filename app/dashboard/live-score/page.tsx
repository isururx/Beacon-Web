"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAccessToken } from "@/lib/auth";

type Standing = { id: string; faculty_name: string; short_name: string };
type LiveScore = {
  id: string; sport: string; stage: string; faculty_a_id: string; faculty_b_id: string;
  faculty_a_name: string; faculty_b_name: string; score_a: string; score_b: string;
  venue: string; is_active: boolean; updated_at: string;
};

const stages = ["Qualifiers", "Quarter-finals", "Semi-finals", "Finals"];
const inputClass = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100";
const primaryButton = "rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:opacity-50";

export default function LiveScorePage() {
  const [token, setToken] = useState("");
  const [standings, setStandings] = useState<Standing[]>([]);
  const [active, setActive] = useState<LiveScore | null>(null);
  const [sport, setSport] = useState("");
  const [stage, setStage] = useState("Qualifiers");
  const [facultyA, setFacultyA] = useState("");
  const [facultyB, setFacultyB] = useState("");
  const [venue, setVenue] = useState("");
  const [manualA, setManualA] = useState("0");
  const [manualB, setManualB] = useState("0");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const base = process.env.NEXT_PUBLIC_API_URL;
  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!base) throw new Error("API URL is not configured.");
    const response = await fetch(`${base}/live-score${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "Request failed.");
    return data;
  }, [base, token]);

  const load = useCallback(async () => {
    const [faculties, current] = await Promise.all([
      fetch(`${base}/sports/standings`, { cache: "no-store" }).then(async r => { if (!r.ok) throw new Error("Unable to load faculties."); return r.json(); }),
      request("/active"),
    ]);
    setStandings(faculties);
    setActive(current);
    if (current) { setManualA(String(current.score_a)); setManualB(String(current.score_b)); }
  }, [base, request]);

  useEffect(() => {
    let alive = true;
    getAccessToken().then(value => {
      if (!value) { window.location.href = "/login"; return; }
      if (alive) setToken(value);
    }).catch(() => { if (alive) setError("Unable to authenticate."); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!token) return;
    request("/admin/access").then(() => load()).catch(e => setError(e instanceof Error ? e.message : "Access denied."));
  }, [token, request, load]);

  async function perform(action: () => Promise<void>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to save live score."); }
    finally { setBusy(false); }
  }

  async function activate(event: React.FormEvent) {
    event.preventDefault();
    await perform(async () => {
      const created = await request("/admin/activate", { method: "POST", body: JSON.stringify({ sport: sport.trim(), stage, faculty_a_id: facultyA, faculty_b_id: facultyB, venue: venue.trim() }) });
      setActive(created); setManualA("0"); setManualB("0");
    }, "Live score is now visible on the public Sports page.");
  }

  async function adjust(side: "a" | "b", delta: number) {
    if (!active) return;
    await perform(async () => {
      const updated = await request(`/admin/${active.id}/adjust`, { method: "PATCH", body: JSON.stringify({ side, delta }) });
      setActive(updated); setManualA(String(updated.score_a)); setManualB(String(updated.score_b));
    }, "Score updated and published.");
  }

  async function saveManual() {
    if (!active) return;
    const scoreA = manualA.trim(), scoreB = manualB.trim();
    if (!scoreA || !scoreB || scoreA.length > 40 || scoreB.length > 40) {
      setError("Enter both scores (maximum 40 characters each)."); return;
    }
    await perform(async () => {
      const updated = await request(`/admin/${active.id}/score`, { method: "PUT", body: JSON.stringify({ score_a: scoreA, score_b: scoreB }) });
      setActive(updated);
    }, "Manual score saved and published.");
  }

  async function deactivate() {
    if (!active) return;
    await perform(async () => { await request(`/admin/${active.id}/deactivate`, { method: "POST" }); setActive(null); }, "Match ended and removed from the public Sports page.");
  }

  return <div className="mx-auto max-w-5xl">
    <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Workspace / Match operations</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Live Score Control</h1></div>

    {!active ? <form onSubmit={activate} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-2xl">🏟️</span><div><h2 className="text-xl font-extrabold text-slate-900">Set up live match</h2><p className="text-sm text-slate-500">Choose the match details, then go live.</p></div></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600">SPORT<input required autoFocus value={sport} onChange={e=>setSport(e.target.value)} placeholder="e.g. Football, Cricket, Volleyball" className={inputClass+" mt-2"}/></label>
        <label className="text-xs font-bold text-slate-600">ROUND / STAGE<select value={stage} onChange={e=>setStage(e.target.value)} className={inputClass+" mt-2"}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
        <label className="text-xs font-bold text-slate-600">FACULTY A<select required value={facultyA} onChange={e=>setFacultyA(e.target.value)} className={inputClass+" mt-2"}><option value="">Select first faculty</option>{standings.filter(s=>s.id!==facultyB).map(s=><option key={s.id} value={s.id}>{s.faculty_name}</option>)}</select></label>
        <label className="text-xs font-bold text-slate-600">FACULTY B<select required value={facultyB} onChange={e=>setFacultyB(e.target.value)} className={inputClass+" mt-2"}><option value="">Select opponent</option>{standings.filter(s=>s.id!==facultyA).map(s=><option key={s.id} value={s.id}>{s.faculty_name}</option>)}</select></label>
        <label className="text-xs font-bold text-slate-600 sm:col-span-2">VENUE (OPTIONAL)<input value={venue} onChange={e=>setVenue(e.target.value)} placeholder="e.g. University Grounds" className={inputClass+" mt-2"}/></label>
      </div>
      <button disabled={busy || !sport.trim() || !facultyA || !facultyB} className={primaryButton+" mt-6 w-full sm:w-auto"}>{busy ? "Activating…" : "●  ACTIVATE LIVE SCORE"}</button>
    </form> : <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#071426] text-white shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.035] px-5 py-4"><div><p className="text-[10px] font-black uppercase tracking-[0.24em] text-cyan-300">{active.sport} · {active.stage}</p><p className="mt-1 text-xs text-white/45">{active.venue || "Live from the stadium"}</p></div><span className="inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-red-300"><span className="h-2 w-2 animate-pulse rounded-full bg-red-400"/> LIVE</span></div>
      <div className="grid grid-cols-2 divide-x divide-white/10">
        {[{side:"a" as const,name:active.faculty_a_name,score:active.score_a},{side:"b" as const,name:active.faculty_b_name,score:active.score_b}].map(team=><div key={team.side} className="p-4 text-center sm:p-7"><p className="min-h-10 text-xs font-bold uppercase leading-5 tracking-wide text-white/70 sm:text-sm">{team.name}</p><motion.p key={team.score} initial={{ scale: 0.72, opacity: 0, filter: "blur(8px)" }} animate={{ scale: [1.12, 1], opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }} className="sports-font my-3 text-7xl font-bold leading-none text-white sm:text-8xl">{team.score}</motion.p><div className="grid grid-cols-2 gap-2"><button disabled={busy || !/^\d+$/.test(String(team.score)) || Number(team.score)===0} onClick={()=>void adjust(team.side,-1)} className="min-h-14 rounded-2xl border border-white/15 bg-white/[0.06] text-2xl font-black transition active:scale-95 disabled:opacity-30">−</button><button disabled={busy || !/^\d+$/.test(String(team.score)) || Number(team.score)>=999} onClick={()=>void adjust(team.side,1)} className="min-h-14 rounded-2xl bg-cyan-400 text-3xl font-black text-slate-950 shadow-lg shadow-cyan-400/20 transition active:scale-95 disabled:opacity-30">+</button></div><p className="mt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">Tap to update</p></div>)}
      </div>
      <div className="border-t border-white/10 bg-black/20 p-4 sm:p-5"><div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-widest text-white/60">Manual score entry</p><button onClick={()=>{setManualA(String(active.score_a));setManualB(String(active.score_b));}} className="text-xs font-semibold text-cyan-300">Reset fields</button></div><div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2"><input aria-label={active.faculty_a_name+" score"} type="text" maxLength={40} value={manualA} onChange={e=>setManualA(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-3 py-3 text-center text-2xl font-black text-white outline-none focus:border-cyan-300"/><span className="text-xs font-black text-white/30">VS</span><input aria-label={active.faculty_b_name+" score"} type="text" maxLength={40} value={manualB} onChange={e=>setManualB(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/[0.07] px-3 py-3 text-center text-2xl font-black text-white outline-none focus:border-cyan-300"/></div><button disabled={busy} onClick={()=>void saveManual()} className="mt-3 w-full rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-cyan-100">{busy ? "Saving…" : "Save manual score"}</button></div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-4"><p className="text-[10px] text-white/35">Score changes publish to the Sports page automatically.</p><button disabled={busy} onClick={()=>void deactivate()} className="rounded-xl border border-red-500 bg-red-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-950/25 transition hover:border-red-400 hover:bg-red-500 active:scale-[0.98]">End match</button></div>
      {busy && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#04101f]/85 px-6 text-center backdrop-blur-sm" role="status" aria-live="polite">
        <div className="relative grid h-20 w-20 place-items-center">
          <motion.span className="absolute inset-0 rounded-full border-2 border-cyan-300/15 border-t-cyan-300" animate={{ rotate: 360 }} transition={{ duration: 0.85, repeat: Infinity, ease: "linear" }}/>
          <motion.span className="absolute inset-3 rounded-full border-2 border-blue-400/15 border-b-blue-400" animate={{ rotate: -360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}/>
          <motion.span className="h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_24px_rgba(103,232,249,0.9)]" animate={{ scale: [0.8, 1.35, 0.8], opacity: [0.6, 1, 0.6] }} transition={{ duration: 0.8, repeat: Infinity }}/>
        </div>
        <div><p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">Updating live score</p><p className="mt-2 text-xs text-white/55">Publishing the latest score…</p></div>
      </motion.div>}
    </section>}

    {error && <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</div>}
    {notice && <div role="status" className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">{notice}</div>}
  </div>;
}
