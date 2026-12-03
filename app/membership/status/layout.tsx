import DashboardShell from "../../components/DashboardShell";

export default function MembershipLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <DashboardShell>{children}</DashboardShell>;
}
