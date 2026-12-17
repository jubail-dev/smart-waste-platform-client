"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import PublicHeader from "@/components/public-site/public-header";
import PublicFooter from "@/components/public-site/public-footer";

const privatePrefixes = [
  "/dashboard",
  "/admin",
  "/operator",
  "/login",
  "/signup",
  "/auth",
];

export default function PublicSiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPrivateArea = privatePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isPrivateArea) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
