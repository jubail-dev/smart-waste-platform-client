"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const navigation = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
];

function getDashboardPath(role?: string) {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
      return "/dashboard";
    default:
      return "/login";
  }
}

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const user = session?.user;
  const dashboardPath = getDashboardPath(user?.role);

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = async () => {
    await authClient.signOut();
    closeMenus();
    router.replace("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/5 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-3"
          aria-label="EcoCycle home"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-2xl text-white shadow-lg shadow-emerald-900/15">
            ♻
          </span>
          <span className="leading-tight">
            <span className="block text-[19px] font-extrabold tracking-tight text-slate-900">
              Eco<span className="text-emerald-700">Cycle</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Smart waste solutions
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-semibold transition-colors hover:text-emerald-700 ${
                pathname === item.href ? "text-emerald-700" : "text-slate-600"
              }`}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <span className="h-10 w-28 animate-pulse rounded-full bg-slate-100" />
          ) : user ? (
            <>
              <Link
                href={dashboardPath}
                className="rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-emerald-800"
              >
                Dashboard
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  className="flex max-w-48 items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-left transition hover:border-emerald-300"
                  aria-expanded={profileOpen}
                  aria-label="Open profile menu"
                >
                  <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                    {user.image ? (
                      <img src={user.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      (user.name || user.email || "U").slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span className="max-w-28 truncate text-sm font-semibold text-slate-700">
                    {user.name || "My account"}
                  </span>
                  <span className="text-xs text-slate-400">▾</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-14 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-900/10">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-slate-900">{user.name || "Account"}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <Link
                      href={user.role?.toUpperCase() === "CUSTOMER" ? "/dashboard/profile" : dashboardPath}
                      onClick={closeMenus}
                      className="mt-1 block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-3 text-sm font-bold text-slate-700 transition hover:text-emerald-700">
                Log in
              </Link>
              <Link href="/signup" className="rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-emerald-800">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-xl text-slate-800 lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 shadow-lg lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                  pathname === item.href ? "bg-emerald-50 text-emerald-800" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href={dashboardPath} onClick={closeMenus} className="mt-2 rounded-xl bg-emerald-700 px-4 py-3 text-center text-sm font-bold text-white">
                  Go to dashboard
                </Link>
                <Link
                  href={user.role?.toUpperCase() === "CUSTOMER" ? "/dashboard/profile" : dashboardPath}
                  onClick={closeMenus}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  My profile
                </Link>
                <button type="button" onClick={handleLogout} className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link href="/login" onClick={closeMenus} className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-bold text-slate-700">
                  Log in
                </Link>
                <Link href="/signup" onClick={closeMenus} className="rounded-xl bg-emerald-700 px-4 py-3 text-center text-sm font-bold text-white">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
