"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { notify } from "@/components/ui/toast-provider";
import NotificationBell from "@/components/dashboard/notification-bell";

const navigation = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
];

function getDashboardPath(role?: string | null) {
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

function getRoleLabel(role?: string | null) {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "Administrator";
    case "OPERATOR":
      return "Collection operator";
    case "CUSTOMER":
      return "Customer account";
    default:
      return "EcoCycle member";
  }
}

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const user = session?.user;
  const dashboardPath = getDashboardPath(user?.role);

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  useEffect(() => {
    if (!profileOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  const handleLogout = async () => {
    try {
      const result = await authClient.signOut();
      if (result.error) {
        notify("error", "Sign-out failed", result.error.message || "We could not end your session. Please try again.");
        return;
      }
      closeMenus();
      notify("success", "Signed out successfully", "You have safely signed out of your EcoCycle account.");
      router.replace("/");
      router.refresh();
    } catch {
      notify("error", "Sign-out failed", "Something went wrong while signing you out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-900/10 bg-gradient-to-r from-[#edf6ef]/95 via-[#f8fbf8]/95 to-[#eaf4ed]/95 shadow-[0_5px_24px_rgba(22,101,52,0.06)] backdrop-blur-2xl">
      <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-3"
          aria-label="EcoCycle home"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-2xl text-white shadow-lg shadow-emerald-900/20 transition duration-300 group-hover:-rotate-6 group-hover:scale-105">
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

        <nav className="hidden items-center gap-1 rounded-full border border-white/80 bg-white/65 p-1.5 shadow-sm shadow-emerald-950/5 lg:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-4 py-2.5 text-[13px] font-bold transition-all duration-200 hover:bg-emerald-50 hover:text-emerald-800 ${
                pathname === item.href
                  ? "bg-emerald-100/90 text-emerald-900 shadow-sm"
                  : "text-slate-600"
              }`}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <span className="h-11 w-36 animate-pulse rounded-full bg-emerald-100/80" />
          ) : user ? (
            <>
              <NotificationBell />
              <Link
                href={dashboardPath}
                className="group inline-flex items-center gap-2.5 rounded-full border border-emerald-700/20 bg-gradient-to-r from-emerald-800 to-emerald-700 px-5 py-3 text-[13px] font-bold text-white shadow-lg shadow-emerald-900/15 transition duration-200 hover:-translate-y-0.5 hover:from-emerald-900 hover:to-emerald-800 hover:shadow-emerald-900/25"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-[17px] w-[17px]" aria-hidden="true">
                  <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                Dashboard
                <span className="text-emerald-200 transition-transform group-hover:translate-x-0.5">↗</span>
              </Link>

              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  className="flex max-w-56 items-center gap-2.5 rounded-full border border-emerald-900/10 bg-white/85 py-1.5 pl-1.5 pr-3.5 text-left shadow-sm shadow-emerald-950/5 transition duration-200 hover:border-emerald-300 hover:bg-white hover:shadow-md"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  aria-label="Open profile menu"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-emerald-100 to-emerald-200 text-sm font-extrabold text-emerald-900 shadow-sm ring-1 ring-emerald-700/10">
                    {user.image ? (
                      <img src={user.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      (user.name || user.email || "U").slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block max-w-32 truncate text-[13px] font-extrabold leading-4 text-slate-800">
                      {user.name || "My account"}
                    </span>
                    <span className="mt-0.5 block text-[10px] font-semibold tracking-wide text-emerald-700">
                      {getRoleLabel(user.role)}
                    </span>
                  </span>
                  <svg viewBox="0 0 20 20" fill="none" className={`ml-1 h-4 w-4 shrink-0 text-slate-400 transition-transform ${profileOpen ? "rotate-180" : ""}`} aria-hidden="true">
                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[58px] w-64 rounded-2xl border border-emerald-900/10 bg-white/98 p-2.5 shadow-2xl shadow-slate-900/15 backdrop-blur-xl" role="menu">
                    <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-[#f5faf5] px-3 py-3">
                      <p className="truncate text-sm font-extrabold text-slate-900">{user.name || "Account"}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        {getRoleLabel(user.role)}
                      </span>
                    </div>
                    <Link
                      href={user.role?.toUpperCase() === "CUSTOMER" ? "/dashboard/profile" : dashboardPath}
                      onClick={closeMenus}
                      className="mt-2 block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                      role="menuitem"
                    >
                      My profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                      role="menuitem"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-white/70 hover:text-emerald-800">
                Log in
              </Link>
              <Link href="/signup" className="rounded-full bg-gradient-to-r from-emerald-800 to-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:from-emerald-900 hover:to-emerald-800">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-900/10 bg-white/75 text-xl text-emerald-900 shadow-sm transition hover:bg-white lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-emerald-900/10 bg-[#f5faf6]/98 px-5 py-5 shadow-lg backdrop-blur-xl lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  pathname === item.href
                    ? "bg-emerald-100 text-emerald-900"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-900/10 bg-white/85 p-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-extrabold text-emerald-900">
                    {user.image ? (
                      <img src={user.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      (user.name || user.email || "U").slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-extrabold text-slate-800">{user.name || "My account"}</span>
                    <span className="mt-0.5 block text-xs font-semibold text-emerald-700">{getRoleLabel(user.role)}</span>
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-900/10 bg-white px-3 py-2">
                  <span className="text-xs font-semibold text-slate-600">Notifications</span>
                  <NotificationBell />
                </div>
                <Link href={dashboardPath} onClick={closeMenus} className="mt-2 rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white shadow-md shadow-emerald-900/10">
                  Go to dashboard
                </Link>
                <Link
                  href={user.role?.toUpperCase() === "CUSTOMER" ? "/dashboard/profile" : dashboardPath}
                  onClick={closeMenus}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
                >
                  My profile
                </Link>
                <button type="button" onClick={handleLogout} className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link href="/login" onClick={closeMenus} className="rounded-xl border border-emerald-900/10 bg-white px-4 py-3 text-center text-sm font-bold text-slate-700">
                  Log in
                </Link>
                <Link href="/signup" onClick={closeMenus} className="rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white">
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
