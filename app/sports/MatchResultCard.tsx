"use client";

import { motion } from "framer-motion";
import type { PublicSportsMatch } from "@/app/data/sports";

export default function MatchResultCard({ match, index }: { match: PublicSportsMatch; index: number }) {
  const results = match.faculty_points ?? [];
  return <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: index * 0.08 }} className="group relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
    <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[0.25em] text-blue-300">{match.sport}</p><p className="mt-1 text-[9px] uppercase tracking-widest text-white/30">Completed event · Faculty points</p></div><span className="rounded-full bg-blue-400/10 px-3 py-1 text-[9px] uppercase tracking-widest text-blue-200">Final</span></div>
    {results.length ? <div className="max-h-64 space-y-2 overflow-y-auto pr-1">{results.map((result) => <div key={result.faculty_id} className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-2 text-xs"><span className="min-w-0 truncate text-white/75">{result.faculty_name}</span><span className="shrink-0 tabular-nums"><span className="text-blue-200">{result.men_points} M</span><span className="mx-2 text-white/20">/</span><span className="text-pink-200">{result.women_points} W</span></span></div>)}</div> : <p className="text-xs text-white/40">Faculty points recorded.</p>}
    <div className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] text-white/35">{new Date(match.match_date).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" })} · {match.venue}</div>
  </motion.article>;
}