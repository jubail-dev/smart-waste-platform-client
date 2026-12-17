"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

type WasteItem = {
  _id: string;
  categoryName: string;
  pricePerKg: number;
  estimatedWeightKg: number;
  actualWeightKg?: number | null;
  description?: string;
  wasteImage?: string;
};

type RequestDetails = {
  _id: string;
  requestNumber: string;
  customerDetails?: { name?: string; email?: string; phone?: string } | null;
  pickupAddress: string;
  areaName: string;
  preferredPickupDate: string;
  preferredTimeSlot: string;
  scheduledPickupDate?: string | null;
  scheduledTimeSlot?: string;
  additionalInstructions?: string;
  items: WasteItem[];
  estimatedFee: number;
  finalFee?: number | null;
  status: string;
  paymentStatus: string;
  collectionProofImage?: string;
  collectionNotes?: string;
  collectionDate?: string | null;
  recycling?: { categoryName: string; actualWeightKg: number; recyclableWeightKg: number; nonRecyclableWeightKg: number; processingStatus: string }[];
};

export default function OperatorRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
        const response = await fetch(`http://localhost:5000/api/operator/requests/${encodeURIComponent(params.id)}`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });
        const result = await response.json();
        if (response.status === 401) { router.replace("/login"); return; }
        if (response.status === 403) { router.replace("/access-denied"); return; }
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load request details.");
        if (active) setRequest(result.data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (active) setLoading(false);
      }
    };
    if (params.id) load();
    return () => { active = false; };
  }, [params.id, router]);

  const formatDate = (value?: string | null) => value ? new Date(value).toLocaleString() : "Not scheduled";

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Operator Workspace</p><h1 className="font-bold text-slate-900">Request Details</h1></div>
          <Link href="/operator/requests" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">← Assigned requests</Link>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {loading ? <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">Loading request details...</div>
          : error ? <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>
          : request ? <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-sm text-slate-500">Collection request</p><h2 className="mt-1 text-xl font-bold text-slate-950">{request.requestNumber}</h2></div>
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">{request.status.replaceAll("_", " ")}</span>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Customer</p><p className="mt-1 font-semibold text-slate-900">{request.customerDetails?.name || "Customer"}</p><p className="text-sm text-slate-600">{request.customerDetails?.email || "—"}</p><p className="text-sm text-slate-600">{request.customerDetails?.phone || "—"}</p></div>
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pickup location</p><p className="mt-1 font-semibold text-slate-900">{request.areaName}</p><p className="text-sm text-slate-600">{request.pickupAddress}</p></div>
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preferred pickup</p><p className="mt-1 font-semibold text-slate-900">{new Date(request.preferredPickupDate).toLocaleDateString()}</p><p className="text-sm text-slate-600">{request.preferredTimeSlot}</p></div>
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Scheduled pickup</p><p className="mt-1 font-semibold text-slate-900">{formatDate(request.scheduledPickupDate)}</p><p className="text-sm text-slate-600">{request.scheduledTimeSlot || "No time slot set"}</p></div>
              </div>
              {request.additionalInstructions ? <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Customer instructions</p><p className="mt-1 text-sm text-slate-700">{request.additionalInstructions}</p></div> : null}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-950">Waste items</h3>
              <div className="mt-4 divide-y divide-slate-100">
                {request.items.map((item) => <div key={item._id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold text-slate-900">{item.categoryName}</p><p className="mt-1 text-sm text-slate-500">{item.description || "No description provided"}</p></div><p className="text-sm font-semibold text-slate-800">{item.estimatedWeightKg} kg estimated</p></div>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600"><span>Rate: ৳{item.pricePerKg}/kg</span><span>Actual: {item.actualWeightKg == null ? "Not recorded" : `${item.actualWeightKg} kg`}</span></div>
                  {item.wasteImage ? <a href={item.wasteImage} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-emerald-700 underline">View waste photo</a> : null}
                </div>)}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-950">Fee and collection</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Estimated fee</p><p className="mt-1 text-xl font-bold text-slate-900">৳{request.estimatedFee.toLocaleString()}</p></div>
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Final fee</p><p className="mt-1 text-xl font-bold text-slate-900">{request.finalFee == null ? "Not calculated" : `৳${request.finalFee.toLocaleString()}`}</p></div>
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Payment status</p><p className="mt-1 font-semibold text-slate-900">{request.paymentStatus}</p></div>
                <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Collection date</p><p className="mt-1 font-semibold text-slate-900">{formatDate(request.collectionDate)}</p></div>
              </div>
              {request.collectionNotes ? <p className="mt-4 text-sm text-slate-700">Notes: {request.collectionNotes}</p> : null}
              {request.collectionProofImage ? <a href={request.collectionProofImage} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-emerald-700 underline">View collection proof</a> : null}
            </section>

            {request.recycling?.length ? <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-bold text-slate-950">Recycling records</h3><div className="mt-4 space-y-3">{request.recycling.map((record, index) => <div key={index} className="rounded-xl bg-slate-50 p-4 text-sm"><p className="font-semibold text-slate-900">{record.categoryName} · {record.processingStatus}</p><p className="mt-1 text-slate-600">Actual: {record.actualWeightKg} kg · Recyclable: {record.recyclableWeightKg} kg · Non-recyclable: {record.nonRecyclableWeightKg} kg</p></div>)}</div></section> : null}
          </div> : null}
      </div>
    </main>
  );
}
