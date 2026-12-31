import { Suspense } from "react";
import DashboardShell from "../components/DashboardShell";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" aria-label="Loading dashboard" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
