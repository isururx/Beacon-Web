"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PublicSportsMatch } from "@/app/data/sports";

export default function MatchResultCard({ match, index }: { match: PublicSportsMatch; index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const rankedResults = useMemo(
    () => [...(match.faculty_points ?? [])].sort(
      (a, b) => (b.men_points + b.women_points) - (a.men_points + a.women_points),
    ),
    [match.faculty_points],
  );
  const topThree = rankedResults.slice(0, 3);
  const animationStyle = index < 3 ? index : 3;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const dateLabel = new Date(match.match_date).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`View full results for ${match.sport}`}
        initial={reduceMotion ? false : (
          animationStyle === 0
            ? { opacity: 0, y: 70, scale: 0.82, rotate: -4, filter: "blur(10px)" }
            : animationStyle === 1
              ? { opacity: 0, rotateX: -88, y: 35, scale: 0.9, filter: "blur(8px)" }
              : { opacity: 0, x: 90, scale: 0.86, filter: "blur(10px)" }
        )}
        whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, rotate: 0, rotateX: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.95, delay: Math.min(index * 0.12, 0.24), type: "spring", stiffness: 72, damping: 15 }}
        whileHover={reduceMotion ? undefined : { y: -7, scale: 1.025, rotateX: 1.5 }}
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        style={{ transformPerspective: 1000, transformOrigin: "center center", willChange: "transform, opacity" }}
        className={`group relative isolate w-full overflow-hidden rounded-2xl border p-4 text-left backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${
          animationStyle === 0
            ? "border-amber-200/25 bg-gradient-to-br from-[#382b12] via-[#151b27] to-[#111827] shadow-[0_12px_45px_-28px_rgba(251,191,36,0.55)]"
            : animationStyle === 1
              ? "border-sky-200/25 bg-gradient-to-br from-[#102b45] via-[#151b27] to-[#111827] shadow-[0_12px_45px_-28px_rgba(56,189,248,0.55)]"
              : "border-cyan-200/25 bg-gradient-to-br from-[#10353a] via-[#151b27] to-[#111827] shadow-[0_12px_45px_-28px_rgba(34,211,238,0.5)]"
        }`}
      >
        {animationStyle === 0 && !reduceMotion && (
          <>
            <motion.div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border border-amber-200/20" animate={{ rotate: 360 }} transition={{ duration: 18, ease: "linear", repeat: Infinity }} />
            <motion.div aria-hidden="true" className="pointer-events-none absolute -right-7 -top-11 h-32 w-32 rounded-full border border-dashed border-amber-200/25" animate={{ rotate: -360 }} transition={{ duration: 13, ease: "linear", repeat: Infinity }} />
            {[0, 1, 2, 3].map((particle) => (
              <motion.span key={particle} aria-hidden="true" className="pointer-events-none absolute right-12 top-8 h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_12px_rgba(253,230,138,0.9)]" animate={{ x: [0, particle % 2 ? -34 : 26, 0], y: [0, particle % 2 ? 28 : -24, 0], opacity: [0.15, 1, 0.15], scale: [0.65, 1.4, 0.65] }} transition={{ duration: 3.2 + particle * 0.45, delay: particle * 0.4, repeat: Infinity, ease: "easeInOut" }} />
            ))}
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/[0.08] to-transparent" animate={{ x: ["-120%", "120%"] }} transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 1.8, ease: "easeInOut" }} />
          </>
        )}
        {animationStyle === 1 && !reduceMotion && (
          <>
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1 origin-left bg-gradient-to-r from-transparent via-sky-300 to-transparent shadow-[0_0_18px_rgba(56,189,248,0.9)]" animate={{ scaleX: [0.05, 1, 0.05], opacity: [0.35, 1, 0.35] }} transition={{ duration: 2.4, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }} />
            <div aria-hidden="true" className="pointer-events-none absolute right-4 top-3 flex h-12 items-end gap-1 opacity-40">
              {[0, 1, 2, 3, 4, 5].map((bar) => (
                <motion.span key={bar} className="w-1.5 rounded-t-sm bg-sky-300" animate={{ height: [7 + (bar % 3) * 3, 20 + (bar % 4) * 5, 9 + (bar % 2) * 5] }} transition={{ duration: 1.1 + bar * 0.12, repeat: Infinity, repeatType: "mirror", ease: "easeInOut", delay: bar * 0.09 }} />
              ))}
            </div>
            <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-x-1/2 top-0 h-full w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-sky-200/[0.09] to-transparent" animate={{ x: ["-20%", "430%"] }} transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 1.4, ease: "linear" }} />
          </>
        )}
        {animationStyle === 2 && !reduceMotion && (
          <>
            {[0, 1, 2].map((ring) => (
              <motion.span key={ring} aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full border border-cyan-200/30" animate={{ scale: [0.55, 1.65], opacity: [0.65, 0] }} transition={{ duration: 3.6, delay: ring * 1.2, repeat: Infinity, ease: "easeOut" }} />
            ))}
            <motion.div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border border-cyan-200/20" animate={{ rotate: 360 }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }} />
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-200/[0.07] via-transparent to-transparent" animate={{ opacity: [0.25, 0.8, 0.25] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} />
          </>
        )}

        <div className="relative z-10 mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-300">{match.sport}</p>
            <p className="mt-0.5 text-[9px] uppercase tracking-wider text-white/35">Top 3 faculties</p>
          </div>
          <span className="shrink-0 rounded-full bg-blue-400/10 px-2.5 py-1 text-[9px] uppercase tracking-wider text-blue-200">Final</span>
        </div>

        {topThree.length ? (
          <div className="relative z-10 space-y-2">
            {topThree.map((result, position) => (
              <div key={result.faculty_id} className="flex min-w-0 items-center gap-2">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${position === 0 ? "bg-amber-300/15 text-amber-200" : position === 1 ? "bg-slate-300/15 text-slate-200" : "bg-orange-400/15 text-orange-200"}`}>
                  {position + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-white/75">{result.faculty_name}</span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-white">{result.men_points + result.women_points} <span className="text-[9px] font-normal text-white/40">pts</span></span>
              </div>
            ))}
          </div>
        ) : (
          <p className="relative z-10 py-2 text-xs text-white/40">No faculty results available.</p>
        )}

        <div className="relative z-10 mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5 text-[10px] text-white/40">
          <span className="min-w-0 truncate">{dateLabel} · {match.venue}</span>
          <span className="shrink-0 text-blue-200/80">Details ↗</span>
        </div>
      </motion.button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`match-result-title-${match.id}`}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#101827] p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-blue-300">Completed event · Full results</p>
                <h2 id={`match-result-title-${match.id}`} className="mt-2 text-2xl font-semibold text-white">{match.sport}</h2>
                <p className="mt-2 text-xs text-white/45">{dateLabel} · {match.venue}</p>
              </div>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Close match details" className="rounded-full border border-white/10 px-3 py-2 text-sm text-white/70 transition hover:bg-white/10">✕</button>
            </div>

            {match.notes && <p className="mt-5 rounded-xl bg-white/[0.04] p-3 text-sm text-white/65">{match.notes}</p>}

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-medium text-white">All faculty results</h3>
                <span className="text-[10px] uppercase tracking-wider text-white/35">{rankedResults.length} participants</span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 bg-white/[0.05] px-3 py-3 text-[9px] uppercase tracking-wider text-white/40 sm:px-4">
                  <span>Faculty</span><span className="text-right">Men</span><span className="text-right">Women</span><span className="text-right">Total</span>
                </div>
                {rankedResults.map((result, position) => (
                  <div key={result.faculty_id} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 border-t border-white/[0.06] px-3 py-3 text-xs sm:px-4">
                    <span className="min-w-0 text-white/75"><span className="mr-2 text-white/30">{position + 1}.</span>{result.faculty_name}</span>
                    <span className="text-right tabular-nums text-blue-200">{result.men_points}</span>
                    <span className="text-right tabular-nums text-pink-200">{result.women_points}</span>
                    <span className="text-right font-semibold tabular-nums text-white">{result.men_points + result.women_points}</span>
                  </div>
                ))}
                {!rankedResults.length && <p className="p-4 text-sm text-white/45">No faculty results are available for this event.</p>}
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setIsOpen(false)} className="rounded-full bg-blue-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-blue-300">Close details</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
