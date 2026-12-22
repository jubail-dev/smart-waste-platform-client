"use client";

import { notify } from "@/components/ui/toast-provider";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type RequestItem = {
  _id: string;
  requestNumber: string;
  customerDetails?: { name?: string; email?: string };
  pickupAddress: string;
  areaName: string;
  preferredPickupDate: string;
  preferredTimeSlot: string;
  items: { categoryName: string; estimatedWeightKg: number }[];
  status: string;
  estimatedFee: number;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const statuses = [
  "ALL",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

const initialPagination: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export default function OperatorRequestsPage() {
  const router = useRouter();
  const [items, setItems] = useState<RequestItem[]>([]);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("preferredPickupDate");
  const [sortOrder, setSortOrder] = useState("asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Could not load requests", error); }, [error]);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const tokenResponse = await fetch("/api/auth/token", {
          credentials: "include",
          cache: "no-store",
        });
        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error("Your login session could not be verified.");
        }

        const params = new URLSearchParams({
          status,
          search,
          sortBy,
          sortOrder,
          page: String(page),
          limit: String(limit),
        });

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/operator/requests?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${tokenData.token}` },
            cache: "no-store",
          }
        );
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
          throw new Error(result.message || "Failed to load requests.");
        }

        if (active) {
          setItems(result.data);
          setPagination(result.pagination || initialPagination);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [router, status, search, sortBy, sortOrder, page, limit, reloadVersion]);

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const updateStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const updateSort = (value: string) => {
    const [nextSortBy, nextSortOrder] = value.split(":");
    setSortBy(nextSortBy);
    setSortOrder(nextSortOrder);
    setPage(1);
  };

  const sortValue = `${sortBy}:${sortOrder}`;

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Operator Workspace
            </p>
            <h1 className="font-bold text-slate-900">My Assigned Requests</h1>
          </div>
          <Link
            href="/operator/dashboard"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-950">
            Assigned Collection Requests
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Only requests assigned to your operator account are displayed.
          </p>
        </div>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Find a request</h3>
              <p className="mt-1 text-xs text-slate-500">
                Search, filter and sort your assigned collection work.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              {pagination.total.toLocaleString()} total
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_190px_230px_130px]">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Search
              </span>
              <input
                value={search}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Request number, area or address"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Request status
              </span>
              <select
                value={status}
                onChange={(event) => updateStatus(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              >
                {statuses.map((value) => (
                  <option key={value} value={value}>
                    {value === "ALL" ? "All statuses" : value.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Sort requests
              </span>
              <select
                value={sortValue}
                onChange={(event) => updateSort(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              >
                <option value="preferredPickupDate:asc">Pickup date: earliest</option>
                <option value="preferredPickupDate:desc">Pickup date: latest</option>
                <option value="createdAt:desc">Recently added</option>
                <option value="createdAt:asc">Oldest requests</option>
                <option value="requestNumber:asc">Request number: A–Z</option>
                <option value="requestNumber:desc">Request number: Z–A</option>
                <option value="status:asc">Status: A–Z</option>
                <option value="status:desc">Status: Z–A</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Per page
              </span>
              <select
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>
        </section>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
            <p className="mt-3 text-sm font-medium">Loading assigned requests...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            <p className="font-semibold">Unable to load assigned requests</p>
            <p className="mt-1 text-sm">{error}</p>
            <button
              type="button"
              onClick={() => setReloadVersion((current) => current + 1)}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="font-semibold text-slate-800">No assigned requests found</p>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters. New assignments from Admin will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-950">{item.requestNumber}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.customerDetails?.name || "Customer"}
                      {item.customerDetails?.email ? ` · ${item.customerDetails.email}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    {item.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-slate-500">Pickup:</span>{" "}
                    <span className="font-medium text-slate-800">
                      {item.areaName}, {item.pickupAddress}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-500">Preferred date:</span>{" "}
                    <span className="font-medium text-slate-800">
                      {new Date(item.preferredPickupDate).toLocaleDateString()} · {item.preferredTimeSlot}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-500">Waste:</span>{" "}
                    <span className="font-medium text-slate-800">
                      {item.items.map((waste) => `${waste.categoryName} (${waste.estimatedWeightKg} kg)`).join(", ")}
                    </span>
                  </p>
                  <p>
                    <span className="text-slate-500">Estimated fee:</span>{" "}
                    <span className="font-semibold text-slate-900">
                      ৳{item.estimatedFee.toLocaleString()}
                    </span>
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <Link
                    href={`/operator/requests/${item._id}`}
                    className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    View request details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && pagination.total > 0 && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              Showing{" "}
              <span className="font-bold text-slate-900">
                {(pagination.page - 1) * pagination.limit + 1}
              </span>
              {" "}to{" "}
              <span className="font-bold text-slate-900">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>
              {" "}of{" "}
              <span className="font-bold text-slate-900">{pagination.total}</span>
              {" "}requests
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="min-w-24 text-center text-sm font-semibold text-slate-700">
                Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
