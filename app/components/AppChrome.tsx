"use client";

import { usePathname } from "next/navigation";
import Navbar from "./navbar";

export default function AppChrome() {
  const pathname = usePathname();
  const isWorkspace = pathname === "/admin" || pathname.startsWith("/admin/") ||
    pathname === "/dashboard" || pathname.startsWith("/dashboard/") ||
    pathname === "/membership/status";
  return isWorkspace ? null : <Navbar />;
}
