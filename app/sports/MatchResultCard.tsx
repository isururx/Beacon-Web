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
        initial={
          animationStyle === 0
            ? { opacity: 0, y: 28, scale: 0.94 }
            : animationStyle === 1
              ? { opacity: 0, rotateX: -72, y: 8 }
              : { opacity: 0, y: 18, scale: 0.97 }
        }
        animate={
          animationStyle === 1
            ? { opacity: 1, rotateX: 0, y: 0 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{
          duration: animationStyle === 1 ? 0.75 : animationStyle === 0 ? 0.65 : 0.8,
          delay: Math.min(index * 0.08, 0.2),
          ease: animationStyle === 1 ? [0.2, 0.75, 0.25, 1] : "easeOut",
        }}
        whileHover={{ y: -4, scale: 1.015 }}
        whileTap={{ scale: 0.985 }}
        style={{ transformPerspective: 900, transformOrigin: "top center" }}
        className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left backdrop-blur-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${
          animationStyle === 0
            ? "border-amber-200/20 bg-gradient-to-br from-amber-300/[0.09] via-white/[0.035] to-white/[0.025] hover:border-amber-200/40"
            : animationStyle === 1
              ? "border-blue-200/20 bg-gradient-to-br from-blue-300/[0.09] via-white/[0.035] to-white/[0.025] hover:border-blue-200/40"
              : "border-cyan-200/20 bg-gradient-to-br from-cyan-300/[0.08] via-white/[0.035] to-white/[0.025] hover:border-cyan-200/40"
        }`}
      >
        {animationStyle === 0 && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-amber-200/15 to-transparent"
            initial={{ x: "-30%", opacity: 0 }}
            animate={reduceMotion ? { opacity: 0 } : { x: ["-30%", "430%"], opacity: [0, 1, 0] }}
            transition={reduceMotion ? { duration: 0 } : { duration: 1.7, delay: 0.9, ease: "easeInOut", repeat: Infinity, repeatDelay: 3.2 }}
          />
        )}
        {animationStyle === 1 && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-200/80 to-transparent"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={reduceMotion ? { opacity: 0.35 } : { scaleX: [0.08, 1, 0.08], opacity: [0.25, 1, 0.35] }}
            transition={reduceMotion ? { duration: 0 } : { duration: 2.1, delay: 1.1, ease: "easeInOut", repeat: Infinity, repeatType: "reverse", repeatDelay: 1.1 }}
          />
        )}
        {animationStyle === 2 && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-cyan-100/10 to-transparent"
            initial={{ x: "-20%", opacity: 0 }}
            animate={reduceMotion ? { opacity: 0 } : { x: ["-20%", "330%"], opacity: [0, 1, 0] }}
            transition={reduceMotion ? { duration: 0 } : { duration: 2.2, delay: 1.3, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.6 }}
          />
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
