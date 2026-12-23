"use client";

import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type PaymentRecord = {
  _id: string;
  customer: string;
  customerDetails?: { name?: string; email?: string; phone?: string } | null;
  requestNumber: string;
  requestId: string | null;
  transactionReference: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: "UNPAID" | "PENDING" | "PAID" | "FAILED";
  paidAt: string | null;
  createdAt: string;
  collectionRequest?: { status?: string; paymentStatus?: string } | null;
};

type Summary = {
  totalTransactions: number;
  paidTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  totalPaid: number;
};

type Pagination = { page: number; limit: number; total: number; totalPages: number };

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/payments`;
const emptySummary: Summary = { totalTransactions: 0, paidTransactions: 0, pendingTransactions: 0, failedTransactions: 0, totalPaid: 0 };

const statusStyles: Record<PaymentRecord["status"], string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
  UNPAID: "bg-slate-100 text-slate-600",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) throw new Error("Your login session could not be verified. Please sign in again.");
    return result.token as string;
  }, []);

  const loadPayments = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const query = new URLSearchParams({ page: String(page), limit: "10", search, status });
      const response = await fetch(`${API_URL}?${query}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load payment transactions.");
      setPayments(result.data || []);
      setSummary(result.summary || emptySummary);
      setPagination(result.pagination || { page, limit: 10, total: 0, totalPages: 0 });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getToken, search, status]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (active) await loadPayments(pagination.page);
    };
    void load();
    return () => { active = false; };
  }, [loadPayments, pagination.page]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Finance</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Payment Transactions</h1>
            <p className="mt-2 text-sm text-slate-600">Review customer payments and verified Stripe transaction records.</p>
          </div>
          <Link href="/admin/requests" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">View Collection Requests</Link>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Total Transactions</p><p className="mt-2 text-3xl font-bold text-slate-950">{summary.totalTransactions}</p></div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Verified Payments</p><p className="mt-2 text-3xl font-bold text-emerald-700">{summary.paidTransactions}</p></div>
          <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Failed Payments</p><p className="mt-2 text-3xl font-bold text-red-700">{summary.failedTransactions}</p></div>
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Pending Payments</p><p className="mt-2 text-3xl font-bold text-amber-700">{summary.pendingTransactions}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Total Revenue (Paid)</p><p className="mt-2 text-3xl font-bold text-slate-950">৳{Number(summary.totalPaid || 0).toFixed(2)}</p></div>
        </section>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-[1fr_220px]">
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Search request, customer or transaction ID..." className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500">
              <option value="ALL">All payment statuses</option><option value="PAID">Paid</option><option value="PENDING">Pending</option><option value="FAILED">Failed</option><option value="UNPAID">Unpaid</option>
            </select>
          </div>

          {loading ? <div className="p-14 text-center text-sm text-slate-500">Loading payment transactions...</div>
          : payments.length === 0 ? <div className="p-14 text-center"><div className="text-4xl" aria-hidden="true">৳</div><p className="mt-3 font-semibold text-slate-800">No payment transactions found</p><p className="mt-1 text-sm text-slate-500">Customer payment attempts will appear here.</p></div>
          : <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>
                <th className="px-5 py-4">Request Number</th><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Transaction ID</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Method</th><th className="px-5 py-4">Payment Date</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Details</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => <tr key={payment._id} className="align-top hover:bg-slate-50/70">
                  <td className="px-5 py-4"><Link href={payment.requestId ? "/admin/requests" : "/admin/requests"} className="font-semibold text-emerald-700 hover:underline">{payment.requestNumber}</Link><p className="mt-1 text-xs text-slate-500">Request status: {payment.collectionRequest?.status || "Unavailable"}</p></td>
                  <td className="px-5 py-4"><p className="font-medium text-slate-800">{payment.customerDetails?.name || "Customer"}</p><p className="text-xs text-slate-500">{payment.customerDetails?.email || ""}</p></td>
                  <td className="max-w-[200px] truncate px-5 py-4 font-mono text-xs text-slate-500" title={payment.transactionReference || "Not available"}>{payment.transactionReference || "Not available"}</td>
                  <td className="px-5 py-4 font-semibold text-slate-900">৳{Number(payment.amount || 0).toFixed(2)} <span className="text-xs font-normal uppercase text-slate-400">{payment.currency || "bdt"}</span></td>
                  <td className="px-5 py-4 capitalize text-slate-600">{payment.paymentMethod || "—"}</td>
                  <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-600">{formatDate(payment.paidAt || payment.createdAt)}</td>
                  <td className="px-5 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[payment.status]}`}>{payment.status}</span></td>
                  <td className="px-5 py-4 text-right">{payment.requestId ? <Link href="/admin/requests" className="font-semibold text-emerald-700 hover:underline">View</Link> : <span className="text-slate-400">—</span>}</td>
                </tr>)}
              </tbody>
            </table>
          </div>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">Page {pagination.page} of {Math.max(1, pagination.totalPages)} · {pagination.total} transactions</p>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1 || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Previous</button>
              <button disabled={pagination.page >= pagination.totalPages || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Next</button>
            </div>
          </footer>
        </section>
        <p className="mt-4 text-xs text-slate-500">Only successful, gateway-verified PAID transactions contribute to total revenue. Payment status is displayed separately from collection request status.</p>
      </div>
    </main>
  );
}
