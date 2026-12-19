"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/auth-client";
import { notify } from "@/components/ui/toast-provider";

const navigationItems = [
  { label: "Overview", href: "/admin/dashboard", icon: "▦" },
  { label: "Waste Categories", href: "/admin/categories", icon: "♻" },
  { label: "Collection Areas", href: "/admin/areas", icon: "⌖" },
  { label: "Recycling Centers", href: "/admin/recycling-centers", icon: "♻" },
  { label: "Operators", href: "/admin/operators", icon: "♙" },
  { label: "Collection Requests", href: "/admin/requests", icon: "▤" },
  { label: "Recycling Records", href: "/admin/recycling", icon: "↻" },
  { label: "Payments", href: "/admin/payments", icon: "৳" },
  { label: "Security Settings", href: "/admin/security", icon: "🔒" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut();
      notify("success", "Signed out successfully", "Your admin session has ended securely.");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Admin logout failed:", error);
      notify("error", "Sign-out failed", "We could not end your admin session. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="Open admin menu"
        className="fixed left-4 top-[92px] z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-white text-xl text-slate-800 shadow-md lg:hidden"
      >
        ☰
      </button>

      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-x-0 bottom-0 top-[76px] z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-[76px] z-50 flex w-72 flex-col border-r border-emerald-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-emerald-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white">
            ♻
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Smart Waste</h2>
            <p className="text-xs text-slate-500">Admin Portal</p>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close menu"
            className="ml-auto text-2xl text-slate-500 hover:text-slate-900 lg:hidden"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Administration
          </p>
          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const isActive =
                item.href === "/admin/dashboard"
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  <span className="w-6 text-center text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-emerald-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="w-6 text-center text-lg">↪</span>
            {isLoggingOut ? "Logging out..." : "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}
