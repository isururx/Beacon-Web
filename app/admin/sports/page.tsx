"use client";

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "@/lib/auth";

type Standing = { id: string; faculty_key: string; faculty_name: string; short_name: string; logo: string; men_points: number; women_points: number };
type MatchPoints = { faculty_id: string; faculty_name?: string; men_points: number; women_points: number };
type Match = { id: string; sport: string; category: string | null; faculty_a: string | null; faculty_b: string | null; score_a: string | null; score_b: string | null; faculty_points: MatchPoints[] | null; match_date: string; venue: string; status: string; notes: string | null };

const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500";
const buttonClass = "rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50";

export default function SportsManagementPage() {
  const [token, setToken] = useState("");
  const [standings, setStandings] = useState<Standing[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [section, setSection] = useState<"standings" | "matches">("standings");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ sport: "", date: "", time: "", venue: "" });
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [eventPoints, setEventPoints] = useState<Record<string, { men: string; women: string }>>({});

  const base = process.env.NEXT_PUBLIC_API_URL;
  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!base) throw new Error("API URL is not configured.");
    const response = await fetch(`${base}/sports${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "Request failed.");
    return data;
  }, [base, token]);

  const load = useCallback(async () => {
    const [s, m] = await Promise.all([request("/standings"), request("/matches")]);
    setStandings(s); setMatches(m);
  }, [request]);

  useEffect(() => {
    let active = true;
    getAccessToken().then((value) => {
      if (!value) { window.location.href = "/login"; return; }
      if (active) setToken(value);
    }).catch(() => { if (active) setError("Unable to authenticate."); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!token) return;
    request("/admin/access").then(() => load()).catch((e) => setError(e instanceof Error ? e.message : "Access denied."));
  }, [token, request, load]);

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to save changes."); }
    finally { setBusy(false); }
  }

  function updateStanding(id: string, key: "men_points" | "women_points", value: number) {
    setStandings((current) => current.map((item) => item.id === id ? { ...item, [key]: value } : item));
  }

  async function saveStanding(row: Standing) {
    await request(`/admin/standings/${row.id}`, { method: "PUT", body: JSON.stringify({ men_points: row.men_points, women_points: row.women_points }) });
  }

  async function createMatch(event: React.FormEvent) {
    event.preventDefault();
    await run(async () => {
      if (editingMatch) await request("/admin/matches/" + editingMatch.id, { method: "PUT", body: JSON.stringify({ sport: form.sport, venue: form.venue, match_date: new Date(`${form.date}T${form.time}`).toISOString(), ...(editingMatch.status === "completed" ? { faculty_points: editingMatch.faculty_points ?? [] } : {}) }) });
      else await request("/admin/matches", { method: "POST", body: JSON.stringify({ sport: form.sport, venue: form.venue, match_date: new Date(`${form.date}T${form.time}`).toISOString() }) });
      await load();
    }, editingMatch ? "Sports event updated." : "Sports event scheduled.");
    setForm({ sport: "", date: "", time: "", venue: "" });
    setEditingMatch(null);
  }

  function openCompletion(match: Match) {
    setActiveMatch(match);
    setEventPoints(Object.fromEntries(standings.map((s) => { const p = match.faculty_points?.find((x) => x.faculty_id === s.id); return [s.id, { men: String(p?.men_points ?? 0), women: String(p?.women_points ?? 0) }]; })));
  }

  async function completeMatch() {
    if (!activeMatch) return;
    const faculty_points = standings.map((s) => ({
      faculty_id: s.id,
      men_points: Number(eventPoints[s.id]?.men || 0),
      women_points: Number(eventPoints[s.id]?.women || 0),
    }));
    await run(async () => {
      await request(`/admin/matches/${activeMatch.id}/complete`, { method: "POST", body: JSON.stringify({ faculty_points }) });
      await load();
      setActiveMatch(null);
    }, "Event completed. Faculty points have been added to existing standings.");
  }



  if (error && !token) return <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;

  return <div className="mx-auto max-w-6xl">
    <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Workspace / Sports</p><h1 className="mt-2 text-3xl font-extrabold text-slate-900">Sports content management</h1><p className="mt-2 text-sm text-slate-500">Manage faculty championship points and sports events. Live scoring has its own stadium-ready workspace.</p></div>
    <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-slate-200 pb-3"><div className="flex shrink-0 flex-wrap gap-2"><button onClick={() => setSection("standings")} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${section === "standings" ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:bg-slate-100"}`}>Standings</button><button onClick={() => setSection("matches")} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${section === "matches" ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:bg-slate-100"}`}>Sports events</button></div>{notice && <div role="status" aria-live="polite" className="min-w-0 flex-1 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 shadow-sm">{notice}</div>}</div>
    {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

    {busy && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/25 p-4 backdrop-blur-[2px]" role="status" aria-live="polite" aria-label="Saving changes"><div className="flex min-w-[220px] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xl"><span className="h-6 w-6 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600" /><div><p className="text-sm font-bold text-slate-900">Updating Beacon</p><p className="text-xs text-slate-500">Syncing changes with the database…</p></div></div></div>}

    {section === "standings" && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4"><h2 className="text-lg font-bold">Faculty championship points</h2><p className="text-sm text-slate-500">Event points are added to these running totals automatically.</p></div><div className="space-y-3">{standings.map((row) => <div key={row.id} className="grid gap-3 rounded-xl border border-slate-100 p-3 sm:grid-cols-[minmax(0,1fr)_110px_110px_auto] sm:items-center"><div className="flex items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">{row.logo ? <img src={row.logo} alt="" className="h-full w-full rounded-full object-cover"/> : row.short_name.slice(0, 2)}</div><div><p className="text-sm font-semibold">{row.faculty_name}</p><p className="text-xs text-slate-400">{row.short_name}</p></div></div><label className="text-xs text-slate-500">Men&apos;s total<input type="number" min="0" value={row.men_points} onChange={(e) => updateStanding(row.id, "men_points", Number(e.target.value))} className={inputClass}/></label><label className="text-xs text-slate-500">Women&apos;s total<input type="number" min="0" value={row.women_points} onChange={(e) => updateStanding(row.id, "women_points", Number(e.target.value))} className={inputClass}/></label><button disabled={busy} onClick={() => void run(() => saveStanding(row), "Faculty totals saved.")} className={buttonClass}>Save</button></div>)}</div></section>}

    {section === "matches" && <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"><form onSubmit={createMatch} className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-1 text-lg font-bold">Schedule a sports event</h2><p className="mb-4 text-sm text-slate-500">All participating faculties are included automatically.</p><div className="space-y-3"><input required placeholder="Sport (e.g. Athletics)" value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} className={inputClass}/><input required type="text" placeholder="Venue" value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})} className={inputClass}/><label className="block text-xs text-slate-500">Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className={inputClass}/></label><label className="block text-xs text-slate-500">Time<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} className={inputClass}/></label><button disabled={busy} className={buttonClass}>Create event</button></div></form>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-bold">Sports events</h2><div className="space-y-3">{matches.map(match=><div key={match.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-semibold">{match.sport}</p><p className="mt-1 text-xs text-slate-500">{new Date(match.match_date).toLocaleString()} · {match.venue}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${match.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>{match.status}</span></div><div className="mt-3 flex flex-wrap gap-2"><button disabled={busy} onClick={() => { const d = new Date(match.match_date); setEditingMatch(match); setForm({ sport: match.sport, date: d.toLocaleDateString("en-CA"), time: d.toTimeString().slice(0,5), venue: match.venue }); }} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Edit details</button>{match.status !== "completed" ? <button disabled={busy} onClick={()=>openCompletion(match)} className={buttonClass}>Mark as completed</button> : <button disabled={busy} onClick={()=>openCompletion(match)} className="rounded-xl border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700">Edit results</button>}<button disabled={busy} onClick={() => { if (window.confirm(match.status === "completed" ? "Delete this completed event? Its points will be deducted from faculty totals." : "Delete this upcoming event?")) void run(async () => { await request("/admin/matches/" + match.id, { method: "DELETE" }); await load(); }, "Sports event deleted."); }} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">Delete</button></div>{match.status === "completed" && <p className="mt-2 text-xs text-emerald-700">Faculty points recorded and added to standings.</p>}</div>)}{matches.length===0&&<p className="text-sm text-slate-500">No sports events have been scheduled yet.</p>}</div></section></div>}



    {activeMatch && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm"><div role="dialog" aria-modal="true" aria-labelledby="complete-event-title" className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-200 p-5"><div><h2 id="complete-event-title" className="text-lg font-bold text-slate-900">Complete {activeMatch.sport}</h2><p className="text-xs text-slate-500">Enter the points earned in this event. They will be added to existing totals.</p></div><button onClick={()=>setActiveMatch(null)} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100">Close</button></div><div className="max-h-[calc(90vh-150px)] overflow-y-auto p-5"><div className="grid grid-cols-[minmax(0,1fr)_90px_90px] gap-3 border-b pb-2 text-xs font-semibold text-slate-500"><span>Faculty / participant</span><span>Men points</span><span>Women points</span></div><div className="space-y-2">{standings.map(s=><div key={s.id} className="grid grid-cols-[minmax(0,1fr)_90px_90px] items-center gap-3 border-b border-slate-100 py-2"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{s.faculty_name}</p><p className="text-xs text-slate-400">Current: {s.men_points} men · {s.women_points} women</p></div><input aria-label={s.faculty_name + " men's event points"} type="number" min="0" value={eventPoints[s.id]?.men ?? "0"} onChange={e=>setEventPoints(v=>({...v,[s.id]:{...v[s.id],men:e.target.value}}))} className={inputClass}/><input aria-label={s.faculty_name + " women's event points"} type="number" min="0" value={eventPoints[s.id]?.women ?? "0"} onChange={e=>setEventPoints(v=>({...v,[s.id]:{...v[s.id],women:e.target.value}}))} className={inputClass}/></div>)}</div></div><div className="flex justify-end gap-2 border-t border-slate-200 p-4"><button onClick={()=>setActiveMatch(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Cancel</button><button disabled={busy} onClick={()=>void completeMatch()} className={buttonClass}>Save results & complete</button></div></div></div>}
  </div>;
}
