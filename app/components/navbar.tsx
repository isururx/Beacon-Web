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
  { name: "Our Story", href: "/history" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="relative z-50 w-full bg-[#06172b] navbar-font text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex min-h-[68px] items-center justify-between gap-5 lg:min-h-[78px]">
          <Link
            href="/"
            onClick={closeMenu}
            aria-label="Colombo Beacon home"
            className="group flex shrink-0 items-center gap-3.5"
          >
            <span className="relative grid h-[40px] w-[40px] place-items-center">
              <span className="absolute inset-0 rotate-45 rounded-[14px] border border-cyan-200/45 transition duration-500 group-hover:rotate-[135deg] group-hover:border-cyan-200" />
              <span className="absolute h-[25px] w-[25px] rounded-full border border-cyan-300/60" />
              <span className="absolute h-[11px] w-[11px] rounded-full bg-cyan-300 shadow-[0_0_22px_5px_rgba(103,232,249,0.38)]" />
              <span className="absolute -right-1 top-1 h-2 w-2 rounded-full bg-white" />
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-black leading-none tracking-[0.16em] text-white sm:text-[17px]">
                COLOMBO
              </span>
              <span className="mt-[5px] text-[9px] font-semibold leading-none tracking-[0.48em] text-cyan-300">
                BEACON
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navItems.map((item, index) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex h-[78px] items-center px-[15px] text-[13px] font-semibold tracking-wide transition-colors xl:px-5 ${
                    active ? "text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="relative z-10">{item.name}</span>
                  <span
                    className={`absolute bottom-[18px] left-5 right-5 h-[2px] origin-left bg-cyan-300 transition-transform duration-300 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                  {active && (
                    <motion.span
                      layoutId="beacon-nav-active"
                      className="absolute bottom-[25px] left-5 right-5 h-[2px] bg-cyan-300"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            <Link
              href="/login"
              className="group inline-flex h-[40px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] py-1 pl-1.5 pr-5 text-[12px] font-bold tracking-wide text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-cyan-200/60 hover:bg-cyan-200/[0.08] hover:text-white"
            >
              <span className="grid h-[30px] w-[30px] place-items-center rounded-full bg-white/[0.08] text-cyan-200 transition-colors group-hover:bg-cyan-200/15" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" className="h-[17px] w-[17px]" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20 21a8 8 0 0 0-16 0" strokeLinecap="round" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              </span>
              Sign in
            </Link>
            <Link
              href="/register"
              className="group relative inline-flex h-[42px] items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 px-6 text-[12px] font-extrabold tracking-wide text-[#06172b] shadow-[0_8px_24px_rgba(34,211,238,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(34,211,238,0.32)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">Become a member</span>
              <span className="relative z-10 grid h-6 w-6 place-items-center rounded-full bg-[#06172b]/10 text-base transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-[#06172b]/15" aria-hidden="true">↗</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="grid h-10 w-10 shrink-0 place-items-center border border-white/15 text-cyan-200 transition hover:border-cyan-300/60 hover:bg-white/5 lg:hidden"
          >
            <span className="flex w-[18px] flex-col gap-[5px]">
              <span className={`h-[2px] w-full bg-current transition-transform ${isOpen ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`h-[2px] w-full bg-current transition-opacity ${isOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`h-[2px] w-full bg-current transition-transform ${isOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-white/10 bg-[#06172b] lg:hidden"
          >
            <div className="mx-auto max-w-[1440px] px-5 pb-6 pt-3 sm:px-8">
              <div className="grid grid-cols-2 gap-x-6">
                {navItems.map((item, index) => {
                  const active = isActive(item.href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.035 }}
                      className="border-b border-white/10"
                    >
                      <Link
                        href={item.href}
                        onClick={closeMenu}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-[54px] items-center justify-between text-sm font-semibold transition ${
                          active ? "text-cyan-300" : "text-slate-300 hover:text-white"
                        }`}
                      >
                        {item.name}
                        <span className="text-xs text-slate-600">0{index + 1}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] text-[12px] font-bold text-slate-100 transition hover:border-cyan-200/60 hover:bg-cyan-200/[0.08]"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-cyan-200" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M20 21a8 8 0 0 0-16 0" strokeLinecap="round" />
                    <circle cx="12" cy="8" r="4" />
                  </svg>
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-blue-400 px-3 text-[12px] font-extrabold text-[#06172b] shadow-[0_6px_20px_rgba(34,211,238,0.16)] transition hover:brightness-110"
                >
                  Join Beacon <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.25em] text-slate-500">
                University of Colombo · Student community
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
