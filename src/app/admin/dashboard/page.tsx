"use client";

import { notify } from "@/components/ui/toast-provider";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";

type Statistics = {
  totalCustomers: number;
  totalOperators: number;
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollected: number;
  totalRecycledWaste: number;
  totalRevenue: number;
};

type MonthlyPoint = { _id: string; count?: number; total?: number };
type AreaCollectionPoint = { _id: string; totalWeight: number; requestCount: number };
type RecyclingCenterPerformancePoint = {
  _id: string;
  totalActualWeight: number;
  totalRecyclableWeight: number;
  totalNonRecyclableWeight: number;
  totalRecords: number;
  processedRecords: number;
};
type CategoryPoint = { _id: string; weight: number; count: number };
type StatusPoint = { _id: string; count: number };
type RecyclingPoint = { name: string; weight: number };

type DashboardData = {
  statistics: Statistics;
  charts: {
    monthlyRequests: MonthlyPoint[];
    monthlyWasteCollection: MonthlyPoint[];
    areaWiseCollection: AreaCollectionPoint[];
    recyclingCenterPerformance: RecyclingCenterPerformancePoint[];
    monthlyRevenue: MonthlyPoint[];
    categoryDistribution: CategoryPoint[];
    recycling: RecyclingPoint[];
    statusDistribution: StatusPoint[];
  };
};

const emptyDashboard: DashboardData = {
  statistics: {
    totalCustomers: 0,
    totalOperators: 0,
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedRequests: 0,
    totalWasteCollected: 0,
    totalRecycledWaste: 0,
    totalRevenue: 0,
  },
  charts: {
    monthlyRequests: [],
    monthlyWasteCollection: [],
    areaWiseCollection: [],
    recyclingCenterPerformance: [],
    monthlyRevenue: [],
    categoryDistribution: [],
    recycling: [],
    statusDistribution: [],
  },
};

const statCards: {
  label: string;
  key: keyof Statistics;
  icon: string;
  format?: "weight" | "currency";
  accent: string;
}[] = [
  { label: "Total Customers", key: "totalCustomers", icon: "♙", accent: "bg-sky-50 text-sky-700" },
  { label: "Total Operators", key: "totalOperators", icon: "♧", accent: "bg-violet-50 text-violet-700" },
  { label: "Collection Requests", key: "totalRequests", icon: "▤", accent: "bg-blue-50 text-blue-700" },
  { label: "Pending Requests", key: "pendingRequests", icon: "◷", accent: "bg-amber-50 text-amber-700" },
  { label: "Scheduled Pickups", key: "scheduledPickups", icon: "▦", accent: "bg-indigo-50 text-indigo-700" },
  { label: "Completed Requests", key: "completedRequests", icon: "✓", accent: "bg-emerald-50 text-emerald-700" },
  { label: "Total Waste Collected", key: "totalWasteCollected", icon: "♻", format: "weight", accent: "bg-teal-50 text-teal-700" },
  { label: "Total Recycled Waste", key: "totalRecycledWaste", icon: "↻", format: "weight", accent: "bg-green-50 text-green-700" },
  { label: "Total Revenue", key: "totalRevenue", icon: "৳", format: "currency", accent: "bg-orange-50 text-orange-700" },
];

function monthLabel(value: string) {
  const [year, month] = value.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en", {
    month: "short",
  });
}

function BarChart({
  title,
  subtitle,
  data,
  valueKey,
  color,
  formatter,
}: {
  title: string;
  subtitle: string;
  data: MonthlyPoint[];
  valueKey: "count" | "total";
  color: string;
  formatter?: (value: number) => string;
}) {
  const max = Math.max(...data.map((item) => item[valueKey] ?? 0), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {data.length === 0 ? (
        <div className="mt-8 flex h-44 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
          No data available yet
        </div>
      ) : (
        <div className="mt-7 flex h-48 items-end gap-3 border-b border-slate-100 px-1">
          {data.map((item) => {
            const value = item[valueKey] ?? 0;
            const height = Math.max((value / max) * 100, value > 0 ? 5 : 0);
            return (
              <div key={item._id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-semibold text-slate-600 sm:text-xs">
                  {formatter ? formatter(value) : value}
                </span>
                <div className="flex h-[72%] w-full items-end">
                  <div
                    className={`w-full rounded-t-md ${color}`}
                    style={{ height: `${height}%` }}
                    title={String(value)}
                  />
                </div>
                <span className="text-xs text-slate-500">{monthLabel(item._id)}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function DistributionList({
  title,
  subtitle,
  items,
  label,
  value,
  suffix = "",
}: {
  title: string;
  subtitle: string;
  items: { label: string; value: number }[];
  label: string;
  value: string;
  suffix?: string;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      {items.length === 0 ? (
        <div className="mt-8 flex h-36 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
          No data available yet
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {items.map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="truncate font-medium text-slate-700">{item.label}</span>
                <span className="shrink-0 font-semibold text-slate-900">
                  {item.value.toLocaleString()} {suffix}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${(item.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", {
          credentials: "include",
          cache: "no-store",
        });
        if (!tokenResponse.ok) throw new Error("Could not verify your login session.");

        const tokenData = await tokenResponse.json();
        if (!tokenData.token) throw new Error("Authentication token is missing.");

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/dashboard`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });
        const result = await response.json();

        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (response.status === 403) {
          router.replace("/access-denied");
          return;
        }
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load admin dashboard.");
        }

        if (active) setDashboard(result.data);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, [router]);

  const recyclingItems = useMemo(
    () => dashboard.charts.recycling.map((item) => ({ label: item.name, value: item.weight })),
    [dashboard.charts.recycling]
  );

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-2xl text-white">♻</div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Smart Waste Platform</p>
              <p className="font-bold text-slate-900">Administration</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Overview</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Monitor collection activity, operators, recycling, and platform revenue.</p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
            <p className="mt-4 text-sm font-medium text-slate-600">Loading dashboard analytics...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-800">Unable to load dashboard</h2>
            <p className="mt-2 text-sm text-red-700">{error}</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">
              Try again
            </button>
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {statCards.map((card) => {
                const value = dashboard.statistics[card.key];
                const formatted = card.format === "currency"
                  ? `৳ ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
                  : card.format === "weight"
                    ? `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} kg`
                    : value.toLocaleString();

                return (
                  <article key={card.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">{card.label}</p>
                      <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${card.accent}`}>{card.icon}</span>
                    </div>
                    <p className="mt-5 text-2xl font-bold tracking-tight text-slate-950">{formatted}</p>
                  </article>
                );
              })}
            </section>

            <section className="mt-8 grid gap-5 xl:grid-cols-3">
              <BarChart
                title="Monthly Collection Requests"
                subtitle="Requests created during the last six months"
                data={dashboard.charts.monthlyRequests ?? []}
                valueKey="count"
                color="bg-emerald-500"
              />
              <BarChart
                title="Monthly Waste Collection"
                subtitle="Actual waste collected during the last six months"
                data={dashboard.charts.monthlyWasteCollection ?? []}
                valueKey="total"
                color="bg-teal-500"
                formatter={(value) => `${value.toLocaleString()} kg`}
              />
              <BarChart
                title="Monthly Revenue"
                subtitle="Successful payments during the last six months"
                data={dashboard.charts.monthlyRevenue ?? []}
                valueKey="total"
                color="bg-sky-500"
                formatter={(value) => `৳${value.toLocaleString()}`}
              />
            </section>

            <section className="mt-5">
              <DistributionList
                title="Area-wise Collection Statistics"
                subtitle="Actual waste collected and completed collection requests by area"
                items={dashboard.charts.areaWiseCollection.map((item) => ({
                  label: `${item._id} (${item.requestCount} requests)`,
                  value: item.totalWeight,
                }))}
                label="Collection area"
                value="Actual collected weight"
                suffix="kg"
              />
            </section>

            <section className="mt-5">
              <DistributionList
                title="Recycling Center Performance"
                subtitle="Actual, recyclable and non-recyclable waste processed by each center"
                items={dashboard.charts.recyclingCenterPerformance.flatMap((item) => [
                  { label: `${item._id} — Recyclable`, value: item.totalRecyclableWeight },
                  { label: `${item._id} — Non-recyclable`, value: item.totalNonRecyclableWeight },
                ])}
                label="Recycling center"
                value="Recorded weight"
                suffix="kg"
              />
              {dashboard.charts.recyclingCenterPerformance.length > 0 && (
                <p className="mt-3 text-xs text-slate-500">
                  {dashboard.charts.recyclingCenterPerformance.reduce((sum, item) => sum + item.processedRecords, 0)} of {dashboard.charts.recyclingCenterPerformance.reduce((sum, item) => sum + item.totalRecords, 0)} records marked as processed.
                </p>
              )}
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-2">
              <DistributionList
                title="Waste Category Distribution"
                subtitle="Waste weight recorded by category"
                items={dashboard.charts.categoryDistribution.map((item) => ({
                  label: item._id || "Uncategorized",
                  value: item.weight,
                }))}
                label="Category"
                value="Weight"
                suffix="kg"
              />
              <DistributionList
                title="Recycled vs Non-Recycled Waste"
                subtitle="Recorded waste processing quantities"
                items={recyclingItems}
                label="Processing type"
                value="Weight"
                suffix="kg"
              />
            </section>

            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-bold text-slate-900">Collection Request Status</h2>
              <p className="mt-1 text-sm text-slate-500">Current distribution across all request statuses</p>
              {dashboard.charts.statusDistribution.length === 0 ? (
                <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No collection requests yet</div>
              ) : (
                <div className="mt-6 flex flex-wrap gap-3">
                  {dashboard.charts.statusDistribution.map((item) => (
                    <div key={item._id} className="min-w-28 flex-1 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item._id.replaceAll("_", " ")}</p>
                      <p className="mt-2 text-2xl font-bold text-slate-900">{item.count.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
