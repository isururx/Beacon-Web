import { Suspense } from "react";
import DashboardShell from "../../components/DashboardShell";

export default function MembershipLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" aria-label="Loading membership workspace" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
