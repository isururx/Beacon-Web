"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { PublicSportsMatch } from "@/app/data/sports";

export default function MatchResultCard({ match, index }: { match: PublicSportsMatch; index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const results = match.faculty_points ?? [];
  const rankedResults = useMemo(
    () => [...results].sort((a, b) => (b.men_points + b.women_points) - (a.men_points + a.women_points)),
    [results],
  );
  const topThree = rankedResults.slice(0, 3);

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
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: index * 0.08 }}
        className="group relative w-full overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 text-left backdrop-blur-xl transition hover:border-blue-300/30 hover:bg-white/[0.055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-blue-300">{match.sport}</p>
            <p className="mt-1 text-[9px] uppercase tracking-widest text-white/30">Completed event · Top 3 faculties</p>
          </div>
          <span className="rounded-full bg-blue-400/10 px-3 py-1 text-[9px] uppercase tracking-widest text-blue-200">Final</span>
        </div>

        {topThree.length ? (
          <div className="space-y-3">
            {topThree.map((result, position) => {
              const total = result.men_points + result.women_points;
              return (
                <div key={result.faculty_id} className="flex items-center gap-3 border-b border-white/[0.06] pb-2">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${position === 0 ? "bg-amber-300/15 text-amber-200" : position === 1 ? "bg-slate-300/15 text-slate-200" : "bg-orange-400/15 text-orange-200"}`}>
                    {position + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-white/80">{result.faculty_name}</span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-white">{total} pts</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-white/40">Faculty points recorded.</p>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[10px] text-white/35">
          <span>{dateLabel} · {match.venue}</span>
          <span className="shrink-0 text-blue-200/80">View details ↗</span>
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
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Close match details" className="rounded-full border border-white/10 px-3 py-2 text-sm text-white/70 transition hover:bg-white/10">
                ✕
              </button>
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
