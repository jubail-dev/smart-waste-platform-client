"use client";

import { notify } from "@/components/ui/toast-provider";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { authClient } from "@/lib/auth-client";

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

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "O";
}

export default function OperatorProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const displayImage = image || session?.user?.image || "";

  useEffect(() => { if (error) notify("error", "Profile image upload failed", error); }, [error]);
  useEffect(() => { if (success) notify("success", "Profile updated", success); }, [success]);

  const handleUpload = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPG, PNG, WebP, GIF, BMP, TIFF, or AVIF image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const tokenResponse = await fetch("/api/auth/token", {
        credentials: "include",
        cache: "no-store",
      });
      const tokenResult = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenResult.token) {
        throw new Error("Your session could not be verified. Please sign in again.");
      }

      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/uploads/profile-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenResult.token}` },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.image) {
        throw new Error(result.message || "Unable to upload your profile image.");
      }

      setImage(result.data.image);
      setSuccess("Your profile picture has been updated successfully.");
      await authClient.getSession();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Something went wrong while uploading.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }, []);

  if (isPending) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Loading your profile...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-sm font-semibold text-emerald-700">Operator Workspace</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Profile</h1>
        <p className="mt-2 text-sm text-slate-500">Manage your operator account photo and profile details.</p>
      </header>

      {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p> : null}
      {success ? <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</p> : null}

      <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-[220px_1fr] sm:p-8">
        <div className="flex flex-col items-center text-center">
          {displayImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={displayImage} alt="Operator profile" className="h-32 w-32 rounded-full object-cover ring-4 ring-emerald-50" />
          ) : (
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-emerald-100 text-3xl font-bold text-emerald-800 ring-4 ring-emerald-50">
              {getInitials(session?.user?.name || "")}
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/x-ms-bmp,image/tiff,image/avif"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
            aria-label="Choose operator profile picture"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="mt-4 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? "Uploading..." : displayImage ? "Change Profile Picture" : "Upload Profile Picture"}
          </button>
          <p className="mt-2 text-xs text-slate-400">JPG, PNG, WebP, GIF, BMP, TIFF or AVIF · Maximum 5 MB</p>
        </div>

        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Full Name</dt>
            <dd className="mt-2 text-sm font-semibold text-slate-800">{session?.user?.name || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Email Address</dt>
            <dd className="mt-2 break-all text-sm font-semibold text-slate-800">{session?.user?.email || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Account Type</dt>
            <dd className="mt-2 text-sm font-semibold text-slate-800">Collection Operator</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
