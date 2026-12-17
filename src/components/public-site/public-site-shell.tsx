"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import PublicHeader from "@/components/public-site/public-header";
import PublicFooter from "@/components/public-site/public-footer";
import PublicEcoMateButton from "@/components/public-site/public-ecomate-button";

const authPrefixes = ["/login", "/signup", "/auth"];
const dashboardPrefixes = ["/dashboard", "/admin", "/operator"];

export default function PublicSiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = authPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isDashboardPage = dashboardPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isAuthPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      {!isDashboardPage && <PublicFooter />}
      {!isDashboardPage && <PublicEcoMateButton />}
    </div>
  );
}
