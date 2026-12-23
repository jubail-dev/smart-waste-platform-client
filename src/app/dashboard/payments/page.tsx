"use client";

import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useEffect, useState } from "react";

type PaymentRecord = {
  _id: string;
  requestNumber: string;
  requestId: string | null;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: "UNPAID" | "PENDING" | "PAID" | "FAILED";
  paidAt: string | null;
  createdAt: string;
};

const statusStyles: Record<PaymentRecord["status"], string> = {
  PAID: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  FAILED: "bg-red-50 text-red-700 ring-red-600/20",
  UNPAID: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CustomerPaymentHistoryPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);

  useEffect(() => {
    const loadPayments = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", {
          credentials: "include",
        });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error("Please login again to view your payment history.");
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer/payments`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load payment history.");
        }
        setPayments(result.data || []);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Something went wrong while loading payments.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadPayments();
  }, []);

  const totalPaid = payments
    .filter((payment) => payment.status === "PAID")
    .reduce((total, payment) => total + payment.amount, 0);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Your account</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Payment History
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review your collection payments and transaction details.
          </p>
        </div>
        <Link
          href="/dashboard/requests"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          View My Requests
        </Link>
      </div>

      <section className="mt-7 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Transactions</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{payments.length}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-sm text-emerald-800">Total Amount Paid</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            ৳{totalPaid.toFixed(2)}
          </p>
        </div>
      </section>

      <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 className="font-bold text-slate-900">Your transactions</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading payment history...
          </div>
        ) : error ? (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl" aria-hidden="true">৳</div>
            <h3 className="mt-3 font-semibold text-slate-900">No payments yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Completed collection payments will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Request Number</th>
                  <th className="px-5 py-4 font-semibold">Transaction ID</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Method</th>
                  <th className="px-5 py-4 font-semibold">Payment Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {payment.requestNumber}
                    </td>
                    <td className="max-w-[180px] truncate px-5 py-4 font-mono text-xs text-slate-500" title={payment.transactionId || "Not available"}>
                      {payment.transactionId || "Not available"}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      ৳{payment.amount.toFixed(2)}
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-600">
                      {payment.paymentMethod}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(payment.paidAt || payment.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${statusStyles[payment.status]}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(payment)}
                        className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedPayment ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPayment(null); }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="transaction-details-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Transaction details</p>
                <h2 id="transaction-details-title" className="mt-1 text-xl font-bold text-slate-900">
                  {selectedPayment.requestNumber}
                </h2>
              </div>
              <button type="button" onClick={() => setSelectedPayment(null)} aria-label="Close" className="rounded-lg px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100">×</button>
            </div>
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Transaction ID</dt><dd className="break-all text-right font-mono text-xs text-slate-800">{selectedPayment.transactionId || "Not available"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Amount</dt><dd className="font-semibold text-slate-900">৳{selectedPayment.amount.toFixed(2)} {selectedPayment.currency?.toUpperCase() || ""}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Payment method</dt><dd className="capitalize text-slate-800">{selectedPayment.paymentMethod}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Payment date</dt><dd className="text-slate-800">{formatDate(selectedPayment.paidAt || selectedPayment.createdAt)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Status</dt><dd className="font-semibold text-slate-800">{selectedPayment.status}</dd></div>
            </dl>
            {selectedPayment.requestId ? (
              <Link
                href={`/dashboard/requests/${selectedPayment.requestId}`}
                className="mt-6 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                View related request →
              </Link>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}
