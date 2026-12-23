"use client";

import { motion } from "framer-motion";
import type { FacultyStanding } from "@/app/data/sports";

type FacultyPointsTableProps = {
  standings: FacultyStanding[];
};

export default function FacultyPointsTable({
  standings,
}: FacultyPointsTableProps) {
  const sortedStandings = [...standings].sort((a, b) => {
    const totalA = (a.menPoints ?? a.points) + (a.womenPoints ?? 0);
    const totalB = (b.menPoints ?? b.points) + (b.womenPoints ?? 0);
    return totalB - totalA;
  });
  const displayedStandings = sortedStandings.slice(0, 10);

  return (
    <div className="group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.035] backdrop-blur-xl">
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-blue-500/[0.08] blur-[80px] transition duration-700 group-hover:bg-blue-400/[0.14]" />

      <div className="relative flex items-end justify-between border-b border-white/10 px-5 py-4 md:px-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-blue-400">
            Championship Table
          </p>
          <h2 className="mt-1 text-lg font-medium text-white md:text-xl">
            Faculty Standings
          </h2>
          <p className="mt-1 text-[9px] text-white/35">
            Men’s and women’s points shown separately
          </p>
        </div>
        <span className="text-[9px] uppercase tracking-[0.2em] text-white/25">
          Top 10 of {standings.length}
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[330px]">
          <div className="grid grid-cols-[28px_minmax(0,1fr)_58px_58px_58px] items-center gap-2 px-4 py-2 text-[8px] uppercase tracking-wider text-white/35 md:grid-cols-[38px_minmax(0,1fr)_72px_72px_72px] md:px-6">
            <span>#</span>
            <span>Faculty</span>
            <span className="text-right text-blue-300">Men</span>
            <span className="text-right text-pink-300">Women</span>
            <span className="text-right">Total</span>
          </div>

          <div>
            {displayedStandings.map((faculty, index) => {
              const menPoints = faculty.menPoints ?? faculty.points ?? 0;
              const womenPoints = faculty.womenPoints ?? 0;
              const totalPoints = menPoints + womenPoints;

              return (
                <motion.div
                  key={faculty.id}
                  initial={{ opacity: 0, x: -22, filter: "blur(5px)" }}
                  whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.55, delay: index * 0.045, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ x: 5, backgroundColor: "rgba(96,165,250,0.07)" }}
                  className="group/row relative grid grid-cols-[28px_minmax(0,1fr)_58px_58px_58px] items-center gap-2 border-t border-white/[0.055] px-4 py-2 transition-colors duration-300 hover:bg-blue-400/[0.045] md:grid-cols-[38px_minmax(0,1fr)_72px_72px_72px] md:px-6 md:py-2"
                >
                  <span className={`text-xs font-medium ${index === 0 ? "text-blue-300" : "text-white/25"}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="flex min-w-0 items-center gap-2 md:gap-3">
                    <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/5">
                      {faculty.logo ? <img src={faculty.logo} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-[9px] font-bold text-white/70">{faculty.shortName.slice(0, 2)}</span>}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-medium text-white md:text-sm">
                        {faculty.faculty}
                      </p>
                      <p className="text-[8px] uppercase tracking-wider text-white/25 md:text-[9px]">
                        {faculty.shortName}
                      </p>
                    </div>
                  </div>

                  <span className="text-right text-xs font-semibold tabular-nums text-blue-200 md:text-sm">
                    {menPoints}
                  </span>
                  <span className="text-right text-xs font-semibold tabular-nums text-pink-200 md:text-sm">
                    {womenPoints}
                  </span>
                  <span className="text-right text-sm font-bold tabular-nums text-white">
                    {totalPoints}
                  </span>

                  <motion.div className="absolute bottom-0 left-0 top-0 w-[2px] origin-bottom bg-blue-400" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.045 }} />
                  <motion.div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-blue-400/35 via-cyan-300/10 to-transparent" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: index * 0.045 + 0.15 }} />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.05] px-5 py-2 md:px-6">
        <p className="text-[8px] uppercase tracking-[0.25em] text-white/20">
          Top 10 • Combined ranking (Men’s + Women’s points)
        </p>
      </div>
    </div>
  );
}
