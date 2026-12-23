"use client";

import { confirmAction, notify } from "@/components/ui/toast-provider";

import { useCallback, useEffect, useMemo, useState } from "react";

type RequestStatus =
  | "REQUESTED" | "APPROVED" | "REJECTED" | "SCHEDULED"
  | "COLLECTED" | "AWAITING_PAYMENT" | "PAID" | "COMPLETED" | "CANCELLED";

type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

type Person = { name?: string; email?: string; phone?: string } | null;

type CollectionRequest = {
  _id: string;
  requestNumber: string;
  customer: string;
  customerDetails: Person;
  operatorDetails: Person;
  assignedOperator: string | null;
  items: { categoryName: string; estimatedWeightKg: number; actualWeightKg?: number | null; pricePerKg: number }[];
  areaName: string;
  pickupAddress: string;
  preferredPickupDate: string;
  preferredTimeSlot: string;
  estimatedFee: number;
  finalFee?: number | null;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  collectionNotes?: string;
  recycling?: { categoryName: string; actualWeightKg: number; recyclableWeightKg: number; nonRecyclableWeightKg: number; recyclingCenter?: string; notes?: string; processingStatus: "PENDING" | "PROCESSED" }[];
};

type Operator = { _id: string; name: string; email: string; phone?: string };

type Pagination = { page: number; limit: number; total: number; totalPages: number };
type RequestSortField = "createdAt" | "preferredPickupDate" | "requestNumber" | "estimatedFee" | "status" | "paymentStatus";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/admin`;
const statuses: RequestStatus[] = ["REQUESTED", "APPROVED", "REJECTED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"];
const paymentStatuses: PaymentStatus[] = ["UNPAID", "PENDING", "PAID", "FAILED"];

const statusStyle = (status: string) => {
  if (["COMPLETED", "PAID"].includes(status)) return "bg-emerald-50 text-emerald-700";
  if (["REJECTED", "CANCELLED", "FAILED"].includes(status)) return "bg-red-50 text-red-700";
  if (["REQUESTED", "PENDING", "AWAITING_PAYMENT"].includes(status)) return "bg-amber-50 text-amber-700";
  return "bg-sky-50 text-sky-700";
};

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sortBy, setSortBy] = useState<RequestSortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { if (notice) notify("success", "Changes saved", notice); }, [notice]);
  useEffect(() => { if (error) notify("error", "Action failed", error); }, [error]);
  const [selected, setSelected] = useState<CollectionRequest | null>(null);
  const [operatorId, setOperatorId] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) throw new Error("Login session could not be verified. Please sign in again.");
    return result.token as string;
  }, []);

  const loadData = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const query = new URLSearchParams({ page: String(page), limit: "10", search, status, paymentStatus, sortBy, sortOrder });
      const [requestResponse, operatorResponse] = await Promise.all([
        fetch(`${API_URL}/requests?${query}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
        fetch(`${API_URL}/request-operators`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
      ]);
      const [requestResult, operatorResult] = await Promise.all([requestResponse.json(), operatorResponse.json()]);
      if (!requestResponse.ok || !requestResult.success) throw new Error(requestResult.message || "Could not load collection requests.");
      if (!operatorResponse.ok || !operatorResult.success) throw new Error(operatorResult.message || "Could not load operators.");
      setRequests(requestResult.data || []);
      setPagination(requestResult.pagination || { page, limit: 10, total: 0, totalPages: 0 });
      setOperators(operatorResult.data || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getToken, search, status, paymentStatus, sortBy, sortOrder]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (active) await loadData(pagination.page);
    };
    void load();
    return () => { active = false; };
  }, [loadData, pagination.page]);

  const canAssign = (request: CollectionRequest) =>
    !["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED", "REJECTED"].includes(request.status);
  const canReject = (request: CollectionRequest) => ["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status);

  const performAction = async (request: CollectionRequest, action: "approve" | "reassign" | "reject") => {
    if (action === "reject" && !rejectReason.trim()) {
      setError("Please provide a reason for rejecting this request.");
      return;
    }
    if (action !== "reject" && !operatorId) {
      setError("Please select an active operator first.");
      return;
    }
    const confirmed = await confirmAction(
      action === "reject"
        ? `Reject request ${request.requestNumber}?`
        : `${action === "approve" ? "Approve and assign" : "Reassign"} request ${request.requestNumber}?`,
      {
        title: action === "reject" ? "Reject collection request" : action === "approve" ? "Approve collection request" : "Reassign collection request",
        confirmLabel: action === "reject" ? "Reject request" : "Continue",
        danger: action === "reject",
      }
    );
    if (!confirmed) return;

    try {
      setBusyId(request._id);
      setError("");
      setNotice("");
      const token = await getToken();
      const response = await fetch(`${API_URL}/requests/${request._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(action === "reject" ? { action, reason: rejectReason.trim() } : { action, operatorId }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not update this request.");
      setNotice(result.message || "Request updated successfully.");
      setSelected(null);
      setOperatorId("");
      setRejectReason("");
      await loadData(pagination.page);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  };

  const totalVisible = useMemo(() => requests.length, [requests]);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Operations</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Collection Requests</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Review customer pickup requests, assign active operators, and manage approval or rejection.</p>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">All matching requests</p><p className="mt-2 text-3xl font-bold text-slate-950">{pagination.total}</p></div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Active operators available</p><p className="mt-2 text-3xl font-bold text-emerald-700">{operators.length}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Requests on this page</p><p className="mt-2 text-3xl font-bold text-slate-950">{totalVisible}</p></div>
        </section>

        {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-2 xl:grid-cols-5">
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Search request, customer name/email, address, area..." className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" />
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"><option value="ALL">All request statuses</option>{statuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}</select>
            <select value={paymentStatus} onChange={(event) => { setPaymentStatus(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"><option value="ALL">All payment statuses</option>{paymentStatuses.map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <select aria-label="Sort requests by" value={sortBy} onChange={(event) => { setSortBy(event.target.value as RequestSortField); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"><option value="createdAt">Recently added</option><option value="preferredPickupDate">Pickup date</option><option value="requestNumber">Request number</option><option value="estimatedFee">Estimated fee</option><option value="status">Request status</option><option value="paymentStatus">Payment status</option></select>
            <select aria-label="Sort direction" value={sortOrder} onChange={(event) => { setSortOrder(event.target.value as "asc" | "desc"); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"><option value="desc">Descending</option><option value="asc">Ascending</option></select>
          </div>

          {loading ? <div className="p-14 text-center text-sm text-slate-500">Loading collection requests...</div>
          : requests.length === 0 ? <div className="p-14 text-center"><p className="font-semibold text-slate-800">No collection requests found</p><p className="mt-1 text-sm text-slate-500">Requests will appear here when customers submit pickup requests.</p></div>
          : <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Request / Customer</th><th className="px-5 py-4">Pickup</th><th className="px-5 py-4">Estimated</th><th className="px-5 py-4">Statuses</th><th className="px-5 py-4">Assigned Operator</th><th className="px-5 py-4 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((request) => <tr key={request._id} className="align-top hover:bg-slate-50/70">
                  <td className="px-5 py-4"><p className="font-semibold text-slate-900">{request.requestNumber}</p><p className="mt-1 text-slate-700">{request.customerDetails?.name || request.customerDetails?.email || "Customer"}</p><p className="text-xs text-slate-500">{request.customerDetails?.email || ""}</p><p className="mt-2 text-xs text-slate-500">{request.items?.length || 0} waste item(s)</p></td>
                  <td className="px-5 py-4"><p className="font-medium text-slate-800">{request.areaName}</p><p className="mt-1 max-w-[220px] text-xs text-slate-500">{request.pickupAddress}</p><p className="mt-2 text-xs text-slate-500">{new Date(request.preferredPickupDate).toLocaleDateString()} · {request.preferredTimeSlot}</p></td>
                  <td className="px-5 py-4"><p className="font-semibold text-slate-900">৳{Number(request.estimatedFee || 0).toLocaleString()}</p><p className="mt-1 text-xs text-slate-500">{request.items?.reduce((sum, item) => sum + Number(item.estimatedWeightKg || 0), 0).toFixed(2)} kg estimated</p></td>
                  <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(request.status)}`}>{request.status.replaceAll("_", " ")}</span><p className="mt-2"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(request.paymentStatus)}`}>{request.paymentStatus}</span></p></td>
                  <td className="px-5 py-4 text-slate-700">{request.operatorDetails?.name || "Not assigned"}{request.operatorDetails?.email && <p className="mt-1 text-xs text-slate-500">{request.operatorDetails.email}</p>}</td>
                  <td className="px-5 py-4 text-right"><button type="button" onClick={() => { setSelected(request); setOperatorId(request.assignedOperator || ""); setRejectReason(""); setError(""); }} className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50">View / Manage</button></td>
                </tr>)}
              </tbody>
            </table>
          </div>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">Page {pagination.page} of {Math.max(1, pagination.totalPages)} · {pagination.total} total</p>
            <div className="flex gap-2"><button disabled={pagination.page <= 1 || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Previous</button><button disabled={pagination.page >= pagination.totalPages || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Next</button></div>
          </footer>
        </section>

        {selected && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="request-dialog-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Request details</p><h2 id="request-dialog-title" className="mt-1 text-xl font-bold text-slate-950">{selected.requestNumber}</h2></div><button onClick={() => setSelected(null)} className="rounded-lg px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100" aria-label="Close">×</button></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Customer</p><p className="mt-1 font-semibold text-slate-900">{selected.customerDetails?.name || "Customer"}</p><p className="text-sm text-slate-600">{selected.customerDetails?.email || ""}</p><p className="text-sm text-slate-600">{selected.customerDetails?.phone || ""}</p></div>
              <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Pickup location</p><p className="mt-1 font-semibold text-slate-900">{selected.areaName}</p><p className="text-sm text-slate-600">{selected.pickupAddress}</p><p className="text-sm text-slate-600">{new Date(selected.preferredPickupDate).toLocaleString()} · {selected.preferredTimeSlot}</p></div>
            </div>
            <div className="mt-5"><h3 className="font-semibold text-slate-900">Waste items</h3><div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">{selected.items.map((item, index) => <div key={index} className="flex items-center justify-between gap-3 p-3 text-sm"><span className="font-medium text-slate-800">{item.categoryName}</span><span className="text-slate-600">{item.estimatedWeightKg} kg × ৳{item.pricePerKg}/kg</span></div>)}</div><div className="mt-3 flex justify-between text-sm"><span className="text-slate-500">Estimated fee</span><strong>৳{Number(selected.estimatedFee || 0).toLocaleString()}</strong></div>{selected.finalFee != null && <div className="mt-1 flex justify-between text-sm"><span className="text-slate-500">Final fee</span><strong>৳{Number(selected.finalFee).toLocaleString()}</strong></div>}</div>
            <div className="mt-5 flex flex-wrap gap-2 text-xs"><span className={`rounded-full px-3 py-1 font-semibold ${statusStyle(selected.status)}`}>{selected.status}</span><span className={`rounded-full px-3 py-1 font-semibold ${statusStyle(selected.paymentStatus)}`}>{selected.paymentStatus}</span></div>
            {selected.recycling?.length ? <div className="mt-5"><h3 className="font-semibold text-slate-900">Recycling information</h3><div className="mt-2 space-y-2">{selected.recycling.map((record, index) => <div key={index} className="rounded-xl border border-slate-200 p-3 text-sm"><div className="flex flex-wrap justify-between gap-2"><strong>{record.categoryName}</strong><span className={`rounded-full px-2 py-1 text-xs font-semibold ${record.processingStatus === "PROCESSED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{record.processingStatus}</span></div><p className="mt-2 text-slate-600">Collected: {record.actualWeightKg} kg · Recyclable: {record.recyclableWeightKg} kg · Non-recyclable: {record.nonRecyclableWeightKg} kg</p>{record.recyclingCenter ? <p className="mt-1 text-slate-600">Center: {record.recyclingCenter}</p> : null}{record.notes ? <p className="mt-1 text-slate-600">Notes: {record.notes}</p> : null}</div>)}</div></div> : null}
            {canAssign(selected) && <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"><label className="block text-sm font-semibold text-slate-800">{selected.assignedOperator ? "Reassign operator" : "Assign operator"}<select value={operatorId} onChange={(event) => setOperatorId(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal"><option value="">Select an active operator</option>{operators.map((operator) => <option key={operator._id} value={operator._id}>{operator.name} · {operator.email}</option>)}</select></label><div className="mt-3 flex flex-wrap gap-2">{selected.status === "REQUESTED" && <button disabled={busyId === selected._id || !operatorId} onClick={() => void performAction(selected, "approve")} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busyId === selected._id ? "Saving..." : "Approve & Assign"}</button>}{selected.assignedOperator && <button disabled={busyId === selected._id || !operatorId} onClick={() => void performAction(selected, "reassign")} className="rounded-lg border border-emerald-300 px-4 py-2.5 text-sm font-semibold text-emerald-800 disabled:opacity-50">Reassign</button>}</div></div>}
            {canReject(selected) && <div className="mt-4 rounded-xl border border-red-100 bg-red-50/50 p-4"><label className="block text-sm font-semibold text-slate-800">Rejection reason<textarea value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} maxLength={500} rows={3} placeholder="Explain why this request is being rejected..." className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal" /></label><div className="mt-2 flex justify-between gap-3"><span className="text-xs text-slate-500">{rejectReason.length}/500 characters</span><button disabled={busyId === selected._id || !rejectReason.trim()} onClick={() => void performAction(selected, "reject")} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Reject Request</button></div></div>}
          </section>
        </div>}
      </div>
    </div>
  );
}
