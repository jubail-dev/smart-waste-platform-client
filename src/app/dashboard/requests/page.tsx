"use client";

import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type CollectionRequest = {
  _id: string;
  requestNumber: string;
  areaName: string;
  pickupAddress: string;
  preferredPickupDate: string;
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee: number | null;
  createdAt: string;
};

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-blue-50 text-blue-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  SCHEDULED: "bg-violet-50 text-violet-700",
  COLLECTED: "bg-cyan-50 text-cyan-700",
  AWAITING_PAYMENT: "bg-amber-50 text-amber-700",
  PAID: "bg-indigo-50 text-indigo-700",
  COMPLETED: "bg-green-50 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const requestStatuses = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  useEffect(() => {
    if (error) notify("error", "Something needs attention", error);
  }, [error]);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", {
          credentials: "include",
        });
        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error("Please login again to view your requests.");
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer/requests`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load your requests.");
        }

        setRequests(result.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return requests
      .filter((request) => {
        const matchesSearch =
          !normalizedSearch ||
          request.requestNumber.toLowerCase().includes(normalizedSearch) ||
          request.areaName.toLowerCase().includes(normalizedSearch) ||
          request.pickupAddress.toLowerCase().includes(normalizedSearch);

        const matchesStatus =
          statusFilter === "ALL" || request.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((first, second) => {
        const firstDate = new Date(first.createdAt).getTime();
        const secondDate = new Date(second.createdAt).getTime();
        return sortOrder === "newest"
          ? secondDate - firstDate
          : firstDate - secondDate;
      });
  }, [requests, searchTerm, statusFilter, sortOrder]);

  const hasActiveFilters =
    searchTerm.trim().length > 0 || statusFilter !== "ALL";

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setSortOrder("newest");
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Customer Portal</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">My Collection Requests</h1>
          <p className="mt-2 text-sm text-gray-600">View, search and track all your waste collection requests.</p>
        </div>
        <Link href="/dashboard/request-pickup" className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700">
          + New Pickup Request
        </Link>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm text-gray-600">Loading your requests...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-gray-800">No collection requests yet</p>
          <p className="mt-2 text-sm text-gray-500">Your submitted pickup requests will appear here.</p>
          <Link href="/dashboard/request-pickup" className="mt-5 inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">Create your first request</Link>
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-gray-900">Find a request</h2>
                <p className="mt-1 text-xs text-gray-500">Search by request number, area or pickup address.</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                {filteredRequests.length} of {requests.length} requests
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(190px,1fr)_minmax(190px,1fr)]">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">Search requests</span>
                <div className="relative">
                  <svg viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true">
                    <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                    <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="e.g. SWR-123 or Savar"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">Filter by status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                >
                  <option value="ALL">All statuses</option>
                  {requestStatuses.map((status) => (
                    <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">Sort by request date</span>
                <select
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value as "newest" | "oldest")}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </label>
            </div>

            {hasActiveFilters ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">Showing results matching your search and filters.</p>
                <button type="button" onClick={resetFilters} className="text-xs font-bold text-emerald-700 transition hover:text-emerald-800 hover:underline">
                  Clear search & filters
                </button>
              </div>
            ) : null}
          </section>

          {filteredRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                  <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <p className="mt-4 font-bold text-gray-900">No matching requests found</p>
              <p className="mt-1 text-sm text-gray-500">Try another request number or choose a different status.</p>
              <button type="button" onClick={resetFilters} className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Request ID</th>
                      <th className="px-6 py-4 font-semibold">Area</th>
                      <th className="px-6 py-4 font-semibold">Pickup Date</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Final Fee</th>
                      <th className="px-6 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredRequests.map((request) => (
                      <tr key={request._id} className="transition hover:bg-emerald-50/40">
                        <td className="px-6 py-4 font-semibold text-gray-900">{request.requestNumber}</td>
                        <td className="px-6 py-4 text-gray-600">{request.areaName || "—"}</td>
                        <td className="px-6 py-4 text-gray-600">{new Date(request.preferredPickupDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4"><span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[request.status] || "bg-gray-100 text-gray-700"}`}>{request.status.replaceAll("_", " ")}</span></td>
                        <td className="px-6 py-4 font-semibold text-gray-800">{request.finalFee == null ? "Not calculated" : `৳${request.finalFee.toFixed(2)}`}</td>
                        <td className="px-6 py-4 text-right"><Link href={`/dashboard/requests/${request._id}`} className="font-semibold text-emerald-700 hover:text-emerald-800">View Details →</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
