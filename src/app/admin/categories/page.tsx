"use client";

import { confirmAction, notify } from "@/components/ui/toast-provider";

import { FormEvent, useCallback, useEffect, useState } from "react";

type WasteCategory = {
  _id: string;
  name: string;
  description: string;
  acceptedWasteExamples?: string[];
  image: string;
  pricePerKg: number;
  isActive: boolean;
  createdAt?: string;
};

type CategoryForm = {
  name: string;
  description: string;
  acceptedWasteExamples: string;
  image: string;
  pricePerKg: string;
  isActive: boolean;
};

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  acceptedWasteExamples: "",
  image: "",
  pricePerKg: "",
  isActive: true,
};

const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/api/admin/categories`;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTitle, setNoticeTitle] = useState("Success");

  useEffect(() => { if (notice) notify("success", noticeTitle, notice); }, [notice, noticeTitle]);
  useEffect(() => { if (error) notify("error", "Category action failed", error); }, [error]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [sortBy, setSortBy] = useState<"name" | "pricePerKg" | "status">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok || !result.token) {
      throw new Error("Your login session could not be verified. Please sign in again.");
    }
    return result.token as string;
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load waste categories.");
      }
      setCategories(result.data);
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
      if (active) await loadCategories();
    };
    void load();
    return () => { active = false; };
  }, [loadCategories]);

  const updateField = <K extends keyof CategoryForm>(key: K, value: CategoryForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleImageUpload = async (file?: File) => {
    if (!file) return;

    const supportedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/bmp",
      "image/x-ms-bmp",
      "image/tiff",
      "image/avif",
    ];

    if (!supportedImageTypes.includes(file.type)) {
      setError("Supported formats: JPG, PNG, WebP, GIF, BMP, TIFF and AVIF.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    setUploadingImage(true);
    setError("");
    setNotice("");

    try {
      const token = await getToken();
      const body = new FormData();
      body.append("image", file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/uploads/category-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.image) {
        throw new Error(result.message || "Could not upload the category image.");
      }

      updateField("image", result.data.image);
      setNotice("Image uploaded successfully. Save the category to apply the change.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setNotice("");
    setNoticeTitle("Success");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.image.trim()) {
      setError("Please upload a category image before saving.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const token = await getToken();
      const response = await fetch(editingId ? `${API_URL}/${editingId}` : API_URL, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          acceptedWasteExamples: form.acceptedWasteExamples
            .split(/[\n,]/)
            .map((example) => example.trim())
            .filter(Boolean),
          image: form.image.trim(),
          pricePerKg: Number(form.pricePerKg),
          isActive: form.isActive,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save the category.");
      }
      const wasEditing = Boolean(editingId);
      resetForm();
      setNoticeTitle(wasEditing ? "Category updated" : "Category created");
      setNotice(wasEditing ? "The waste category details have been updated." : "A new waste category has been created.");
      await loadCategories();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (category: WasteCategory) => {
    setEditingId(category._id);
    setForm({
      name: category.name,
      description: category.description,
      acceptedWasteExamples: (category.acceptedWasteExamples || []).join("\n"),
      image: category.image,
      pricePerKg: String(category.pricePerKg),
      isActive: category.isActive,
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleStatus = async (category: WasteCategory) => {
    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/${category._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update category status.");
      }
      setNoticeTitle(!category.isActive ? "Category activated" : "Category deactivated");
      setNotice(`${category.name} is now ${!category.isActive ? "active" : "inactive"}.`);
      await loadCategories();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Something went wrong.");
    }
  };

  const deleteCategory = async (category: WasteCategory) => {
    const confirmed = await confirmAction(
      `Delete "${category.name}"? If this category is already used in collection requests, the server will deactivate it instead.`,
      { title: "Delete waste category?", confirmLabel: "Delete category", cancelLabel: "Keep category", danger: true }
    );
    if (!confirmed) return;

    setError("");
    setNotice("");
    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/${category._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not delete category.");
      }
      setNoticeTitle("Category removal complete");
      setNotice(result.message || `"${category.name}" was removed successfully.`);
      await loadCategories();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Something went wrong.");
    }
  };

  const filteredCategories = categories.filter((category) => {
    const matchesSearch = `${category.name} ${category.description}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesFilter =
      filter === "ALL" ||
      (filter === "ACTIVE" && category.isActive) ||
      (filter === "INACTIVE" && !category.isActive);
    return matchesSearch && matchesFilter;
  });
  const sortedCategories = [...filteredCategories].sort((first, second) => {
    let comparison = 0;
    if (sortBy === "status") {
      comparison = Number(first.isActive) - Number(second.isActive);
    } else if (sortBy === "pricePerKg") {
      comparison = first.pricePerKg - second.pricePerKg;
    } else {
      comparison = first.name.localeCompare(second.name, undefined, { sensitivity: "base" });
    }
    return sortOrder === "asc" ? comparison : -comparison;
  });
  const totalPages = Math.ceil(sortedCategories.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const visibleCategories = sortedCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const activeCount = categories.filter((category) => category.isActive).length;
  const inactiveCount = categories.length - activeCount;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Administration / Management</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950">Waste Categories</h1>
              <p className="mt-2 text-sm text-slate-600">Create and manage the waste types available for customer collection requests.</p>
            </div>
            <button
              type="button"
              onClick={() => { resetForm(); document.getElementById("category-form")?.scrollIntoView({ behavior: "smooth" }); }}
              className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              + Add Category
            </button>
          </div>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Categories</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{categories.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Categories</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{activeCount}</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Inactive Categories</p>
            <p className="mt-2 text-3xl font-bold text-amber-700">{inactiveCount}</p>
          </div>
        </section>

        <section id="category-form" className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{editingId ? "Edit Category" : "Add New Category"}</h2>
              <p className="mt-1 text-sm text-slate-500">Fill in the category details below.</p>
            </div>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-sm font-semibold text-slate-500 hover:text-slate-900">
                Cancel edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Category Name</span>
              <input required maxLength={80} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="e.g. Plastic Waste" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Price per kg (৳)</span>
              <input required min="0" step="0.01" type="number" value={form.pricePerKg} onChange={(event) => updateField("pricePerKg", event.target.value)} placeholder="e.g. 25" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Description</span>
              <textarea required rows={3} maxLength={500} value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Describe this type of waste..." className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Accepted Waste Examples</span>
              <textarea
                rows={3}
                maxLength={1600}
                value={form.acceptedWasteExamples}
                onChange={(event) => updateField("acceptedWasteExamples", event.target.value)}
                placeholder={"Enter one example per line, e.g.\nPlastic bottles\nFood containers\nClean packaging"}
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
              <span className="mt-1 block text-xs text-slate-500">Up to 20 examples. Write one item per line (or separate items with commas); each example can contain up to 60 characters.</span>
            </label>
            <div className="md:col-span-2">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">Category Image</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage || saving}
                  onChange={(event) => {
                    void handleImageUpload(event.target.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100 disabled:opacity-60"
                />
                <span className="mt-1 block text-xs text-slate-500">JPG, PNG, WebP, GIF, BMP, TIFF, or AVIF. Maximum file size: 5 MB. {uploadingImage ? "Uploading image..." : "Choose an image to upload it securely to Cloudinary."}</span>
              </label>
            </div>
            <label className="flex items-center gap-3 md:col-span-2">
              <input type="checkbox" checked={form.isActive} onChange={(event) => updateField("isActive", event.target.checked)} className="h-4 w-4 accent-emerald-600" />
              <span className="text-sm font-medium text-slate-700">Make this category active and available to customers</span>
            </label>
            {form.image.trim() && (
              <div className="md:col-span-2">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Image preview</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.image} alt="Category preview" className="h-36 w-48 rounded-xl border border-slate-200 bg-slate-50 object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
              </div>
            )}
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button disabled={saving || uploadingImage} type="submit" className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Category"}
              </button>
              <button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
                Reset
              </button>
            </div>
          </form>
        </section>

        {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-bold text-slate-900">All Categories</h2>
              <p className="mt-1 text-sm text-slate-500">{sortedCategories.length} of {categories.length} categories</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search categories..." className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500" />
              <select value={filter} onChange={(event) => { setFilter(event.target.value as typeof filter); setPage(1); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500">
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
              <select value={sortBy} onChange={(event) => { setSortBy(event.target.value as typeof sortBy); setPage(1); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500" aria-label="Sort categories by">
                <option value="name">Sort: Category name</option>
                <option value="pricePerKg">Sort: Price per kg</option>
                <option value="status">Sort: Status</option>
              </select>
              <button type="button" onClick={() => { setSortOrder((current) => current === "asc" ? "desc" : "asc"); setPage(1); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" aria-label={sortOrder === "asc" ? "Sort descending" : "Sort ascending"}>
                {sortOrder === "asc" ? "A–Z ↑" : "Z–A ↓"}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">Loading categories...</div>
          ) : error && categories.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">Categories could not be loaded. Check the message above and try refreshing.</div>
          ) : visibleCategories.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl">♻</div>
              <p className="mt-3 font-semibold text-slate-800">No categories found</p>
              <p className="mt-1 text-sm text-slate-500">{search || filter !== "ALL" ? "Try changing your search or filter." : "Create your first waste category using the form above."}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Category</th>
                    <th className="px-5 py-4 font-semibold">Price / kg</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleCategories.map((category) => (
                    <tr key={category._id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-4">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={category.image} alt={category.name} className="h-14 w-14 rounded-xl border border-slate-200 bg-slate-50 object-cover" />
                          <div className="max-w-md">
                            <p className="font-semibold text-slate-900">{category.name}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{category.description}</p>
                            {category.acceptedWasteExamples?.length ? (
                              <p className="mt-2 line-clamp-2 text-[11px] text-emerald-700">
                                Accepted: {category.acceptedWasteExamples.join(", ")}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-800">৳ {category.pricePerKg.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${category.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => startEditing(category)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">Edit</button>
                          <button type="button" onClick={() => void toggleStatus(category)} className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50">{category.isActive ? "Deactivate" : "Activate"}</button>
                          <button type="button" onClick={() => void deleteCategory(category)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && sortedCategories.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, sortedCategories.length)} of {sortedCategories.length} categories · Page {currentPage} of {Math.max(1, totalPages)}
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
