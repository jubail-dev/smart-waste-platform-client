 
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/auth-client";
import { notify } from "@/components/ui/toast-provider";

const navigationItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "▦",
  },
  {
    label: "Request Pickup",
    href: "/dashboard/request-pickup",
    icon: "＋",
  },
  {
    label: "My Requests",
    href: "/dashboard/requests",
    icon: "▤",
  },
  {
    label: "Payment History",
    href: "/dashboard/payments",
    icon: "৳",
  },
  {
    label: "AI Waste Assistant",
    href: "/dashboard/assistant",
    icon: "✦",
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: "♙",
  },
  {
    label: "Security Settings",
    href: "/dashboard/security",
    icon: "🔒",
  },
];

export default function CustomerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut();
      notify("success", "Signed out successfully", "You have safely signed out of your customer account.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      notify("error", "Sign-out failed", "We could not end your session. Please try again.");
      setIsLoggingOut(false);
    }
  };

  const sidebarContent = (
    <>
      <div className="flex h-20 items-center gap-3 border-b border-emerald-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white">
          ♻
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Smart Waste</h2>
          <p className="text-xs text-gray-500">Customer Portal</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Customer Menu
        </p>
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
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
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="Open dashboard menu"
        className="fixed left-4 top-[92px] z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-white text-xl text-gray-800 shadow-md lg:hidden"
      >
        ☰
      </button>

      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close dashboard menu"
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-x-0 bottom-0 top-[76px] z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-[76px] z-50 flex w-72 flex-col border-r border-emerald-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="absolute right-4 top-5 lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close menu"
            className="text-2xl text-gray-500 hover:text-gray-900"
          >
            ×
          </button>
        </div>
        {sidebarContent}
      </aside>
    </>
  );
}
