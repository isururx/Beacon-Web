"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type ActiveScore = {
  id: string; sport: string; stage: string; faculty_a_name: string; faculty_b_name: string;
  score_a: string; score_b: string; venue: string; is_active: boolean; updated_at: string;
};

export default function LiveScoreBanner() {
  const [score, setScore] = useState<ActiveScore | null>(null);
  const base = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    if (!base) return;
    let alive = true;
    const refresh = async () => {
      try {
        const response = await fetch(`${base}/live-score/active`, { cache: "no-store" });
        if (!response.ok) return;
        const next = await response.json() as ActiveScore | null;
        if (alive) setScore(next?.is_active ? next : null);
      } catch { /* Keep the last known score visible during a brief network interruption. */ }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 2000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [base]);

  return <AnimatePresence>
    {score && <motion.section
      key={score.id}
      initial={{ opacity: 0, y: -24, scale: 0.97, height: 0 }}
      animate={{ opacity: 1, y: 0, scale: 1, height: "auto" }}
      exit={{ opacity: 0, y: -18, scale: 0.98, height: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
      className="relative mb-8 w-full min-w-0 overflow-hidden rounded-[1.7rem] border border-cyan-300/20 bg-[#071a31] shadow-[0_20px_70px_rgba(2,132,199,0.16)]"
    >
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(14,165,233,0.2),transparent_65%)]" animate={{ opacity: [0.55, 1, 0.55] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3"><span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-60"/><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-400"/></span><span className="text-[10px] font-black uppercase tracking-[0.25em] text-red-300">Live now</span><span className="h-3 w-px bg-white/15"/><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-100/70">{score.sport} · {score.stage}</span></div>
        <span className="text-[10px] text-white/35">{score.venue}</span>
      </div>
      <div className="relative grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 px-3 py-5 sm:gap-2 sm:px-8 sm:py-7">
        <div className="min-w-0 text-center"><p className="line-clamp-2 min-h-9 text-[10px] font-extrabold uppercase leading-4 tracking-wide text-white/75 sm:text-sm">{score.faculty_a_name}</p><AnimatePresence mode="popLayout"><motion.p key={score.score_a} initial={{ y: -12, opacity: 0, scale: 1.2 }} animate={{ y: 0, opacity: 1, scale: 1 }} className="sports-font mt-1 max-w-full break-all text-[clamp(2rem,11vw,3.75rem)] font-bold leading-none tracking-[-0.04em] text-white drop-shadow-[0_0_18px_rgba(56,189,248,0.45)] sm:text-8xl">{score.score_a}</motion.p></AnimatePresence></div>
        <div className="px-2 text-center"><span className="sports-font text-xl font-bold tracking-widest text-cyan-300/70 sm:text-3xl">VS</span><p className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-white/30">Score</p></div>
        <div className="min-w-0 text-center"><p className="line-clamp-2 min-h-9 text-[10px] font-extrabold uppercase leading-4 tracking-wide text-white/75 sm:text-sm">{score.faculty_b_name}</p><AnimatePresence mode="popLayout"><motion.p key={score.score_b} initial={{ y: -12, opacity: 0, scale: 1.2 }} animate={{ y: 0, opacity: 1, scale: 1 }} className="sports-font mt-1 max-w-full break-all text-[clamp(2rem,11vw,3.75rem)] font-bold leading-none tracking-[-0.04em] text-white drop-shadow-[0_0_18px_rgba(56,189,248,0.45)] sm:text-8xl">{score.score_b}</motion.p></AnimatePresence></div>
      </div>
      <div className="relative h-[2px] overflow-hidden bg-white/[0.04]"><motion.div className="h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300 to-transparent" animate={{ x: ["-100%", "400%"] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}/></div>
    </motion.section>}
  </AnimatePresence>;
}
