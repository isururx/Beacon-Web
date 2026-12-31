"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getAccessToken, signOutEverywhere } from "@/lib/auth";

type Profile = { id: string; email: string | null; full_name: string; role: string | null; is_admin: boolean; account_type: "admin" | "member"; must_change_password?: boolean };

const iconMap: Record<string, string> = {
  Overview: "◫", "Membership review": "▤", "Function assignments": "⚙", "Admin activity": "◷",
  "My membership": "◉", "Write articles": "▧", "Article approval": "✓", Certificates: "◇", Members: "♙", "Sports management": "⚽", "Live score": "🏟",
};

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [canReview, setCanReview] = useState(false);
  const [canApproveArticles, setCanApproveArticles] = useState(false);
  const [canManageSports, setCanManageSports] = useState(false);
  const [canManageLiveScore, setCanManageLiveScore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const token = await getAccessToken();
        if (!token) { router.replace("/login"); return; }
        const apiBase = process.env.NEXT_PUBLIC_API_URL;
        if (!apiBase) throw new Error("The API URL is not configured.");
        const response = await fetch(`${apiBase}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) { await signOutEverywhere(); router.replace("/login"); return; }
        const me = await response.json() as Profile;
        if (!alive) return;
        if (me.must_change_password) { router.replace("/change-password"); return; }
        let allowedFunctions: string[] = [];
        if (me.is_admin) {
          allowedFunctions = ["membership_application_review", "article_approval", "sports_content_management", "live_score_management"];
        } else {
          const accessResponse = await fetch(`${apiBase}/admin/functions/access`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          });
          if (!accessResponse.ok) throw new Error("Unable to load feature permissions.");
          const access = await accessResponse.json() as { allowed_functions?: string[] };
          allowedFunctions = Array.isArray(access.allowed_functions) ? access.allowed_functions : [];
        }
        if (alive) {
          setCanReview(allowedFunctions.includes("membership_application_review"));
          setCanApproveArticles(allowedFunctions.includes("article_approval"));
          setCanManageSports(allowedFunctions.includes("sports_content_management"));
          setCanManageLiveScore(allowedFunctions.includes("live_score_management"));
          setProfile(me);
        }
      } catch {
        if (alive) router.replace("/login");
      } finally {
        if (alive) setLoading(false);
      }
    }
    void load();
    return () => { alive = false; };
  }, [router]);

  const isAdmin = profile?.account_type === "admin" || profile?.is_admin === true;

  const nav = useMemo(() => {
    if (!profile) return [];
    const items = [{ label: "Overview", href: "/dashboard" }];
    if (isAdmin || canReview) items.push({ label: "Membership review", href: "/admin" });
    if (isAdmin || canManageSports) items.push({ label: "Sports management", href: "/admin/sports" });
    if (isAdmin || canManageLiveScore) items.push({ label: "Live score", href: "/dashboard/live-score" });
    if (isAdmin) { items.push({ label: "Function assignments", href: "/admin/functions" }); items.push({ label: "Admin activity", href: "/admin/audit-logs" }); }
    if (profile.role) {
      items.push({ label: "Write articles", href: "/dashboard/articles" });
      if (isAdmin || canApproveArticles) items.push({ label: "Article approval", href: "/dashboard/articles?view=review" });
      items.push({ label: "Certificates", href: "/dashboard/certificates" });
    }
    if (isAdmin) items.push({ label: "Members", href: "/dashboard/members" });
    if (!isAdmin && !profile.role) items.push({ label: "My membership", href: "/membership/status" });
    return items;
  }, [profile, canReview, canApproveArticles, canManageSports, canManageLiveScore, isAdmin]);

  async function signOut() {
    await signOutEverywhere();
    router.replace("/");
  }

  const firstName = profile?.full_name?.trim().split(/\\s+/)[0] || "there";
  const pageName = nav.find((item) => item.href === pathname || item.href.startsWith(`${pathname}?`))?.label
    ?? (pathname === "/admin" ? "Membership review" : pathname === "/dashboard/live-score" ? "Live score" : "Workspace");

  return (
    <div className="dashboard-shell min-h-screen bg-[#f5f7fb] text-[#17243a] antialiased">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col bg-[#101b2d] px-5 py-6 text-white shadow-[8px_0_32px_rgba(15,23,42,0.08)] transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Link href="/dashboard" className="mb-10 flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#dceafe] text-lg font-black text-[#16345b]">B.</span>
          <span><span className="block text-[15px] font-extrabold tracking-[0.12em]">COLOMBO</span><span className="mt-0.5 block text-[9px] font-bold tracking-[0.34em] text-[#8dbbff]">BEACON WORKSPACE</span></span>
        </Link>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Workspace</p>
        <nav className="flex flex-col gap-1">
          {loading ? <div className="space-y-2 px-1" aria-label="Loading navigation"><div className="h-10 animate-pulse rounded-xl bg-white/[0.06]" /><div className="h-10 animate-pulse rounded-xl bg-white/[0.06]" /><div className="h-10 animate-pulse rounded-xl bg-white/[0.06]" /></div> : nav.map((item) => {
            const active = item.href === "/dashboard/articles?view=review"
              ? pathname === "/dashboard/articles" && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("view") === "review"
              : pathname === item.href;
            return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition ${active ? "bg-[#203b60] text-white shadow-[inset_3px_0_0_#76a9fa]" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-lg text-base ${active ? "bg-[#8dbbff]/15 text-[#a9ccff]" : "text-slate-500"}`}>{iconMap[item.label] || "•"}</span>
              {item.label}
              {item.label === "Membership review" && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300" />}
            </Link>;
          })}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-xs font-semibold text-white">Colombo Beacon</p>
          <p className="mt-1 text-[11px] leading-5 text-slate-500">A shared space to keep the community moving.</p>
          <Link href="/" className="mt-3 inline-flex text-xs font-semibold text-cyan-300 hover:text-cyan-200">Visit public website ↗</Link>
        </div>
      </aside>

      {mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" />}

      <div className="min-h-screen lg:pl-[258px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 shadow-[0_1px_12px_rgba(15,23,42,0.04)] backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 lg:hidden" aria-label="Open navigation">☰</button>
            <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Colombo Beacon / Workspace</p><p className="mt-0.5 text-sm font-bold text-slate-800">{pageName}</p></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block"><p className="text-[12px] font-bold text-slate-800">{loading ? "Loading..." : `Hello, ${firstName}`}</p><p className="mt-0.5 text-[10px] text-slate-400">{profile?.role || (profile?.is_admin ? "System administrator" : "Membership applicant")}</p></div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e5efff] text-xs font-extrabold text-[#244b7c] ring-1 ring-[#d4e4fb]">{firstName.slice(0,1).toUpperCase()}</span>
            <button onClick={() => void signOut()} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">Sign out</button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] p-5 sm:p-8 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
