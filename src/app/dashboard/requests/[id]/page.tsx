"use client";


import { confirmAction, notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type RequestItem = {
  _id: string;
  categoryName: string;
  estimatedWeightKg: number;
  actualWeightKg?: number | null;
  pricePerKg: number;
  description?: string;
};

type CollectionRequest = {
  _id: string;
  requestNumber: string;
  items: RequestItem[];
  areaName: string;
  pickupAddress: string;
  preferredPickupDate: string;
  preferredTimeSlot: string;
  scheduledPickupDate?: string | null;
  scheduledTimeSlot?: string;
  additionalInstructions?: string;
  collectionNotes?: string;
  status: string;
  statusHistory?: { status: string; changedAt: string; note?: string }[];
  createdAt?: string;
  updatedAt?: string;
  paymentStatus: string;
  assignedOperator?: string | null;
  assignedOperatorDetails?: { name?: string; email?: string; phone?: string } | null;
  estimatedFee: number;
  finalFee: number | null;
  recycling?: { categoryName: string; actualWeightKg: number; recyclableWeightKg: number; nonRecyclableWeightKg: number; recyclingCenter?: string; notes?: string; processingStatus: "PENDING" | "PROCESSED" }[];
};

export default function CustomerRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const loadRequest = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", { credentials: "include" });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) throw new Error("Please login again.");

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer/requests/${params.id}`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load request details.");
        setRequest(result.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };
    if (params.id) loadRequest();
  }, [params.id]);

  const handleCancelRequest = async () => {
    if (!request || !["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) return;
    const confirmed = await confirmAction(
      "Your collection request will be cancelled. This action cannot be undone. Do you want to continue?",
      {
        title: "Cancel collection request?",
        confirmLabel: "Yes, cancel request",
        cancelLabel: "Keep request",
        danger: true,
      },
    );
    if (!confirmed) return;

    try {
      setCancelling(true);
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) throw new Error("Please login again.");

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer/requests/${request._id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to cancel this request.");

      setRequest((current) => current ? { ...current, status: "CANCELLED" } : current);
      notify("success", "Request cancelled", "Your collection request has been cancelled successfully.");
    } catch (cancelError) {
      notify("error", "Cancellation failed", cancelError instanceof Error ? cancelError.message : "Something went wrong.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayment = async () => {
    if (!request) return;
    try {
      setPaying(true);
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) throw new Error("Please login again.");

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer/requests/${request._id}/pay`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.checkoutUrl) {
        throw new Error(result.message || "Unable to start payment.");
      }
      window.location.href = result.data.checkoutUrl;
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Payment could not be started.");
      setPaying(false);
    }
  };

  if (loading) return <div className="rounded-2xl border bg-white p-12 text-center text-gray-600">Loading request details...</div>;
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}<div className="mt-4"><Link href="/dashboard/requests" className="font-semibold underline">Back to My Requests</Link></div></div>;
  if (!request) return null;

  const timelineEntries = request.statusHistory?.length
    ? request.statusHistory[0].status === "REQUESTED"
      ? request.statusHistory
      : [
          {
            status: "REQUESTED",
            changedAt: request.createdAt || request.statusHistory[0].changedAt,
            note: "Request submitted. Earlier status changes may not be available for this older request.",
          },
          ...request.statusHistory,
        ]
    : [];

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/dashboard/requests" className="text-sm font-semibold text-emerald-700 hover:underline">← Back to My Requests</Link>
      <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-700">Collection Request</p>
            <h1 className="mt-2 text-2xl font-bold text-gray-900">{request.requestNumber}</h1>
            <p className="mt-2 text-sm text-gray-500">Preferred pickup {new Date(request.preferredPickupDate).toLocaleDateString()}</p>
          </div>
          <span className="rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700">{request.status.replaceAll("_", " ")}</span>
        </div>

        <section className="mt-7 rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/60 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Request journey</p>
              <h2 className="mt-1 text-lg font-bold text-gray-900">Status Timeline</h2>
              <p className="mt-1 text-sm text-gray-500">Track every recorded update to your collection request.</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
              {timelineEntries.length} updates
            </span>
          </div>

          {timelineEntries.length ? (
            <ol className="mt-6 space-y-5">
              {timelineEntries.map((entry, index) => {
                const isLatest = index === timelineEntries.length - 1;
                return (
                  <li key={`${entry.status}-${entry.changedAt}-${index}`} className="relative flex gap-4">
                    {index !== timelineEntries.length - 1 ? (
                      <span className="absolute left-[13px] top-8 h-[calc(100%+0.5rem)] w-px bg-emerald-200" aria-hidden="true" />
                    ) : null}
                    <span className={`relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${isLatest ? "bg-emerald-600 text-white ring-4 ring-emerald-100" : "border-2 border-emerald-300 bg-white text-emerald-700"}`}>
                      {isLatest ? "✓" : <span className="h-2 w-2 rounded-full bg-current" />}
                    </span>
                    <div className="min-w-0 flex-1 pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-gray-900">{entry.status.replaceAll("_", " ")}</p>
                        {isLatest ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Latest</span> : null}
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(entry.changedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                      </p>
                      {entry.note ? <p className="mt-1 text-sm text-gray-600">{entry.note}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-emerald-200 bg-white/80 p-4">
              <p className="font-semibold text-gray-800">Request submitted</p>
              <p className="mt-1 text-sm text-gray-500">
                {request.createdAt ? new Date(request.createdAt).toLocaleString() : "Submission date unavailable"}
              </p>
              <p className="mt-3 text-sm text-gray-600">
                Current status: <strong>{request.status.replaceAll("_", " ")}</strong>. Detailed history is available for status changes recorded from the timeline feature onward.
              </p>
            </div>
          )}
        </section>

        <div className="mt-8 grid gap-5 border-y border-gray-100 py-6 sm:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Collection Area</p><p className="mt-2 font-semibold text-gray-800">{request.areaName}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Pickup Address</p><p className="mt-2 font-semibold text-gray-800">{request.pickupAddress}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Preferred Pickup</p><p className="mt-2 font-semibold text-gray-800">{new Date(request.preferredPickupDate).toLocaleDateString()} · {request.preferredTimeSlot}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Scheduled Pickup</p><p className="mt-2 font-semibold text-gray-800">{request.scheduledPickupDate ? `${new Date(request.scheduledPickupDate).toLocaleDateString()} · ${request.scheduledTimeSlot || ""}` : "Not scheduled yet"}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Assigned Operator</p><p className="mt-2 font-semibold text-gray-800">{request.assignedOperatorDetails?.name || "Not assigned yet"}</p>{request.assignedOperatorDetails?.phone ? <p className="mt-0.5 text-sm text-gray-600">{request.assignedOperatorDetails.phone}</p> : null}{request.assignedOperatorDetails?.email ? <p className="mt-0.5 text-sm text-gray-600">{request.assignedOperatorDetails.email}</p> : null}</div>
        </div>

        <section className="mt-7">
          <h2 className="text-lg font-bold text-gray-900">Waste Items</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500"><tr><th className="px-4 py-3">Category</th><th className="px-4 py-3">Estimated</th><th className="px-4 py-3">Actual</th><th className="px-4 py-3">Rate</th></tr></thead>
              <tbody className="divide-y divide-gray-100">{request.items.map((item) => <tr key={item._id}><td className="px-4 py-3 font-medium text-gray-800">{item.categoryName}</td><td className="px-4 py-3">{item.estimatedWeightKg} kg</td><td className="px-4 py-3">{item.actualWeightKg == null ? "—" : `${item.actualWeightKg} kg`}</td><td className="px-4 py-3">৳{item.pricePerKg}/kg</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <div className="mt-7 grid gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2">
          <div><p className="text-sm text-gray-500">Estimated Fee</p><p className="mt-1 text-xl font-bold text-gray-800">৳{request.estimatedFee.toFixed(2)}</p></div>
          <div><p className="text-sm text-gray-500">Final Fee</p><p className="mt-1 text-xl font-bold text-emerald-700">{request.finalFee == null ? "Not calculated" : `৳${request.finalFee.toFixed(2)}`}</p></div>
          <div><p className="text-sm text-gray-500">Payment Status</p><p className="mt-1 font-semibold text-gray-800">{request.paymentStatus}</p></div>
          <div><p className="text-sm text-gray-500">Collection Notes</p><p className="mt-1 text-gray-700">{request.collectionNotes || "No collection notes yet."}</p></div>
        </div>

        {request.recycling?.length ? (
          <section className="mt-7">
            <h2 className="text-lg font-bold text-gray-900">Recycling Information</h2>
            <div className="mt-4 space-y-3">
              {request.recycling.map((record, index) => (
                <div key={index} className="rounded-xl border border-gray-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-gray-900">{record.categoryName}</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${record.processingStatus === "PROCESSED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{record.processingStatus}</span>
                  </div>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                    <p className="text-gray-600">Collected: <strong className="text-gray-900">{record.actualWeightKg} kg</strong></p>
                    <p className="text-gray-600">Recyclable: <strong className="text-emerald-700">{record.recyclableWeightKg} kg</strong></p>
                    <p className="text-gray-600">Non-recyclable: <strong className="text-gray-900">{record.nonRecyclableWeightKg} kg</strong></p>
                  </div>
                  {record.recyclingCenter ? <p className="mt-3 text-sm text-gray-600">Recycling center: <strong className="text-gray-900">{record.recyclingCenter}</strong></p> : null}
                  {record.notes ? <p className="mt-2 text-sm text-gray-600">Notes: {record.notes}</p> : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status) && (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5">
            <div>
              <p className="font-bold text-red-900">Need to cancel this request?</p>
              <p className="mt-1 text-sm text-red-800">You can cancel while the request is awaiting approval or pickup.</p>
            </div>
            <button type="button" onClick={handleCancelRequest} disabled={cancelling} className="rounded-xl border border-red-300 bg-white px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60">
              {cancelling ? "Cancelling..." : "Cancel Request"}
            </button>
          </div>
        )}

        {request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID" && (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div><p className="font-bold text-emerald-900">Payment is ready</p><p className="mt-1 text-sm text-emerald-800">Pay the final collection fee securely using Stripe.</p></div>
            <button type="button" onClick={handlePayment} disabled={paying} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">{paying ? "Redirecting..." : `Pay ৳${request.finalFee?.toFixed(2)} Now`}</button>
          </div>
        )}
      </div>
    </div>
  );
}
