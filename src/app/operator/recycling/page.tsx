"use client";


import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useEffect, useState } from "react";

type RecyclingCenterOption = {
  _id: string;
  centerName: string;
  cityOrDistrict: string;
  address: string;
};

type WasteItem = {
  _id: string;
  category: string;
  categoryName: string;
  actualWeightKg: number;
};

type RecyclingRecord = {
  wasteCategory: string;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenter: string;
  notes: string;
  processingStatus: "PENDING" | "PROCESSED";
};

type RecyclingRequest = {
  _id: string;
  requestNumber: string;
  areaName: string;
  pickupAddress: string;
  status: string;
  items: WasteItem[];
  recycling: RecyclingRecord[];
};

type FormItem = {
  itemId: string;
  recyclableWeightKg: string;
  nonRecyclableWeightKg: string;
  recyclingCenter: string;
  notes: string;
  processingStatus: "PENDING" | "PROCESSED";
};

function buildFormItems(request: RecyclingRequest | null): FormItem[] {
  if (!request) return [];
  return request.items.map((item) => {
    const saved = request.recycling.find((record) => record.wasteCategory === item.category);
    return {
      itemId: item._id,
      recyclableWeightKg: saved ? String(saved.recyclableWeightKg) : "",
      nonRecyclableWeightKg: saved ? String(saved.nonRecyclableWeightKg) : "",
      recyclingCenter: saved?.recyclingCenter || "",
      notes: saved?.notes || "",
      processingStatus: saved?.processingStatus || "PENDING",
    };
  });
}

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<RecyclingRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenterOption[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [formItems, setFormItems] = useState<FormItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Recycling update failed", error); }, [error]);
  const [message, setMessage] = useState("");
  useEffect(() => { if (message) notify("success", "Recycling details saved", message); }, [message]);

  const getToken = async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) throw new Error("Your login session could not be verified.");
    return result.token as string;
  };

  const selectRequest = (id: string, currentRequests: RecyclingRequest[]) => {
    setSelectedId(id);
    setFormItems(buildFormItems(currentRequests.find((request) => request._id === id) || null));
    setMessage("");
  };

  const loadRequests = async () => {
    try {
      const token = await getToken();
      setLoading(true);
      setError("");
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/recycling/requests`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to load recycling requests.");
      const data: RecyclingRequest[] = result.data || [];
      const nextId = data.some((request) => request._id === selectedId) ? selectedId : data[0]?._id || "";
      setRequests(data);
      setSelectedId(nextId);
      setFormItems(buildFormItems(data.find((request) => request._id === nextId) || null));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const token = await getToken();
        if (!active) return;
        const [requestsResponse, centersResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/recycling/requests`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/recycling-centers`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);
        const [requestsResult, centersResult] = await Promise.all([
          requestsResponse.json(),
          centersResponse.json(),
        ]);
        if (!requestsResponse.ok || !requestsResult.success) {
          throw new Error(requestsResult.message || "Unable to load recycling requests.");
        }
        if (!centersResponse.ok || !centersResult.success) {
          throw new Error(centersResult.message || "Unable to load recycling centers.");
        }
        if (!active) return;
        const data: RecyclingRequest[] = requestsResult.data || [];
        setLoading(false);
        setError("");
        setRequests(data);
        setCenters(centersResult.data || []);
        const nextId = data[0]?._id || "";
        setSelectedId(nextId);
        setFormItems(buildFormItems(data.find((request) => request._id === nextId) || null));
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load recycling data.");
          setLoading(false);
        }
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const selectedRequest = requests.find((request) => request._id === selectedId) || null;

  const updateItem = (index: number, patch: Partial<FormItem>) => {
    setFormItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  };

  const saveRecycling = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRequest) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const token = await getToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/requests/${encodeURIComponent(selectedRequest._id)}/recycling`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          items: formItems.map((item) => ({
            ...item,
            recyclableWeightKg: Number(item.recyclableWeightKg),
            nonRecyclableWeightKg: Number(item.nonRecyclableWeightKg),
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to save recycling details.");
      setMessage(result.message || "Recycling details saved.");
      await loadRequests();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Operator Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Waste Sorting & Recycling</h1>
          <p className="mt-2 text-sm text-slate-500">Record recyclable and non-recyclable weights after payment confirmation.</p>
        </div>
        <Link href="/operator/requests" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Assigned Requests</Link>
      </header>

      {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p> : null}
      {message ? <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</p> : null}

      {loading ? <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">Loading paid requests...</div>
        : requests.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><h2 className="font-bold text-slate-900">No paid requests to process</h2><p className="mt-2 text-sm text-slate-500">Requests will appear here after customer payment is verified.</p></div>
        : <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="px-2 pb-3 text-sm font-bold text-slate-900">Paid collection requests</h2>
            <div className="space-y-2">
              {requests.map((request) => (
                <button key={request._id} type="button" onClick={() => selectRequest(request._id, requests)} className={`w-full rounded-xl border p-3 text-left transition ${selectedId === request._id ? "border-emerald-300 bg-emerald-50" : "border-slate-100 hover:bg-slate-50"}`}>
                  <span className="block text-sm font-bold text-slate-900">{request.requestNumber}</span>
                  <span className="mt-1 block text-xs text-slate-500">{request.areaName} · {request.items.length} categories</span>
                  <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${request.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{request.status}</span>
                </button>
              ))}
            </div>
          </aside>

          {selectedRequest ? <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">{selectedRequest.requestNumber}</h2>
              <p className="mt-1 text-sm text-slate-500">{selectedRequest.pickupAddress} · {selectedRequest.areaName}</p>
              <p className="mt-2 text-xs font-semibold text-emerald-700">Payment verified · {selectedRequest.status}</p>
            </div>

            <form onSubmit={saveRecycling} className="mt-5 space-y-5">
              {selectedRequest.items.map((item, index) => {
                const formItem = formItems[index];
                if (!formItem) return null;
                const total = Number(formItem.recyclableWeightKg || 0) + Number(formItem.nonRecyclableWeightKg || 0);
                return <div key={item._id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><h3 className="font-bold text-slate-900">{item.categoryName}</h3><p className="mt-1 text-xs text-slate-500">Actual collected: {item.actualWeightKg} kg</p></div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${formItem.processingStatus === "PROCESSED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{formItem.processingStatus}</span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold text-slate-700">Recyclable weight (kg)
                      <input required type="number" min="0" max={item.actualWeightKg} step="0.01" value={formItem.recyclableWeightKg} disabled={selectedRequest.status === "COMPLETED"} onChange={(event) => updateItem(index, { recyclableWeightKg: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600" />
                    </label>
                    <label className="text-sm font-semibold text-slate-700">Non-recyclable weight (kg)
                      <input required type="number" min="0" max={item.actualWeightKg} step="0.01" value={formItem.nonRecyclableWeightKg} disabled={selectedRequest.status === "COMPLETED"} onChange={(event) => updateItem(index, { nonRecyclableWeightKg: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600" />
                    </label>
                    <label className="text-sm font-semibold text-slate-700">Recycling center (optional)
                      <select value={formItem.recyclingCenter} onChange={(event) => updateItem(index, { recyclingCenter: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600">
                        <option value="">No recycling center assigned</option>
                        {formItem.recyclingCenter && !centers.some((center) => center.centerName === formItem.recyclingCenter) ? <option value={formItem.recyclingCenter}>{formItem.recyclingCenter} (previously selected)</option> : null}
                        {centers.map((center) => <option key={center._id} value={center.centerName}>{center.centerName} · {center.cityOrDistrict}</option>)}
                      </select>
                      <span className="mt-1 block text-xs font-normal text-slate-500">{centers.length === 0 ? "No active recycling centers are configured. You can still record processing without assigning a center." : "Select an active center if this category is sent to one."}</span>
                    </label>
                    <label className="text-sm font-semibold text-slate-700">Processing status
                      <select value={formItem.processingStatus} disabled={selectedRequest.status === "COMPLETED"} onChange={(event) => updateItem(index, { processingStatus: event.target.value as FormItem["processingStatus"] })} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600">
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSED">Processed</option>
                      </select>
                    </label>
                  </div>
                  <label className="mt-4 block text-sm font-semibold text-slate-700">Processing notes (optional)
                    <textarea rows={2} maxLength={1000} value={formItem.notes} disabled={selectedRequest.status === "COMPLETED"} onChange={(event) => updateItem(index, { notes: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600" placeholder="Add sorting or recycling notes..." />
                  </label>
                  <p className={`mt-3 text-xs font-semibold ${Math.abs(total - item.actualWeightKg) <= 0.01 ? "text-emerald-700" : "text-amber-700"}`}>Recyclable + Non-recyclable = {total.toFixed(2)} kg / {item.actualWeightKg} kg actual</p>
                </div>;
              })}
              <p className="text-xs leading-5 text-slate-500">{selectedRequest.status === "COMPLETED" ? "This request is already completed. Its recycling records are completely read-only and cannot be edited." : "The two weights must add up to the actual collected weight for every category. The request becomes COMPLETED only when every category is marked PROCESSED."}</p>
              <button type="submit" disabled={saving || selectedRequest.status === "COMPLETED"} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving recycling details..." : selectedRequest.status === "COMPLETED" ? "Completed (read-only)" : "Save recycling records"}</button>
            </form>
          </section> : null}
        </div>}
    </main>
  );
}
