 "use client";

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "@/lib/auth";

type Standing = { id: string; faculty_key: string; faculty_name: string; short_name: string; logo: string; men_points: number; women_points: number };
type Match = { id: string; sport: string; category: "men" | "women"; faculty_a: string; faculty_b: string; score_a: string | null; score_b: string | null; match_date: string; venue: string; status: string; notes: string | null };
type LiveUpdate = { id: string; sport: string; title: string; description: string; venue: string; score_home: string | null; score_away: string | null; status: "live" | "update"; published_at: string };

const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500";
const buttonClass = "rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50";

export default function SportsManagementPage() {
  const [token, setToken] = useState("");
  const [standings, setStandings] = useState<Standing[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [updates, setUpdates] = useState<LiveUpdate[]>([]);
  const [section, setSection] = useState<"standings" | "matches" | "live">("standings");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ sport: "", category: "men", faculty_a: "", faculty_b: "", match_date: "", venue: "", notes: "" });
  const [scores, setScores] = useState<Record<string, { a: string; b: string }>>({});
  const [live, setLive] = useState({ sport: "", title: "", description: "", venue: "", score_home: "", score_away: "", status: "live" });

  const base = process.env.NEXT_PUBLIC_API_URL;
  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!base) throw new Error("API URL is not configured.");
    const response = await fetch(`${base}/sports${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "Request failed.");
    return data;
  }, [base, token]);

  const load = useCallback(async () => {
    const [s, m, l] = await Promise.all([request("/standings"), request("/matches"), request("/live-updates")]);
    setStandings(s); setMatches(m); setUpdates(l);
  }, [request]);

  useEffect(() => {
    let active = true;
    getAccessToken().then(async (value) => {
      if (!value) { window.location.href = "/login"; return; }
      if (!active) return;
      setToken(value);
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
    await run(async () => { await request("/admin/matches", { method: "POST", body: JSON.stringify({ ...form, match_date: new Date(form.match_date).toISOString() }) }); await load(); }, "Match scheduled.");
    setForm({ sport: "", category: "men", faculty_a: "", faculty_b: "", match_date: "", venue: "", notes: "" });
  }

  async function completeMatch(match: Match) {
    const score = scores[match.id];
    if (!score?.a || !score?.b) { setError("Enter both final scores first."); return; }
    await run(async () => { await request(`/admin/matches/${match.id}/complete`, { method: "POST", body: JSON.stringify({ score_a: score.a, score_b: score.b }) }); await load(); }, "Match marked as completed.");
  }

  async function publishLive(event: React.FormEvent) {
    event.preventDefault();
    await run(async () => { await request("/admin/live-updates", { method: "POST", body: JSON.stringify({ ...live, score_home: live.score_home || null, score_away: live.score_away || null }) }); await load(); }, "Live update published.");
    setLive({ sport: "", title: "", description: "", venue: "", score_home: "", score_away: "", status: "live" });
  }

  if (error && !token) return <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;

  return <div className="mx-auto max-w-6xl">
    <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Workspace / Sports</p><h1 className="mt-2 text-3xl font-extrabold text-slate-900">Sports content management</h1><p className="mt-2 text-sm text-slate-500">Manage faculty points, match fixtures, final results and live updates shown on the public Sports page.</p></div>
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">{(["standings", "matches", "live"] as const).map((key) => <button key={key} onClick={() => setSection(key)} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${section === key ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:bg-slate-100"}`}>{key === "live" ? "Live scores & updates" : key}</button>)}</div>
    {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    {notice && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

    {section === "standings" && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4"><h2 className="text-lg font-bold">Faculty championship points</h2><p className="text-sm text-slate-500">Men's and women's points are maintained separately. Public rankings reorder automatically by points.</p></div><div className="space-y-3">{standings.map((row) => <div key={row.id} className="grid gap-3 rounded-xl border border-slate-100 p-3 sm:grid-cols-[minmax(0,1fr)_110px_110px_auto] sm:items-center"><div className="flex items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">{row.logo ? <img src={row.logo} alt="" className="h-full w-full rounded-full object-cover"/> : row.short_name.slice(0, 2)}</div><div><p className="text-sm font-semibold">{row.faculty_name}</p><p className="text-xs text-slate-400">{row.short_name}</p></div></div><label className="text-xs text-slate-500">Men's points<input type="number" min="0" value={row.men_points} onChange={(e) => updateStanding(row.id, "men_points", Number(e.target.value))} className={inputClass}/></label><label className="text-xs text-slate-500">Women's points<input type="number" min="0" value={row.women_points} onChange={(e) => updateStanding(row.id, "women_points", Number(e.target.value))} className={inputClass}/></label><button disabled={busy} onClick={() => void run(() => saveStanding(row), "Faculty points saved.")} className={buttonClass}>Save</button></div>)}</div></section>}

    {section === "matches" && <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><form onSubmit={createMatch} className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-1 text-lg font-bold">Schedule a match</h2><p className="mb-4 text-sm text-slate-500">New fixtures appear under Upcoming Matches.</p><div className="space-y-3"><input required placeholder="Sport (e.g. Cricket)" value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})} className={inputClass}/><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className={inputClass}><option value="men">Men</option><option value="women">Women</option></select><select required value={form.faculty_a} onChange={e=>setForm({...form,faculty_a:e.target.value})} className={inputClass}><option value="">Select first faculty</option>{standings.map(s=><option key={s.id} value={s.faculty_name}>{s.faculty_name}</option>)}</select><select required value={form.faculty_b} onChange={e=>setForm({...form,faculty_b:e.target.value})} className={inputClass}><option value="">Select second faculty</option>{standings.map(s=><option key={s.id} value={s.faculty_name}>{s.faculty_name}</option>)}</select><input required type="datetime-local" value={form.match_date} onChange={e=>setForm({...form,match_date:e.target.value})} className={inputClass}/><input required placeholder="Venue" value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})} className={inputClass}/><textarea placeholder="Notes (optional)" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} className={inputClass}/><button disabled={busy} className={buttonClass}>Create fixture</button></div></form>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-bold">Match list</h2><div className="space-y-3">{matches.map(match=><div key={match.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-semibold">{match.sport} · {match.category}</p><p className="mt-1 text-xs text-slate-500">{match.faculty_a} vs {match.faculty_b}</p><p className="mt-1 text-xs text-slate-400">{new Date(match.match_date).toLocaleString()} · {match.venue}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">{match.status}</span></div>{match.status !== "completed" && <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-2"><input aria-label={`${match.faculty_a} score`} placeholder="Score A" value={scores[match.id]?.a || ""} onChange={e=>setScores({...scores,[match.id]:{a:e.target.value,b:scores[match.id]?.b||""}})} className={inputClass}/><input aria-label={`${match.faculty_b} score`} placeholder="Score B" value={scores[match.id]?.b || ""} onChange={e=>setScores({...scores,[match.id]:{a:scores[match.id]?.a||"",b:e.target.value}})} className={inputClass}/><button disabled={busy} onClick={()=>void completeMatch(match)} className={buttonClass}>Complete</button></div>}{match.status === "completed" && <p className="mt-3 text-sm font-semibold text-emerald-700">Final: {match.score_a} – {match.score_b}</p>}</div>)}{matches.length===0&&<p className="text-sm text-slate-500">No matches have been added yet.</p>}</div></section></div>}

    {section === "live" && <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><form onSubmit={publishLive} className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-1 text-lg font-bold">Publish live update</h2><p className="mb-4 text-sm text-slate-500">Publish the current score or a match update.</p><div className="space-y-3"><input required placeholder="Sport" value={live.sport} onChange={e=>setLive({...live,sport:e.target.value})} className={inputClass}/><input required placeholder="Update title (e.g. Arts vs Science)" value={live.title} onChange={e=>setLive({...live,title:e.target.value})} className={inputClass}/><textarea placeholder="Description" value={live.description} onChange={e=>setLive({...live,description:e.target.value})} className={inputClass}/><input required placeholder="Venue" value={live.venue} onChange={e=>setLive({...live,venue:e.target.value})} className={inputClass}/><div className="grid grid-cols-2 gap-2"><input placeholder="Home score" value={live.score_home} onChange={e=>setLive({...live,score_home:e.target.value})} className={inputClass}/><input placeholder="Away score" value={live.score_away} onChange={e=>setLive({...live,score_away:e.target.value})} className={inputClass}/></div><select value={live.status} onChange={e=>setLive({...live,status:e.target.value})} className={inputClass}><option value="live">Live</option><option value="update">Update</option></select><button disabled={busy} className={buttonClass}>Publish update</button></div></form><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-bold">Published updates</h2><div className="space-y-3">{updates.map(u=><div key={u.id} className="rounded-xl border border-slate-100 p-4"><p className="text-sm font-semibold">{u.title}</p><p className="mt-1 text-xs text-slate-500">{u.sport} · {u.venue}</p><p className="mt-2 text-sm text-slate-600">{u.description}</p>{u.score_home && <p className="mt-2 font-bold">{u.score_home} – {u.score_away}</p>}</div>)}{updates.length===0&&<p className="text-sm text-slate-500">No live updates yet.</p>}</div></section></div>}
  </div>;
}
