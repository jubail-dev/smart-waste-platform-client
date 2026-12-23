"use client";

import { confirmAction, notify } from "@/components/ui/toast-provider";

import { FormEvent, useCallback, useEffect, useState } from "react";

type RecyclingCenter = {
  _id: string;
  centerName: string;
  address: string;
  cityOrDistrict: string;
  description: string;
  contactPhone: string;
  isActive: boolean;
};

type CenterForm = Omit<RecyclingCenter, "_id">;

const emptyForm: CenterForm = {
  centerName: "",
  address: "",
  cityOrDistrict: "",
  description: "",
  contactPhone: "",
  isActive: true,
};

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/recycling-centers`;

export default function AdminRecyclingCentersPage() {
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [form, setForm] = useState<CenterForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { if (notice) notify("success", "Changes saved", notice); }, [notice]);
  useEffect(() => { if (error) notify("error", "Action failed", error); }, [error]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) throw new Error("Your login session could not be verified. Please sign in again.");
    return result.token as string;
  }, []);

  const loadCenters = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const response = await fetch(API_URL, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load recycling centers.");
      setCenters(result.data || []);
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
      if (active) await loadCenters();
    };
    void load();
    return () => { active = false; };
  }, [loadCenters]);

  const updateField = <K extends keyof CenterForm>(key: K, value: CenterForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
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
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save recycling center.");
      setNotice(editingId ? "Recycling center updated successfully." : "Recycling center created successfully.");
      resetForm();
      await loadCenters();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (center: RecyclingCenter) => {
    setEditingId(center._id);
    setForm({
      centerName: center.centerName,
      address: center.address || "",
      cityOrDistrict: center.cityOrDistrict,
      description: center.description || "",
      contactPhone: center.contactPhone || "",
      isActive: center.isActive,
    });
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleStatus = async (center: RecyclingCenter) => {
    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/${center._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !center.isActive }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not update center status.");
      setNotice(`${center.centerName} is now ${center.isActive ? "inactive" : "active"}.`);
      await loadCenters();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Something went wrong.");
    }
  };

  const deleteCenter = async (center: RecyclingCenter) => {
    if (!(await confirmAction(`Delete "${center.centerName}"? Centers already used in recycling records will be deactivated instead.`, { title: "Remove recycling center", confirmLabel: "Continue", danger: true }))) return;
    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/${center._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not delete recycling center.");
      setNotice(result.message || "Recycling center action completed.");
      await loadCenters();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Something went wrong.");
    }
  };

  const visibleCenters = centers.filter((center) => {
    const matchesSearch = `${center.centerName} ${center.cityOrDistrict} ${center.address}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "ALL" || (filter === "ACTIVE" && center.isActive) || (filter === "INACTIVE" && !center.isActive);
    return matchesSearch && matchesFilter;
  });
  const activeCount = centers.filter((center) => center.isActive).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Management</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Recycling Centers</h1>
            <p className="mt-2 text-sm text-slate-600">Manage recycling facilities available to operators during waste processing.</p>
          </div>
          <button type="button" onClick={() => { resetForm(); document.getElementById("center-form")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">+ Add Center</button>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Total Centers</p><p className="mt-2 text-3xl font-bold text-slate-950">{centers.length}</p></div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Active Centers</p><p className="mt-2 text-3xl font-bold text-emerald-700">{activeCount}</p></div>
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Inactive Centers</p><p className="mt-2 text-3xl font-bold text-amber-700">{centers.length - activeCount}</p></div>
        </section>

        <section id="center-form" className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div><h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit Recycling Center" : "Add New Recycling Center"}</h2><p className="mt-1 text-sm text-slate-500">Enter the center details. Active centers will appear in the Operator recycling form.</p></div>
            {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-slate-500 hover:text-slate-900">Cancel edit</button>}
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Center Name<input required maxLength={120} value={form.centerName} onChange={(event) => updateField("centerName", event.target.value)} placeholder="e.g. Savar Recycling Center" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            <label className="text-sm font-semibold text-slate-700">City or District<input required maxLength={100} value={form.cityOrDistrict} onChange={(event) => updateField("cityOrDistrict", event.target.value)} placeholder="e.g. Dhaka" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            <label className="text-sm font-semibold text-slate-700 md:col-span-2">Address (optional)<input maxLength={300} value={form.address} onChange={(event) => updateField("address", event.target.value)} placeholder="Full address" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            <label className="text-sm font-semibold text-slate-700">Contact Phone (optional)<input maxLength={30} value={form.contactPhone} onChange={(event) => updateField("contactPhone", event.target.value)} placeholder="+880..." className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            <label className="text-sm font-semibold text-slate-700">Description (optional)<input maxLength={500} value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Accepted recyclable materials..." className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label>
            <label className="flex items-center gap-3 md:col-span-2"><input type="checkbox" checked={form.isActive} onChange={(event) => updateField("isActive", event.target.checked)} className="h-4 w-4 accent-emerald-600" /><span className="text-sm font-medium text-slate-700">Make this center active and available to operators</span></label>
            <div className="flex gap-3 md:col-span-2"><button disabled={saving} type="submit" className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">{saving ? "Saving..." : editingId ? "Save Changes" : "Create Center"}</button><button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Reset</button></div>
          </form>
        </section>

        {notice && <p role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
        {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-bold text-slate-900">All Recycling Centers</h2><p className="mt-1 text-sm text-slate-500">{visibleCenters.length} of {centers.length} centers</p></div>
            <div className="flex flex-col gap-3 sm:flex-row"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search centers..." className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500" /><select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
          </div>
          {loading ? <div className="p-12 text-center text-sm text-slate-500">Loading recycling centers...</div> : visibleCenters.length === 0 ? <div className="p-12 text-center"><p className="font-semibold text-slate-800">No recycling centers found</p><p className="mt-1 text-sm text-slate-500">Add your first recycling center using the form above.</p></div> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Center</th><th className="px-5 py-4">Location</th><th className="px-5 py-4">Contact</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{visibleCenters.map((center) => <tr key={center._id} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-semibold text-slate-900">{center.centerName}</p><p className="mt-1 text-xs text-slate-500">{center.description}</p></td><td className="px-5 py-4 text-slate-700">{center.address ? `${center.address}, ${center.cityOrDistrict}` : center.cityOrDistrict}</td><td className="px-5 py-4 text-slate-700">{center.contactPhone || "—"}</td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${center.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{center.isActive ? "Active" : "Inactive"}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => startEditing(center)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">Edit</button><button type="button" onClick={() => void toggleStatus(center)} className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50">{center.isActive ? "Deactivate" : "Activate"}</button><button type="button" onClick={() => void deleteCenter(center)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button></div></td></tr>)}</tbody></table></div>
          )}
        </section>
      </div>
    </main>
  );
}
