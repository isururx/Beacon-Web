"use client";

import { motion } from "framer-motion";
import type { PublicSportsMatch } from "@/app/data/sports";

export default function MatchResultCard({ match, index }: { match: PublicSportsMatch; index: number }) {
  return <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: index * 0.08 }} className="group relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
    <div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[0.25em] text-blue-300">{match.sport} · {match.category}</p><p className="mt-1 text-[9px] uppercase tracking-widest text-white/30">Completed match</p></div><span className="rounded-full bg-blue-400/10 px-3 py-1 text-[9px] uppercase tracking-widest text-blue-200">Final</span></div>
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-5"><div className="text-center"><p className="text-xs leading-5 text-white/75">{match.faculty_a}</p><p className="mt-2 text-3xl font-bold text-white">{match.score_a}</p></div><span className="text-[10px] text-white/25">VS</span><div className="text-center"><p className="text-xs leading-5 text-white/75">{match.faculty_b}</p><p className="mt-2 text-3xl font-bold text-white">{match.score_b}</p></div></div>
    <div className="border-t border-white/[0.07] pt-3 text-[10px] text-white/35">{new Date(match.match_date).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" })} · {match.venue}</div>
  </motion.article>;
}
