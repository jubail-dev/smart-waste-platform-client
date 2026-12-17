"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type RequestItem = { _id: string; requestNumber: string; customerDetails?: { name?: string; email?: string }; pickupAddress: string; areaName: string; preferredPickupDate: string; preferredTimeSlot: string; items: { categoryName: string; estimatedWeightKg: number }[]; status: string; estimatedFee: number };
const statuses = ["ALL", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

export default function OperatorRequestsPage() {
  const router = useRouter();
  const [items, setItems] = useState<RequestItem[]>([]);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true); setError("");
      try {
        const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
        const params = new URLSearchParams({ status, search });
        const response = await fetch(`http://localhost:5000/api/operator/requests?${params}`, { headers: { Authorization: `Bearer ${tokenData.token}` }, cache: "no-store" });
        const result = await response.json();
        if (response.status === 401) { router.replace("/login"); return; }
        if (response.status === 403) { router.replace("/access-denied"); return; }
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load requests.");
        if (active) setItems(result.data);
      } catch (err) { if (active) setError(err instanceof Error ? err.message : "Something went wrong."); }
      finally { if (active) setLoading(false); }
    };
    load(); return () => { active = false; };
  }, [router, status, search]);

  return <main className="min-h-screen bg-slate-50">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Operator Workspace</p><h1 className="font-bold text-slate-900">My Assigned Requests</h1></div><Link href="/operator/dashboard" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">← Dashboard</Link></div></header>
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6"><h2 className="text-2xl font-bold text-slate-950">Assigned Collection Requests</h2><p className="mt-1 text-sm text-slate-600">Only requests assigned to your operator account are displayed.</p></div>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search request number, area or address" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500" /><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">{statuses.map((value) => <option key={value} value={value}>{value === "ALL" ? "All statuses" : value.replaceAll("_", " ")}</option>)}</select></div>
      {loading ? <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">Loading assigned requests...</div> : error ? <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div> : items.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center"><p className="font-semibold text-slate-800">No assigned requests found</p><p className="mt-2 text-sm text-slate-500">New assignments from Admin will appear here.</p></div> :
        <div className="space-y-4">{items.map((item) => <article key={item._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold text-slate-950">{item.requestNumber}</p><p className="mt-1 text-sm text-slate-600">{item.customerDetails?.name || "Customer"} · {item.customerDetails?.email || ""}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{item.status}</span></div>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><p><span className="text-slate-500">Pickup:</span> <span className="font-medium text-slate-800">{item.areaName}, {item.pickupAddress}</span></p><p><span className="text-slate-500">Date:</span> <span className="font-medium text-slate-800">{new Date(item.preferredPickupDate).toLocaleDateString()} · {item.preferredTimeSlot}</span></p><p><span className="text-slate-500">Waste:</span> <span className="font-medium text-slate-800">{item.items.map((waste) => `${waste.categoryName} (${waste.estimatedWeightKg} kg)`).join(", ")}</span></p><p><span className="text-slate-500">Estimated fee:</span> <span className="font-semibold text-slate-900">৳{item.estimatedFee.toLocaleString()}</span></p></div>
          <div className="mt-5 border-t border-slate-100 pt-4"><Link href={`/operator/requests/${item._id}`} className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">View request details</Link></div>
        </article>)}</div>}
    </div>
  </main>;
}
