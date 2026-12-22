"use client";

import { notify } from "@/components/ui/toast-provider";
import { apiUrl } from "@/lib/api";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";

type Stats = {
  totalAssigned: number;
  newAssigned: number;
  scheduledPickups: number;
  collectedRequests: number;
  completedRequests: number;
  totalWasteCollected: number;
};
type DashboardData = {
  statistics: Stats;
  charts: {
    categoryDistribution: { _id: string; weight: number; count: number }[];
    statusDistribution: { _id: string; count: number }[];
  };
};
const empty: DashboardData = {
  statistics: { totalAssigned: 0, newAssigned: 0, scheduledPickups: 0, collectedRequests: 0, completedRequests: 0, totalWasteCollected: 0 },
  charts: { categoryDistribution: [], statusDistribution: [] },
};
const cards: { label: string; key: keyof Stats; suffix?: string; icon: string }[] = [
  { label: "Total Assigned Requests", key: "totalAssigned", icon: "▤" },
  { label: "New Assigned Requests", key: "newAssigned", icon: "◷" },
  { label: "Scheduled Pickups", key: "scheduledPickups", icon: "▦" },
  { label: "Collected Requests", key: "collectedRequests", icon: "♻" },
  { label: "Completed Requests", key: "completedRequests", icon: "✓" },
  { label: "Total Collected Waste", key: "totalWasteCollected", suffix: "kg", icon: "⚖" },
];

export default function OperatorDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
        const response = await fetch(apiUrl("/api/operator/dashboard"), {
          headers: { Authorization: `Bearer ${tokenData.token}` }, cache: "no-store",
        });
        const result = await response.json();
        if (response.status === 401) { router.replace("/login"); return; }
        if (response.status === 403) { router.replace("/access-denied"); return; }
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load dashboard.");
        if (active) setData(result.data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, [router]);

  const logout = async () => { await signOut(); router.replace("/login"); router.refresh(); };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Smart Waste Platform</p><p className="font-bold text-slate-900">Operator Workspace</p></div>
          <div className="flex items-center gap-3">
            <Link href="/operator/requests" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">My Assigned Requests</Link>
            <button onClick={logout} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign out</button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Overview</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Operator Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Manage your assigned waste collection work.</p>
        {loading ? <div className="mt-8 rounded-2xl border bg-white p-12 text-center text-slate-500">Loading your dashboard...</div> :
          error ? <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div> :
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((card) => <article key={card.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{card.label}</p><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">{card.icon}</span></div>
                <p className="mt-5 text-2xl font-bold text-slate-950">{data.statistics[card.key].toLocaleString()}{card.suffix ? ` ${card.suffix}` : ""}</p>
              </article>)}
            </section>
            <section className="mt-8 grid gap-5 xl:grid-cols-2">
              <article className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-bold text-slate-900">Waste Category Distribution</h2><p className="mt-1 text-sm text-slate-500">Estimated or recorded actual weight by category</p>
                {data.charts.categoryDistribution.length ? <div className="mt-5 space-y-4">{data.charts.categoryDistribution.map((item) => <div key={item._id}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="font-medium text-slate-700">{item._id}</span><span className="font-semibold text-slate-900">{item.weight.toFixed(2)} kg</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(item.weight / Math.max(...data.charts.categoryDistribution.map((entry) => entry.weight), 1) * 100, 100)}%` }} /></div></div>)}</div> : <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">No category data yet.</p>}
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-bold text-slate-900">Collection Statistics</h2><p className="mt-1 text-sm text-slate-500">Current status of your assigned requests</p>
                {data.charts.statusDistribution.length ? <div className="mt-5 grid grid-cols-2 gap-3">{data.charts.statusDistribution.map((item) => <div key={item._id} className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">{item._id.replaceAll("_", " ")}</p><p className="mt-2 text-2xl font-bold text-slate-900">{item.count}</p></div>)}</div> : <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">No assigned requests yet.</p>}
              </article>
            </section>
            <div className="mt-8"><Link href="/operator/requests" className="inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">View my assigned requests →</Link></div>
          </>}
      </div>
    </main>
  );
}
