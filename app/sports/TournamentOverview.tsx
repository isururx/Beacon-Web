"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import FacultyPointsTable from "./FacultyPointsTable";
import TopFivePodium from "./TopFivePodium";
import LiveScoreBanner from "./LiveScoreBanner";
import type { Tournament } from "@/app/data/sports";

type TournamentOverviewProps = {
  tournament: Tournament;
};

export default function TournamentOverview({
  tournament,
}: TournamentOverviewProps) {
  const [showGameIntro, setShowGameIntro] = useState(true);

  useEffect(() => {
    const introTimer = window.setTimeout(() => setShowGameIntro(false), 2300);
    return () => window.clearTimeout(introTimer);
  }, []);

  return (
    <>
      {showGameIntro && (
        <motion.div
          aria-label="Game on — Freshers Championship"
          role="status"
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 1, 0] }}
          transition={{ duration: 3.15, times: [0, 0.86, 1], ease: "easeInOut" }}
          className="pointer-events-none fixed inset-0 z-[100] isolate flex items-center justify-center overflow-hidden bg-[#030914]"
        >
          {/* Stadium atmosphere: restrained beams, bright centre and subtle pitch lines */}
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(12,91,190,0.34)_0%,rgba(3,9,20,0.96)_62%)]" />
          <div aria-hidden="true" className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(125,211,252,0.25)_1px,transparent_1px),linear-gradient(90deg,rgba(125,211,252,0.25)_1px,transparent_1px)] [background-size:54px_54px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
          <motion.div aria-hidden="true" className="absolute -top-1/3 left-[12%] h-[150%] w-28 rotate-[24deg] bg-gradient-to-b from-cyan-100/30 via-cyan-300/5 to-transparent blur-2xl" initial={{ x: "-30vw", opacity: 0 }} animate={{ x: "32vw", opacity: [0, 0.8, 0.2] }} transition={{ duration: 2.1, ease: "easeInOut" }} />
          <motion.div aria-hidden="true" className="absolute -top-1/3 right-[12%] h-[150%] w-28 -rotate-[24deg] bg-gradient-to-b from-blue-100/30 via-blue-300/5 to-transparent blur-2xl" initial={{ x: "30vw", opacity: 0 }} animate={{ x: "-32vw", opacity: [0, 0.8, 0.2] }} transition={{ duration: 2.1, ease: "easeInOut" }} />

          <div className="relative z-10 flex w-full max-w-5xl flex-col items-center px-5 text-center">
            <motion.div initial={{ opacity: 0, y: -12, scaleX: 0.5 }} animate={{ opacity: 1, y: 0, scaleX: 1 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-cyan-300 sm:w-16" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-cyan-100 sm:text-xs">University of Colombo</span>
              <span className="h-px w-8 bg-cyan-300 sm:w-16" />
            </motion.div>

            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.12 }} className="text-xs font-bold uppercase tracking-[0.38em] text-white/90 sm:text-sm">
              Freshers Championship
            </motion.p>

            <div className="relative my-2 w-full">
              <motion.div aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.65, delay: 0.25, ease: "easeOut" }} className="absolute left-1/2 top-1/2 h-[72%] w-[110%] -translate-x-1/2 -translate-y-1/2 -skew-x-12 border-y border-cyan-300/30 bg-blue-500/[0.07]" />
              <motion.h2
                initial={{ opacity: 0, y: 55, scale: 0.78, skewX: -9 }}
                animate={{ opacity: 1, y: 0, scale: 1, skewX: 0 }}
                transition={{ type: "spring", stiffness: 105, damping: 14, delay: 0.2 }}
                className="sports-font relative z-10 whitespace-nowrap text-[clamp(5.2rem,19vw,13rem)] font-bold leading-[0.86] tracking-[0.015em] text-white [text-shadow:0_4px_0_#124b91,0_9px_0_#082b58,0_0_28px_rgba(56,189,248,0.85),0_0_70px_rgba(37,99,235,0.55)]"
              >
                GAME ON
              </motion.h2>
              <motion.div aria-hidden="true" initial={{ x: "-65%", opacity: 0 }} animate={{ x: "65%", opacity: [0, 1, 0] }} transition={{ duration: 0.9, delay: 0.7, ease: "easeInOut" }} className="absolute left-0 top-1/2 z-20 h-1/2 w-1/3 -translate-y-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent blur-md" />
            </div>

            <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: "min(72vw, 420px)", opacity: 1 }} transition={{ duration: 0.65, delay: 0.58 }} className="h-1 rounded-full bg-gradient-to-r from-blue-600 via-cyan-300 to-blue-600 shadow-[0_0_22px_rgba(34,211,238,0.8)]" />
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.82 }} className="mt-5 text-[10px] font-bold uppercase tracking-[0.32em] text-cyan-100 sm:text-xs">
              The competition starts now
            </motion.p>
            <motion.div aria-hidden="true" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: [0, 0.7, 0], scale: [0.7, 1.15, 1.35] }} transition={{ duration: 1.5, delay: 0.55 }} className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[min(80vw,620px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/20" />
          </div>

          <motion.div aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }} className="absolute bottom-0 left-0 h-1 w-full origin-left bg-gradient-to-r from-blue-700 via-cyan-300 to-blue-700 shadow-[0_0_18px_rgba(34,211,238,0.7)]" />
        </motion.div>
      )}

    <section className="relative overflow-hidden px-4 pb-10 pt-8 md:px-8 md:pb-12 md:pt-10 lg:px-12">
      {/* =========================================================
          AMBIENT BACKGROUND
      ========================================================= */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div aria-hidden="true" className="absolute -left-40 top-20 h-80 w-80 rounded-full bg-blue-500/[0.10] blur-[120px]" animate={{ x: [0, 90, 0], y: [0, 50, 0], scale: [0.9, 1.15, 0.9] }} transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden="true" className="absolute -right-40 top-48 h-96 w-96 rounded-full bg-cyan-400/[0.07] blur-[130px]" animate={{ x: [0, -80, 0], y: [0, -45, 0], scale: [1, 1.2, 1] }} transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/30 to-transparent" animate={{ opacity: [0.15, 0.7, 0.15], scaleX: [0.6, 1, 0.6] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* =======================================================
            TOURNAMENT IDENTITY
        ======================================================= */}

        <div className="mb-7">
          <div className="min-w-0">
            {/* Section label */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-3 text-[11px] font-medium uppercase tracking-[0.35em] text-blue-400"
            >
              01 / Sports
            </motion.p>

            {/* =================================================
                TOURNAMENT TITLE
            ================================================= */}

            <motion.div
              initial="hidden"
              animate="visible"
              className="relative mt-2 overflow-hidden"
            >
              {/* Soft ambient glow behind title */}
              <div className="pointer-events-none absolute -left-10 top-1/2 h-24 w-72 -translate-y-1/2 rounded-full bg-blue-500/20 blur-[70px] md:h-32 md:w-[28rem]" />

              {/* Small championship label */}
              <motion.div
                variants={{
                  hidden: {
                    opacity: 0,
                    y: 10,
                  },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.5,
                      delay: 0.1,
                    },
                  },
                }}
                className="relative mb-2 flex items-center gap-2"
              >
                <span className="h-px w-8 bg-blue-400 md:w-12" />

                <span className="text-[9px] font-medium uppercase tracking-[0.35em] text-blue-300/70 md:text-[10px]">
                  University Championship
                </span>
              </motion.div>

              {/* Tournament title */}
              <div className="relative">
                <motion.h1
                  variants={{
                    hidden: {
                      opacity: 0,
                      y: 35,
                      filter: "blur(10px)",
                    },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: {
                        duration: 0.8,
                        delay: 0.2,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    },
                  }}
                  className="sports-font
                    relative
                    max-w-full
                    whitespace-nowrap
                    text-[clamp(2.2rem,10vw,8rem)]
                    font-semibold
                    uppercase
                    leading-[0.88]
                    tracking-[-0.025em]
                    text-white
                  "
                >
                  <span className="relative inline-block bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">{tournament.name}</span>
                </motion.h1>
                <motion.div aria-hidden="true" className="pointer-events-none absolute -bottom-3 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-blue-400 via-cyan-300 to-transparent" initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: [0, 1, 0.72], opacity: [0, 1, 0.65] }} transition={{ duration: 1.3, delay: 1, ease: [0.22, 1, 0.36, 1] }} />
                <motion.span aria-hidden="true" className="pointer-events-none absolute -right-2 top-0 h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_18px_rgba(103,232,249,0.9)]" animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.35, 0.8] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} />

                {/* Animated light sweep */}
                <motion.div
                  initial={{ x: "-120%" }}
                  animate={{ x: "120%" }}
                  transition={{
                    duration: 1.4,
                    delay: 0.8,
                    ease: "easeInOut",
                  }}
                  className="
                    pointer-events-none
                    absolute
                    inset-y-0
                    left-0
                    w-24
                    rotate-[12deg]
                    bg-gradient-to-r
                    from-transparent
                    via-white/20
                    to-transparent
                    blur-md
                  "
                />
              </div>

              {/* =================================================
                  TOURNAMENT METADATA
              ================================================= */}

              <motion.div
                variants={{
                  hidden: {
                    opacity: 0,
                    y: 10,
                  },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.5,
                      delay: 0.45,
                    },
                  },
                }}
                className="relative mt-4 flex flex-wrap items-center gap-x-3 gap-y-2"
              >
                <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-white/40 md:text-xs">
                  Colombo Beacon
                </span>

                <span className="h-1 w-1 rounded-full bg-blue-400/60" />

                <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-blue-300/70 md:text-xs">
                  University of Colombo
                </span>

                <span className="h-1 w-1 rounded-full bg-white/20" />

                <span className="text-[10px] uppercase tracking-[0.25em] text-white/30 md:text-xs">
                  {tournament.year}
                </span>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <LiveScoreBanner />

        {/* =======================================================
            MAIN TOURNAMENT OVERVIEW
        ======================================================= */}

        <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <TopFivePodium standings={tournament.standings} />
          <FacultyPointsTable standings={tournament.standings} />
        </motion.div>
      </div>
    </section>
    </>
  );
}