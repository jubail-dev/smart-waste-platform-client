"use client";

import { confirmAction, notify } from "@/components/ui/toast-provider";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Operator = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "OPERATOR";
  isActive: boolean;
  createdAt?: string;
  assignedRequestCount?: number;
};

type OperatorPerformance = {
  operator: Operator;
  stats: {
    totalAssigned: number;
    completed: number;
    inProgress: number;
    collectedWeightKg: number;
  };
  categoryPerformance: { categoryName: string; weightKg: number }[];
  recentRequests: {
    _id: string;
    requestNumber: string;
    status: string;
    areaName?: string;
    createdAt?: string;
    collectedWeightKg: number;
  }[];
};

type OperatorPagination = { page: number; limit: number; total: number; totalPages: number };
type OperatorSummary = { total: number; active: number; inactive: number };

type OperatorForm = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

const emptyForm: OperatorForm = { name: "", email: "", phone: "", password: "" };
const API_URL = "/api/admin/operators";

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pagination, setPagination] = useState<OperatorPagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [summary, setSummary] = useState<OperatorSummary>({ total: 0, active: 0, inactive: 0 });
  const [sortBy, setSortBy] = useState<"createdAt" | "name" | "email">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [form, setForm] = useState<OperatorForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { if (notice) notify("success", "Changes saved", notice); }, [notice]);
  useEffect(() => { if (error) notify("error", "Action failed", error); }, [error]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [selectedOperator, setSelectedOperator] = useState<OperatorPerformance | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [editingOperator, setEditingOperator] = useState<Operator | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "" });
  const [editSaving, setEditSaving] = useState(false);

  const loadOperators = useCallback(async (requestedPage = pagination.page) => {
    try {
      setLoading(true);
      setError("");
      const query = new URLSearchParams({
        page: String(requestedPage),
        limit: String(pagination.limit),
        search,
        status: filter,
        sortBy,
        sortOrder,
      });
      const response = await fetch(`${API_URL}?${query.toString()}`, { credentials: "include", cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load operators.");
      }
      setOperators(result.data);
      setPagination(result.pagination || { page: requestedPage, limit: 10, total: 0, totalPages: 0 });
      setSummary(result.summary || { total: 0, active: 0, inactive: 0 });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [filter, pagination.limit, pagination.page, search, sortBy, sortOrder]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (active) await loadOperators();
    };
    void load();
    return () => { active = false; };
  }, [loadOperators]);

  const updateField = (key: keyof OperatorForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => setForm(emptyForm);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not create operator account.");
      }
      setNotice(result.message || "Operator account created successfully.");
      resetForm();
      await loadOperators();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (operator: Operator) => {
    setBusyId(operator._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(API_URL, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: operator._id, isActive: !operator.isActive }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update operator status.");
      }
      setNotice(result.message || "Operator status updated.");
      await loadOperators();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  };

  const openOperatorDetails = async (operator: Operator) => {
    setSelectedOperator(null);
    setDetailsLoading(true);
    try {
      const response = await fetch(`${API_URL}?id=${encodeURIComponent(operator._id)}`, {
        credentials: "include",
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load operator details.");
      }
      setSelectedOperator(result.data as OperatorPerformance);
    } catch (detailsError) {
      setError(detailsError instanceof Error ? detailsError.message : "Could not load operator details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const openEditOperator = (operator: Operator) => {
    setEditingOperator(operator);
    setEditForm({
      name: operator.name,
      email: operator.email,
      phone: operator.phone || "",
    });
  };

  const saveOperatorChanges = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingOperator) return;
    setEditSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(API_URL, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingOperator._id,
          name: editForm.name.trim(),
          email: editForm.email.trim(),
          phone: editForm.phone.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update operator information.");
      }
      setEditingOperator(null);
      setNotice(result.message || "Operator information updated.");
      await loadOperators();
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Something went wrong.");
    } finally {
      setEditSaving(false);
    }
  };

  const deactivateOperator = async (operator: Operator) => {
    const hasAssignments = (operator.assignedRequestCount || 0) > 0;
    const confirmed = await confirmAction(
      hasAssignments
        ? `${operator.name} has ${operator.assignedRequestCount} assigned collection record(s). The account will be deactivated and its history preserved.`
        : `${operator.name} has no assigned collection records. The unused account and its login sessions will be permanently deleted.`
    );
    if (!confirmed) return;

    setBusyId(operator._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(API_URL, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: operator._id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not deactivate operator.");
      }
      setNotice(result.message || "Operator account updated.");
      await loadOperators();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  };



  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Management</p>
          <div className="mt-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">Operator Management</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Create operator accounts and manage their access to waste collection operations.
            </p>
          </div>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Operators</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{summary.total}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Operators</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{summary.active}</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Inactive Operators</p>
            <p className="mt-2 text-3xl font-bold text-amber-700">{summary.inactive}</p>
          </div>
        </section>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">Create Operator Account</h2>
            <p className="mt-1 text-sm text-slate-500">Only administrators can create operator accounts. Use a temporary password and share it securely.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Full Name</span>
              <input required maxLength={100} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Operator full name" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Email Address</span>
              <input required type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} placeholder="operator@example.com" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Phone Number</span>
              <input required type="tel" maxLength={30} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="+8801XXXXXXXXX" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Temporary Password</span>
              <input required type="password" minLength={8} maxLength={128} autoComplete="new-password" value={form.password} onChange={(event) => updateField("password", event.target.value)} placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              <span className="mt-1 block text-xs text-slate-500">Minimum 8 characters. Do not reuse your own password.</span>
            </label>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button disabled={saving} type="submit" className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? "Creating..." : "Create Operator"}
              </button>
              <button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
                Clear Form
              </button>
            </div>
          </form>
        </section>

        {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-bold text-slate-900">All Operators</h2>
              <p className="mt-1 text-sm text-slate-500">{pagination.total} matching operators</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Search name, email or phone..." className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500" />
              <select value={filter} onChange={(event) => { setFilter(event.target.value as typeof filter); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500">
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
              <select aria-label="Sort operators by" value={sortBy} onChange={(event) => { setSortBy(event.target.value as typeof sortBy); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500">
                <option value="createdAt">Recently added</option>
                <option value="name">Name</option>
                <option value="email">Email</option>
              </select>
              <select aria-label="Sort direction" value={sortOrder} onChange={(event) => { setSortOrder(event.target.value as typeof sortOrder); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500">
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading operators...</div>
          ) : error && operators.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">Operators could not be loaded. Check the message above and try refreshing.</div>
          ) : operators.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl">♙</div>
              <p className="mt-3 font-semibold text-slate-800">No operators found</p>
              <p className="mt-1 text-sm text-slate-500">{search || filter !== "ALL" ? "Try changing your search or filter." : "Create the first operator account using the form above."}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Operator</th>
                    <th className="px-5 py-4 font-semibold">Phone</th>
                    <th className="px-5 py-4 font-semibold">Assigned Requests</th>
                    <th className="px-5 py-4 font-semibold">Joined</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {operators.map((operator) => (
                    <tr key={operator._id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{operator.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{operator.email}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{operator.phone || "—"}</td>
                      <td className="px-5 py-4 font-semibold text-slate-700">{operator.assignedRequestCount ?? 0}</td>
                      <td className="px-5 py-4 text-slate-600">{operator.createdAt ? new Date(operator.createdAt).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${operator.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {operator.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => void openOperatorDetails(operator)} className="rounded-lg border border-sky-200 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-50">
                            Details
                          </button>
                          <button type="button" onClick={() => openEditOperator(operator)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            Edit
                          </button>
                          <button type="button" disabled={busyId === operator._id} onClick={() => void toggleStatus(operator)} className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50">
                            {busyId === operator._id ? "Please wait..." : operator.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button type="button" disabled={busyId === operator._id} onClick={() => void deactivateOperator(operator)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40">
                            Delete / Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && pagination.total > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} operators
              </p>
              <div className="flex items-center gap-2">
                <span className="mr-2 text-xs text-slate-500">Page {pagination.page} of {Math.max(1, pagination.totalPages)}</span>
                <button type="button" disabled={pagination.page <= 1 || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Previous</button>
                <button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </section>
        {detailsLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <div className="rounded-2xl bg-white px-8 py-6 text-sm font-medium text-slate-700 shadow-2xl">
              Loading operator performance...
            </div>
          </div>
        )}

        {selectedOperator && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
            <section role="dialog" aria-modal="true" aria-labelledby="operator-details-title" className="my-8 w-full max-w-4xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Operator profile</p>
                  <h2 id="operator-details-title" className="mt-2 text-2xl font-bold text-slate-950">{selectedOperator.operator.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{selectedOperator.operator.email} · {selectedOperator.operator.phone || "No phone number"}</p>
                </div>
                <button type="button" onClick={() => setSelectedOperator(null)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Close</button>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Assigned Requests</p><p className="mt-2 text-2xl font-bold text-slate-950">{selectedOperator.stats.totalAssigned}</p></div>
                <div className="rounded-2xl bg-emerald-50 p-4"><p className="text-xs text-emerald-700">Completed</p><p className="mt-2 text-2xl font-bold text-emerald-800">{selectedOperator.stats.completed}</p></div>
                <div className="rounded-2xl bg-sky-50 p-4"><p className="text-xs text-sky-700">In Progress</p><p className="mt-2 text-2xl font-bold text-sky-800">{selectedOperator.stats.inProgress}</p></div>
                <div className="rounded-2xl bg-amber-50 p-4"><p className="text-xs text-amber-700">Collected Weight</p><p className="mt-2 text-2xl font-bold text-amber-800">{selectedOperator.stats.collectedWeightKg.toFixed(2)} kg</p></div>
              </div>

              <div className="mt-7 grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="font-bold text-slate-900">Category Performance</h3>
                  {selectedOperator.categoryPerformance.length ? (
                    <div className="mt-3 space-y-3">
                      {selectedOperator.categoryPerformance.map((item) => (
                        <div key={item.categoryName} className="rounded-xl border border-slate-100 p-3">
                          <div className="flex justify-between gap-3 text-sm"><span className="font-medium text-slate-700">{item.categoryName}</span><span className="font-semibold text-slate-900">{item.weightKg.toFixed(2)} kg</span></div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No collected category data yet.</p>}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Recent Assigned Requests</h3>
                  {selectedOperator.recentRequests.length ? (
                    <div className="mt-3 space-y-2">
                      {selectedOperator.recentRequests.map((item) => (
                        <div key={item._id} className="rounded-xl border border-slate-100 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold text-slate-900">{item.requestNumber}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{item.status}</span></div>
                          <p className="mt-1 text-xs text-slate-500">{item.areaName || "Area not available"} · {item.collectedWeightKg.toFixed(2)} kg collected</p>
                        </div>
                      ))}
                    </div>
                  ) : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No requests assigned yet.</p>}
                </div>
              </div>
            </section>
          </div>
        )}

        {editingOperator && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <form onSubmit={saveOperatorChanges} role="dialog" aria-modal="true" aria-labelledby="edit-operator-title" className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
              <h2 id="edit-operator-title" className="text-2xl font-bold text-slate-950">Edit Operator</h2>
              <p className="mt-1 text-sm text-slate-500">Update the account information for this operator.</p>
              <div className="mt-6 space-y-4">
                <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Full Name</span><input required maxLength={100} value={editForm.name} onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></label>
                <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Email Address</span><input required type="email" value={editForm.email} onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /><span className="mt-1 block text-xs text-amber-700">Changing email requires the operator to verify the new address before relying on email-based account recovery.</span></label>
                <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Phone Number</span><input required maxLength={30} value={editForm.phone} onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500" /></label>
              </div>
              <div className="mt-7 flex justify-end gap-3">
                <button type="button" onClick={() => setEditingOperator(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Cancel</button>
                <button type="submit" disabled={editSaving} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{editSaving ? "Saving..." : "Save Changes"}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
