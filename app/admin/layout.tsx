import { Suspense } from "react";
import DashboardShell from "../components/DashboardShell";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" aria-label="Loading admin workspace" />}><DashboardShell>{children}</DashboardShell></Suspense>;
}
