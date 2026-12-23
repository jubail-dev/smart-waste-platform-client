"use client";

import { confirmAction, notify } from "@/components/ui/toast-provider";

import { FormEvent, useCallback, useEffect, useState } from "react";

type CollectionArea = {
  _id: string;
  areaName: string;
  cityOrDistrict: string;
  description: string;
  isActive: boolean;
};

type AreaForm = {
  areaName: string;
  cityOrDistrict: string;
  description: string;
  isActive: boolean;
};

const emptyForm: AreaForm = {
  areaName: "",
  cityOrDistrict: "",
  description: "",
  isActive: true,
};

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/areas`;

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<CollectionArea[]>([]);
  const [form, setForm] = useState<AreaForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { if (notice) notify("success", "Changes saved", notice); }, [notice]);
  useEffect(() => { if (error) notify("error", "Action failed", error); }, [error]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [sortBy, setSortBy] = useState<"areaName" | "cityOrDistrict" | "status">("areaName");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) {
      throw new Error("Your login session could not be verified. Please sign in again.");
    }
    return result.token as string;
  }, []);

  const loadAreas = useCallback(async () => {
    try {
      const token = await getToken();
      setLoading(true);
      setError("");
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load collection areas.");
      setAreas(result.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (active) await loadAreas();
    };
    void load();
    return () => { active = false; };
  }, [loadAreas]);

  const updateField = <K extends keyof AreaForm>(key: K, value: AreaForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setNotice("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(editingId ? `${API_URL}/${editingId}` : API_URL, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          areaName: form.areaName.trim(),
          cityOrDistrict: form.cityOrDistrict.trim(),
          description: form.description.trim(),
          isActive: form.isActive,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save the collection area.");
      setNotice(editingId ? "Collection area updated successfully." : "Collection area created successfully.");
      resetForm();
      await loadAreas();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (area: CollectionArea) => {
    setEditingId(area._id);
    setForm({
      areaName: area.areaName,
      cityOrDistrict: area.cityOrDistrict,
      description: area.description,
      isActive: area.isActive,
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleStatus = async (area: CollectionArea) => {
    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/${area._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !area.isActive }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not update area status.");
      setNotice(`${area.areaName} is now ${!area.isActive ? "active" : "inactive"}.`);
      await loadAreas();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Something went wrong.");
    }
  };

  const deleteArea = async (area: CollectionArea) => {
    const confirmed = await confirmAction(`Delete "${area.areaName}"? If this area is already used in collection requests, the server will deactivate it instead.`, { title: "Delete collection area", confirmLabel: "Continue", danger: true });
    if (!confirmed) return;
    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/${area._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not delete collection area.");
      setNotice(result.message || "Area action completed.");
      await loadAreas();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Something went wrong.");
    }
  };

  const filteredAreas = areas.filter((area) => {
    const matchesSearch = `${area.areaName} ${area.cityOrDistrict} ${area.description}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesFilter = filter === "ALL" || (filter === "ACTIVE" && area.isActive) || (filter === "INACTIVE" && !area.isActive);
    return matchesSearch && matchesFilter;
  });
  const sortedAreas = [...filteredAreas].sort((first, second) => {
    let comparison = 0;
    if (sortBy === "status") {
      comparison = Number(first.isActive) - Number(second.isActive);
    } else {
      comparison = first[sortBy].localeCompare(second[sortBy], undefined, { sensitivity: "base" });
    }
    return sortOrder === "asc" ? comparison : -comparison;
  });
  const totalPages = Math.ceil(sortedAreas.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const visibleAreas = sortedAreas.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeCount = areas.filter((area) => area.isActive).length;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Management</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950">Collection Areas</h1>
              <p className="mt-2 text-sm text-slate-600">Create and manage the locations available for customer waste collection requests.</p>
            </div>
            <button type="button" onClick={() => { resetForm(); document.getElementById("area-form")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700">
              + Add Area
            </button>
          </div>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Areas</p><p className="mt-2 text-3xl font-bold text-slate-950">{areas.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Areas</p><p className="mt-2 text-3xl font-bold text-emerald-700">{activeCount}</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Inactive Areas</p><p className="mt-2 text-3xl font-bold text-amber-700">{areas.length - activeCount}</p>
          </div>
        </section>

        <section id="area-form" className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit Collection Area" : "Add New Collection Area"}</h2>
              <p className="mt-1 text-sm text-slate-500">Fill in the collection area details below.</p>
            </div>
            {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-slate-500 hover:text-slate-900">Cancel edit</button>}
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Area Name</span>
              <input required maxLength={100} value={form.areaName} onChange={(event) => updateField("areaName", event.target.value)} placeholder="e.g. Savar" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">City or District</span>
              <input required maxLength={100} value={form.cityOrDistrict} onChange={(event) => updateField("cityOrDistrict", event.target.value)} placeholder="e.g. Dhaka" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Description</span>
              <textarea required rows={3} maxLength={500} value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Describe the collection coverage for this area..." className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="flex items-center gap-3 md:col-span-2">
              <input type="checkbox" checked={form.isActive} onChange={(event) => updateField("isActive", event.target.checked)} className="h-4 w-4 accent-emerald-600" />
              <span className="text-sm font-medium text-slate-700">Make this area active and available to customers</span>
            </label>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button disabled={saving} type="submit" className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving..." : editingId ? "Save Changes" : "Create Area"}</button>
              <button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Reset</button>
            </div>
          </form>
        </section>

        {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div><h2 className="font-bold text-slate-900">All Collection Areas</h2><p className="mt-1 text-sm text-slate-500">{sortedAreas.length} of {areas.length} areas</p></div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search areas..." className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500" />
              <select value={filter} onChange={(event) => { setFilter(event.target.value as typeof filter); setPage(1); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500">
                <option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
              </select>
              <select value={sortBy} onChange={(event) => { setSortBy(event.target.value as typeof sortBy); setPage(1); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500" aria-label="Sort collection areas by">
                <option value="areaName">Sort: Area name</option><option value="cityOrDistrict">Sort: City / District</option><option value="status">Sort: Status</option>
              </select>
              <button type="button" onClick={() => { setSortOrder((current) => current === "asc" ? "desc" : "asc"); setPage(1); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" aria-label={sortOrder === "asc" ? "Sort descending" : "Sort ascending"}>
                {sortOrder === "asc" ? "A–Z ↑" : "Z–A ↓"}
              </button>
            </div>
          </div>
          {loading ? <div className="p-12 text-center text-sm text-slate-500">Loading collection areas...</div> : error && areas.length === 0 ? <div className="p-12 text-center text-sm text-slate-500">Areas could not be loaded. Check the message above and try refreshing.</div> : visibleAreas.length === 0 ? (
            <div className="p-12 text-center"><div className="text-4xl">⌖</div><p className="mt-3 font-semibold text-slate-800">No collection areas found</p><p className="mt-1 text-sm text-slate-500">{search || filter !== "ALL" ? "Try changing your search or filter." : "Create your first collection area using the form above."}</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4 font-semibold">Area</th><th className="px-5 py-4 font-semibold">City / District</th><th className="px-5 py-4 font-semibold">Status</th><th className="px-5 py-4 text-right font-semibold">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleAreas.map((area) => (
                    <tr key={area._id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4"><p className="font-semibold text-slate-900">{area.areaName}</p><p className="mt-1 max-w-md text-xs text-slate-500">{area.description}</p></td>
                      <td className="px-5 py-4 text-slate-700">{area.cityOrDistrict}</td>
                      <td className="px-5 py-4"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${area.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{area.isActive ? "Active" : "Inactive"}</span></td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2">
                        <button type="button" onClick={() => startEditing(area)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">Edit</button>
                        <button type="button" onClick={() => void toggleStatus(area)} className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50">{area.isActive ? "Deactivate" : "Activate"}</button>
                        <button type="button" onClick={() => void deleteArea(area)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && sortedAreas.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, sortedAreas.length)} of {sortedAreas.length} areas · Page {currentPage} of {Math.max(1, totalPages)}
              </p>
              <div className="flex gap-2">
                <button type="button" disabled={currentPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">
                  Previous
                </button>
                <button type="button" disabled={currentPage >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
