"use client";

import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  createdAt: string | null;
};


function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "C";
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Profile update failed", error); }, [error]);
  const [success, setSuccess] = useState("");
  useEffect(() => { if (success) notify("success", "Profile updated", success); }, [success]);

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.token) throw new Error("Your session has expired. Please sign in again.");
    return result.token as string;
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const token = await getToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/customer/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to load your profile.");
      setProfile(result.data);
      setForm({ name: result.data.name || "", phone: result.data.phone || "" });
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
      if (active) await loadProfile();
    };
    void load();
    return () => { active = false; };
  }, [loadProfile]);

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/bmp",
      "image/x-ms-bmp",
      "image/tiff",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please choose a JPG, PNG, WebP, GIF, BMP, TIFF, or AVIF image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploadingImage(true);
      setError("");
      setSuccess("");
      const token = await getToken();
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/uploads/profile-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.image) {
        throw new Error(result.message || "Unable to upload your profile image.");
      }

      setProfile((current) => current ? { ...current, image: result.data.image } : current);
      setSuccess("Your profile picture has been updated successfully.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Something went wrong while uploading.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const token = await getToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${"/api/customer/profile".startsWith("/") ? "/api/customer/profile" : `/${"/api/customer/profile"}`}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to update your profile.");
      setProfile(result.data);
      setForm({ name: result.data.name || "", phone: result.data.phone || "" });
      setEditing(false);
      setSuccess("Your profile information has been updated.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setForm({ name: profile?.name || "", phone: profile?.phone || "" });
    setEditing(false);
    setError("");
    setSuccess("");
  };

  return (
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Your account</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-2 text-sm text-slate-500">View and update your personal account information.</p>
        </div>
        <Link href="/dashboard" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Back to Dashboard</Link>
      </header>

      {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>}

      {loading ? (
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm text-slate-500">Loading your profile...</p>
        </div>
      ) : profile ? (
        <div className="mt-7 grid gap-6 lg:grid-cols-[300px_1fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            {profile.image ? (
              // Profile image is displayed only when the account already has a hosted image URL.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.image} alt={profile.name || "Customer profile"} className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-emerald-50" />
            ) : (
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-800 ring-4 ring-emerald-50">
                {getInitials(profile.name)}
              </div>
            )}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploadingImage}
              className="hidden"
              aria-label="Choose profile picture"
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={uploadingImage}
              className="mt-4 rounded-xl border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploadingImage ? "Uploading Image..." : profile.image ? "Change Profile Picture" : "Upload Profile Picture"}
            </button>
            <p className="mt-2 text-xs text-slate-400">JPG, PNG, WebP, GIF, BMP, TIFF or AVIF · Maximum 5 MB</p>
            <h2 className="mt-4 text-xl font-bold text-slate-900">{profile.name || "Customer"}</h2>
            <p className="mt-1 break-all text-sm text-slate-500">{profile.email}</p>
            <span className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Customer Account</span>
            <div className="mt-6 border-t border-slate-100 pt-5 text-left">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Member Since</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{formatDate(profile.createdAt)}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
                <p className="mt-1 text-sm text-slate-500">Keep your contact details up to date.</p>
              </div>
              {!editing && <button type="button" onClick={() => { setEditing(true); setSuccess(""); }} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700">Edit Profile</button>}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="profile-name" className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                  <input id="profile-name" required minLength={2} maxLength={80} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" placeholder="Enter your full name" />
                </div>
                <div>
                  <label htmlFor="profile-email" className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
                  <input id="profile-email" value={profile.email} readOnly disabled className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500" />
                  <p className="mt-1.5 text-xs text-slate-400">Email address cannot be changed from this page.</p>
                </div>
                <div>
                  <label htmlFor="profile-phone" className="mb-2 block text-sm font-semibold text-slate-700">Phone Number</label>
                  <input id="profile-phone" type="tel" required maxLength={25} value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" placeholder="Enter your phone number" />
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button type="submit" disabled={saving} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving Changes..." : "Save Changes"}</button>
                  <button type="button" disabled={saving} onClick={cancelEditing} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60">Cancel</button>
                </div>
              </form>
            ) : (
              <dl className="mt-6 grid gap-6 sm:grid-cols-2">
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Full Name</dt><dd className="mt-2 text-sm font-semibold text-slate-800">{profile.name || "Not provided"}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Email Address</dt><dd className="mt-2 break-all text-sm font-semibold text-slate-800">{profile.email || "Not provided"}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Phone Number</dt><dd className="mt-2 text-sm font-semibold text-slate-800">{profile.phone || "Not provided"}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Account Type</dt><dd className="mt-2 text-sm font-semibold text-slate-800">Customer</dd></div>
              </dl>
            )}
          </section>
        </div>
      ) : (
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="font-semibold text-slate-800">Profile information is unavailable.</p>
          <button type="button" onClick={() => void loadProfile()} className="mt-4 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Try Again</button>
        </div>
      )}
    </div>
  );
}
