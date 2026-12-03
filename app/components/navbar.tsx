"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

const navItems = [
  { name: "Home", href: "/" },
  { name: "Events", href: "/events" },
  { name: "Sports", href: "/sports" },
  { name: "Articles", href: "/articles" },
  { name: "History", href: "/history" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-5 sm:pt-4">
      <nav className="relative mx-auto max-w-7xl rounded-2xl border border-white/[0.10] bg-[#071A33]/90 text-white shadow-[0_12px_45px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/60 to-transparent" />

        <div className="flex min-h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-7">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            aria-label="Colombo Beacon home"
            className="group flex shrink-0 items-center gap-3"
          >
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-sky-300/25 bg-gradient-to-br from-sky-300/20 to-blue-500/10 shadow-inner shadow-sky-200/10">
              <span className="absolute h-6 w-6 rounded-full border border-sky-300/60" />
              <span className="absolute h-3 w-3 rounded-full bg-sky-300 shadow-[0_0_14px_rgba(125,211,252,0.8)]" />
              <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-white/80" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[13px] font-bold tracking-[0.17em] text-white transition-colors group-hover:text-sky-100 sm:text-sm">
                COLOMBO
              </span>
              <span className="mt-1.5 text-[9px] font-semibold tracking-[0.38em] text-sky-300/75">
                BEACON
              </span>
            </span>
          </Link>

          <div className="hidden items-center rounded-xl border border-white/[0.06] bg-black/10 p-1 md:flex">
            {navItems.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-3.5 py-2.5 text-[12px] font-medium transition-all duration-200 lg:px-4 ${
                    active
                      ? "bg-sky-300/10 text-sky-200 shadow-[inset_0_0_0_1px_rgba(125,211,252,0.12)]"
                      : "text-slate-300/70 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item.name}
                  {active && (
                    <motion.span
                      layoutId="navbar-active-dot"
                      className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.9)]"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-xl border border-sky-200/30 bg-gradient-to-r from-sky-300 to-blue-400 px-4 py-2.5 text-xs font-bold text-[#06172d] shadow-[0_5px_18px_rgba(56,189,248,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-100 hover:from-sky-200 hover:to-blue-300 hover:shadow-[0_8px_24px_rgba(56,189,248,0.25)]"
            >
              Join Beacon
              <span aria-hidden="true" className="text-sm transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((previous) => !previous)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-sky-300/30 hover:bg-sky-300/10 md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isOpen ? (
                <motion.span key="close" initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }} transition={{ duration: 0.16 }} aria-hidden="true">✕</motion.span>
              ) : (
                <motion.span key="menu" initial={{ opacity: 0, rotate: 90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: -90 }} transition={{ duration: 0.16 }} aria-hidden="true">☰</motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden md:hidden"
            >
              <div className="mx-3 mb-3 rounded-xl border border-white/[0.07] bg-[#041329]/70 p-3">
                <div className="grid grid-cols-2 gap-2">
                  {navItems.map((item, index) => {
                    const active = isActive(item.href);

                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: index * 0.035 }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                            active
                              ? "bg-sky-300/10 text-sky-200"
                              : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
                          }`}
                        >
                          {item.name}
                          {active && <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />}
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-3">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-lg border border-white/10 px-4 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.05]"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-sky-300 to-blue-400 px-4 text-sm font-bold text-[#06172d] transition hover:brightness-105"
                  >
                    Join Beacon <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
