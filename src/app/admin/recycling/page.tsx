"use client";

import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type RecyclingRecord = {
  _id: string;
  categoryName: string;
  actualWeightKg: number;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenter?: string;
  notes?: string;
  processingStatus: "PENDING" | "PROCESSED";
  updatedAt: string;
  collectionRequest?: {
    _id: string;
    requestNumber: string;
    customer: string;
    pickupAddress: string;
    areaName: string;
    status: string;
    paymentStatus: string;
  } | null;
  customerDetails?: { name?: string; email?: string; phone?: string } | null;
};

type Summary = {
  totalRecords: number;
  pendingRecords: number;
  processedRecords: number;
  actualWeightKg: number;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
};

type Pagination = { page: number; limit: number; total: number; totalPages: number };

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/recycling-records`;
const emptySummary: Summary = {
  totalRecords: 0, pendingRecords: 0, processedRecords: 0,
  actualWeightKg: 0, recyclableWeightKg: 0, nonRecyclableWeightKg: 0,
};

function weight(value: number) {
  return `${Number(value || 0).toFixed(2)} kg`;
}

function statusStyle(status: string) {
  return status === "PROCESSED"
    ? "bg-emerald-50 text-emerald-700"
    : "bg-amber-50 text-amber-700";
}

export default function AdminRecyclingRecordsPage() {
  const [records, setRecords] = useState<RecyclingRecord[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sortBy, setSortBy] = useState<"updatedAt" | "categoryName" | "actualWeightKg" | "status">("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) throw new Error("Your login session could not be verified. Please sign in again.");
    return result.token as string;
  }, []);

  const loadRecords = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const query = new URLSearchParams({ page: String(page), limit: "10", search, status, sortBy, sortOrder });
      const response = await fetch(`${API_URL}?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load recycling records.");
      setRecords(result.data || []);
      setSummary(result.summary || emptySummary);
      setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 0 });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getToken, search, status, sortBy, sortOrder]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (active) await loadRecords(pagination.page);
    };
    void load();
    return () => { active = false; };
  }, [loadRecords, pagination.page]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Operations</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Recycling Records</h1>
            <p className="mt-2 text-sm text-slate-600">Review waste sorting and recycling information submitted by Operators.</p>
          </div>
          <Link href="/admin/requests" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">View Collection Requests</Link>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Total Records</p><p className="mt-2 text-3xl font-bold text-slate-950">{summary.totalRecords}</p></div>
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Pending</p><p className="mt-2 text-3xl font-bold text-amber-700">{summary.pendingRecords}</p></div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Processed</p><p className="mt-2 text-3xl font-bold text-emerald-700">{summary.processedRecords}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Actual Waste Collected</p><p className="mt-2 text-2xl font-bold text-slate-950">{weight(summary.actualWeightKg)}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Recyclable Waste</p><p className="mt-2 text-2xl font-bold text-emerald-700">{weight(summary.recyclableWeightKg)}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Non-recyclable Waste</p><p className="mt-2 text-2xl font-bold text-slate-800">{weight(summary.nonRecyclableWeightKg)}</p></div>
        </section>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-[1fr_180px_190px_150px]">
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Search request, category, center or notes..." className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500">
              <option value="ALL">All processing statuses</option><option value="PENDING">Pending</option><option value="PROCESSED">Processed</option>
            </select>
            <select value={sortBy} onChange={(event) => { setSortBy(event.target.value as typeof sortBy); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" aria-label="Sort recycling records by">
              <option value="updatedAt">Sort: Recently updated</option><option value="categoryName">Sort: Category</option><option value="actualWeightKg">Sort: Actual weight</option><option value="status">Sort: Processing status</option>
            </select>
            <button type="button" onClick={() => { setSortOrder((current) => current === "asc" ? "desc" : "asc"); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" aria-label={sortOrder === "asc" ? "Sort ascending" : "Sort descending"}>{sortOrder === "asc" ? "Ascending ↑" : "Descending ↓"}</button>
          </div>

          {loading ? <div className="p-14 text-center text-sm text-slate-500">Loading recycling records...</div>
          : records.length === 0 ? <div className="p-14 text-center"><p className="font-semibold text-slate-800">No recycling records found</p><p className="mt-1 text-sm text-slate-500">Records will appear after Operators save recycling information for paid requests.</p></div>
          : <div className="overflow-x-auto">
            <table className="w-full min-w-[1120px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>
                <th className="px-5 py-4">Request / Customer</th><th className="px-5 py-4">Waste Category</th><th className="px-5 py-4">Collected</th><th className="px-5 py-4">Recyclable</th><th className="px-5 py-4">Non-recyclable</th><th className="px-5 py-4">Recycling Center</th><th className="px-5 py-4">Processing</th><th className="px-5 py-4">Updated</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => <tr key={record._id} className="align-top hover:bg-slate-50/70">
                  <td className="px-5 py-4"><Link href="/admin/requests" className="font-semibold text-emerald-700 hover:underline">{record.collectionRequest?.requestNumber || "Request unavailable"}</Link><p className="mt-1 text-slate-700">{record.customerDetails?.name || record.customerDetails?.email || "Customer"}</p><p className="text-xs text-slate-500">{record.customerDetails?.email || ""}</p><p className="mt-1 max-w-[190px] text-xs text-slate-500">{record.collectionRequest?.areaName || ""}</p></td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{record.categoryName}</td>
                  <td className="px-5 py-4 font-semibold text-slate-900">{weight(record.actualWeightKg)}</td>
                  <td className="px-5 py-4 font-semibold text-emerald-700">{weight(record.recyclableWeightKg)}</td>
                  <td className="px-5 py-4 text-slate-700">{weight(record.nonRecyclableWeightKg)}</td>
                  <td className="px-5 py-4 text-slate-700">{record.recyclingCenter || "Not selected"}{record.notes && <p className="mt-1 max-w-[220px] whitespace-normal text-xs text-slate-500">Notes: {record.notes}</p>}</td>
                  <td className="px-5 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(record.processingStatus)}`}>{record.processingStatus}</span></td>
                  <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500">{record.updatedAt ? new Date(record.updatedAt).toLocaleString() : "—"}</td>
                </tr>)}
              </tbody>
            </table>
          </div>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">Page {pagination.page} of {Math.max(1, pagination.totalPages)} · {pagination.total} records</p>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1 || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Previous</button>
              <button disabled={pagination.page >= pagination.totalPages || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Next</button>
            </div>
          </footer>
        </section>
        <p className="mt-4 text-xs text-slate-500">Recycling records are read-only for Admin. Operators remain responsible for submitting and updating processing details.</p>
      </div>
    </main>
  );
}
