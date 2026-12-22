"use client";

import { motion } from "framer-motion";
import type { PublicSportsMatch } from "@/app/data/sports";

export default function UpcomingMatches({ matches }: { matches: PublicSportsMatch[] }) {
  return <section className="relative overflow-hidden px-4 pb-12 pt-4 md:px-8 md:pb-16 lg:px-12"><div className="relative mx-auto max-w-7xl">
    <div className="mb-6"><p className="text-[10px] uppercase tracking-[0.3em] text-blue-400">03 / Fixtures</p><h2 className="mt-1 text-2xl font-medium tracking-tight text-white md:text-3xl">Upcoming Matches</h2></div>
    {matches.length ? <div className="grid gap-3 lg:grid-cols-2">{matches.map((match,index)=><motion.article key={match.id} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:index*.06}} className="rounded-[1.5rem] border border-white/[0.08] bg-white/[0.035] p-5"><div className="flex items-center justify-between"><span className="text-[9px] uppercase tracking-[0.2em] text-blue-300">{match.sport} · {match.category}</span><span className="rounded-full bg-blue-400/10 px-2 py-1 text-[8px] uppercase tracking-widest text-blue-200">Upcoming</span></div><div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center"><p className="text-sm font-medium text-white">{match.faculty_a}</p><span className="text-[9px] text-white/25">VS</span><p className="text-sm font-medium text-white">{match.faculty_b}</p></div><div className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] text-white/40">{new Date(match.match_date).toLocaleString("en-LK",{dateStyle:"medium",timeStyle:"short"})} · {match.venue}</div></motion.article>)}</div> : <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/40">Upcoming fixtures will appear here.</p>}
  </div></section>;
}
