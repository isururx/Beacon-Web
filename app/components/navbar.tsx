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
    <header className="relative z-50 w-full bg-[#06172b] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex min-h-[88px] items-center justify-between gap-5 lg:min-h-[100px]">
          <Link
            href="/"
            onClick={closeMenu}
            aria-label="Colombo Beacon home"
            className="group flex shrink-0 items-center gap-3.5"
          >
            <span className="relative grid h-[48px] w-[48px] place-items-center">
              <span className="absolute inset-0 rotate-45 rounded-[14px] border border-cyan-200/45 transition duration-500 group-hover:rotate-[135deg] group-hover:border-cyan-200" />
              <span className="absolute h-[29px] w-[29px] rounded-full border border-cyan-300/60" />
              <span className="absolute h-[13px] w-[13px] rounded-full bg-cyan-300 shadow-[0_0_22px_5px_rgba(103,232,249,0.38)]" />
              <span className="absolute -right-1 top-1 h-2 w-2 rounded-full bg-white" />
            </span>
            <span className="flex flex-col">
              <span className="text-[17px] font-black leading-none tracking-[0.16em] text-white sm:text-[19px]">
                COLOMBO
              </span>
              <span className="mt-[7px] text-[10px] font-semibold leading-none tracking-[0.48em] text-cyan-300">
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
                  className={`group relative flex h-[100px] items-center px-[17px] text-[13px] font-semibold tracking-wide transition-colors xl:px-5 ${
                    active ? "text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <span className="relative z-10">{item.name}</span>
                  <span
                    className={`absolute bottom-[25px] left-5 right-5 h-[2px] origin-left bg-cyan-300 transition-transform duration-300 ${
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

          <div className="hidden shrink-0 items-center gap-5 lg:flex">
            <Link
              href="/login"
              className="group inline-flex items-center gap-2 text-[13px] font-semibold text-slate-300 transition hover:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-cyan-200 transition group-hover:border-cyan-300/60 group-hover:bg-cyan-300/10">
                ↗
              </span>
              Member login
            </Link>
            <Link
              href="/register"
              className="group relative inline-flex h-[46px] items-center gap-4 overflow-hidden bg-cyan-300 px-5 text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#06172b] transition duration-300 hover:bg-white"
            >
              <span className="relative z-10">Join the community</span>
              <span className="relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">↗</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="grid h-11 w-11 shrink-0 place-items-center border border-white/15 text-cyan-200 transition hover:border-cyan-300/60 hover:bg-white/5 lg:hidden"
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
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="flex h-12 items-center justify-center border border-white/20 text-sm font-semibold text-white transition hover:border-cyan-300/60"
                >
                  Member login
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="flex h-12 items-center justify-center gap-3 bg-cyan-300 text-sm font-extrabold text-[#06172b] transition hover:bg-white"
                >
                  Become a member <span aria-hidden="true">↗</span>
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
