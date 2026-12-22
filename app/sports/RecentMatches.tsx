"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { PublicSportsMatch } from "@/app/data/sports";
import MatchResultCard from "./MatchResultCard";

export default function RecentMatches({ matches }: { matches: PublicSportsMatch[] }) {
  const [showAll, setShowAll] = useState(false);
  const recent = matches.slice(0, 3);
  const visibleMatches = showAll ? matches : recent;

  return (
    <section className="relative px-4 pb-10 pt-2 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <motion.div initial={{ opacity: 0, x: -28, filter: "blur(6px)" }} whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }} viewport={{ once: true }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
            <p className="text-[10px] uppercase tracking-[0.3em] text-blue-400">02 / Recent Results</p>
            <div className="relative mt-1 inline-block overflow-hidden">
              <motion.h2 className="sports-font text-4xl font-semibold leading-none tracking-wide text-white md:text-5xl" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.12 }}>Completed Matches</motion.h2>
              <motion.span aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-amber-300 via-blue-300 to-transparent" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.35 }} />
            </div>
          </motion.div>
          {matches.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((current) => !current)}
              aria-expanded={showAll}
              className="rounded-full border border-blue-300/25 bg-blue-400/10 px-4 py-2 text-xs font-medium text-blue-200 transition hover:border-blue-300/50 hover:bg-blue-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              {showAll ? "Show recent" : `View all ${matches.length} matches`}
            </button>
          )}
        </div>

        {visibleMatches.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleMatches.map((match, index) => (
              <MatchResultCard key={match.id} match={match} index={index} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/40">
            Completed match results will appear here.
          </p>
        )}
      </div>
    </section>
  );
}
