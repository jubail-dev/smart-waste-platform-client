"use client";
import { notify } from "@/components/ui/toast-provider";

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
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleMessage, setScheduleMessage] = useState("");
  const [scheduleError, setScheduleError] = useState("");
  const [actualWeights, setActualWeights] = useState<Record<string, string>>({});
  const [collectionProofImage, setCollectionProofImage] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [collectionNotes, setCollectionNotes] = useState("");
  const [savingCollection, setSavingCollection] = useState(false);
  const [collectionMessage, setCollectionMessage] = useState("");
  const [collectionError, setCollectionError] = useState("");
  const [finalizingFee, setFinalizingFee] = useState(false);
  const [feeMessage, setFeeMessage] = useState("");
  const [feeError, setFeeError] = useState("");

  useEffect(() => { if (error) notify("error", "Request could not be loaded", error); }, [error]);
  useEffect(() => { if (scheduleMessage) notify("success", "Pickup schedule updated", scheduleMessage); }, [scheduleMessage]);
  useEffect(() => { if (scheduleError) notify("error", "Schedule update failed", scheduleError); }, [scheduleError]);
  useEffect(() => { if (collectionMessage) notify("success", "Collection saved", collectionMessage); }, [collectionMessage]);
  useEffect(() => { if (collectionError) notify("error", "Collection update failed", collectionError); }, [collectionError]);
  useEffect(() => { if (feeMessage) notify("success", "Final fee updated", feeMessage); }, [feeMessage]);
  useEffect(() => { if (feeError) notify("error", "Fee update failed", feeError); }, [feeError]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/requests/${encodeURIComponent(params.id)}`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });
        const result = await response.json();
        if (response.status === 401) { router.replace("/login"); return; }
        if (response.status === 403) { router.replace("/access-denied"); return; }
        if (!response.ok || !result.success) throw new Error(result.message || "Failed to load request details.");
        if (active) {
          setRequest(result.data);
          setActualWeights(Object.fromEntries(
            result.data.items.map((item: WasteItem) => [
              item._id,
              item.actualWeightKg == null ? "" : String(item.actualWeightKg),
            ])
          ));
          setCollectionProofImage(result.data.collectionProofImage || "");
          setCollectionNotes(result.data.collectionNotes || "");
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (active) setLoading(false);
      }
    };
    if (params.id) load();
    return () => { active = false; };
  }, [params.id, router]);

  const formatDate = (value?: string | null) => value ? new Date(value).toLocaleDateString() : "Not scheduled";
  const getToday = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  };

  const saveSchedule = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedDate = scheduleDate || (request?.scheduledPickupDate ? request.scheduledPickupDate.slice(0, 10) : "");
    const selectedTime = scheduleTime || request?.scheduledTimeSlot || "";
    if (!selectedDate || !selectedTime) {
      setScheduleError("Please select a pickup date and time slot.");
      return;
    }
    setSavingSchedule(true);
    setScheduleError("");
    setScheduleMessage("");
    try {
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/requests/${encodeURIComponent(params.id)}/schedule`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenData.token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledPickupDate: selectedDate, scheduledTimeSlot: selectedTime }),
      });
      const result = await response.json();
      if (response.status === 401) { router.replace("/login"); return; }
      if (response.status === 403) { router.replace("/access-denied"); return; }
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save pickup schedule.");
      setRequest((current) => current ? { ...current, scheduledPickupDate: result.data.scheduledPickupDate, scheduledTimeSlot: result.data.scheduledTimeSlot, status: result.data.status } : current);
      setScheduleDate("");
      setScheduleTime("");
      setScheduleMessage(result.message || "Pickup schedule saved successfully.");
    } catch (err) {
      setScheduleError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSavingSchedule(false);
    }
  };


  const uploadCollectionProof = async (file: File, input: HTMLInputElement) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/x-ms-bmp", "image/tiff", "image/avif"];
    if (!allowedTypes.includes(file.type)) {
      setCollectionError("Please select a JPG, PNG, WebP, GIF, BMP, TIFF or AVIF image.");
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCollectionError("Image size must not exceed 5 MB.");
      input.value = "";
      return;
    }

    setUploadingProof(true);
    setCollectionError("");
    setCollectionMessage("");
    try {
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");

      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/uploads/collection-proof`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenData.token}` },
        body: formData,
      });
      const result = await response.json();
      if (response.status === 401) { router.replace("/login"); return; }
      if (response.status === 403) { router.replace("/access-denied"); return; }
      if (!response.ok || !result.success || !result.data?.image) {
        throw new Error(result.message || "Collection proof image upload failed.");
      }
      setCollectionProofImage(result.data.image);
      setCollectionMessage("Collection proof image uploaded successfully.");
    } catch (err) {
      setCollectionError(err instanceof Error ? err.message : "Something went wrong while uploading the image.");
    } finally {
      setUploadingProof(false);
      input.value = "";
    }
  };

  const saveCollection = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!request) return;
    if (uploadingProof) return;
    setSavingCollection(true);
    setCollectionError("");
    setCollectionMessage("");
    try {
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
      const items = request.items.map((item) => ({
        itemId: item._id,
        actualWeightKg: actualWeights[item._id],
      }));
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/requests/${encodeURIComponent(params.id)}/collection`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenData.token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ items, collectionProofImage, collectionNotes }),
      });
      const result = await response.json();
      if (response.status === 401) { router.replace("/login"); return; }
      if (response.status === 403) { router.replace("/access-denied"); return; }
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save collection details.");
      setRequest((current) => current ? {
        ...current,
        status: result.data.status,
        collectionDate: result.data.collectionDate,
        collectionProofImage: result.data.collectionProofImage,
        collectionNotes: result.data.collectionNotes,
        items: result.data.items,
      } : current);
      setCollectionMessage(result.message || "Collection details saved successfully.");
    } catch (err) {
      setCollectionError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSavingCollection(false);
    }
  };

  const finalizeFee = async () => {
    if (!request) return;
    setFinalizingFee(true);
    setFeeError("");
    setFeeMessage("");
    try {
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include", cache: "no-store" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) throw new Error("Your login session could not be verified.");
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/operator/requests/${encodeURIComponent(params.id)}/finalize-fee`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });
      const result = await response.json();
      if (response.status === 401) { router.replace("/login"); return; }
      if (response.status === 403) { router.replace("/access-denied"); return; }
      if (!response.ok || !result.success) throw new Error(result.message || "Could not calculate final fee.");
      setRequest((current) => current ? { ...current, finalFee: result.data.finalFee, status: result.data.status } : current);
      setFeeMessage(result.message || "Final fee calculated successfully.");
    } catch (err) {
      setFeeError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setFinalizingFee(false);
    }
  };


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

            {(request.status === "APPROVED" || request.status === "SCHEDULED") ? (
              <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">Confirm pickup schedule</h3>
                <p className="mt-1 text-sm text-slate-600">Choose the confirmed collection date and time. Saving updates the request status to SCHEDULED.</p>
                <form onSubmit={saveSchedule} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Confirmed pickup date
                      <input type="date" required min={getToday()} value={scheduleDate || (request.scheduledPickupDate ? request.scheduledPickupDate.slice(0, 10) : "")} onChange={(event) => setScheduleDate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Confirmed time slot
                      <select required value={scheduleTime || request.scheduledTimeSlot || ""} onChange={(event) => setScheduleTime(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100">
                        <option value="" disabled>Select a time slot</option>
                        <option value="08:00 AM - 11:00 AM">08:00 AM - 11:00 AM</option>
                        <option value="11:00 AM - 02:00 PM">11:00 AM - 02:00 PM</option>
                        <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                        <option value="05:00 PM - 08:00 PM">05:00 PM - 08:00 PM</option>
                      </select>
                    </label>
                  </div>
                  {scheduleError ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{scheduleError}</p> : null}
                  {scheduleMessage ? <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{scheduleMessage}</p> : null}
                  <button type="submit" disabled={savingSchedule} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
                    {savingSchedule ? "Saving schedule..." : request.status === "SCHEDULED" ? "Update pickup schedule" : "Confirm pickup schedule"}
                  </button>
                </form>
              </section>
            ) : null}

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


            {request.status === "SCHEDULED" ? (
              <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">Record waste collection</h3>
                <p className="mt-1 text-sm text-slate-600">Enter the actual collected weight for every category. The saved category prices cannot be changed here.</p>
                <form onSubmit={saveCollection} className="mt-5 space-y-5">
                  <div className="space-y-4">
                    {request.items.map((item) => (
                      <label key={item._id} className="block rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-800">
                        <span className="flex flex-wrap justify-between gap-2">
                          <span>{item.categoryName}</span>
                          <span className="font-normal text-slate-500">Estimated: {item.estimatedWeightKg} kg · ৳{item.pricePerKg}/kg</span>
                        </span>
                        <span className="mt-3 block font-normal text-slate-600">Actual collected weight (kg)</span>
                        <input
                          type="number"
                          required
                          min="0"
                          max="100000"
                          step="0.01"
                          value={actualWeights[item._id] ?? ""}
                          onChange={(event) => setActualWeights((current) => ({ ...current, [item._id]: event.target.value }))}
                          className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                          placeholder="Enter actual weight"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-slate-700">
                      Upload collection proof image (optional)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/x-ms-bmp,image/tiff,image/avif"
                        disabled={uploadingProof || savingCollection}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) uploadCollectionProof(file, event.currentTarget);
                        }}
                        className="mt-2 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-emerald-800"
                      />
                      <span className="mt-1 block text-xs font-normal text-slate-500">JPG, PNG, WebP, GIF, BMP, TIFF or AVIF · Maximum 5 MB</span>
                    </label>
                    {uploadingProof ? <p role="status" className="text-sm text-emerald-700">Uploading image to secure storage...</p> : null}
                    {collectionProofImage ? (
                      <div className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 p-3">
                        <img src={collectionProofImage} alt="Collection proof preview" className="h-28 w-28 rounded-lg object-cover" />
                        <div className="space-y-2">
                          <p className="text-sm font-semibold text-emerald-800">Collection proof image ready</p>
                          <button type="button" onClick={() => setCollectionProofImage("")} disabled={uploadingProof || savingCollection} className="text-sm font-semibold text-red-600 underline disabled:opacity-50">Remove image</button>
                        </div>
                      </div>
                    ) : null}
                    <label className="block text-sm font-semibold text-slate-700">
                      Or paste an image URL (optional)
                      <input type="url" value={collectionProofImage} onChange={(event) => setCollectionProofImage(event.target.value)} disabled={uploadingProof || savingCollection} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" placeholder="https://example.com/collection-proof.jpg" />
                    </label>
                  </div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Collection notes (optional)
                    <textarea maxLength={1000} rows={3} value={collectionNotes} onChange={(event) => setCollectionNotes(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" placeholder="Add collection notes..." />
                  </label>
                  {collectionError ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{collectionError}</p> : null}
                  {collectionMessage ? <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{collectionMessage}</p> : null}
                  <button type="submit" disabled={savingCollection || uploadingProof} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
                    {uploadingProof ? "Uploading proof image..." : savingCollection ? "Saving collection..." : "Save collection details"}
                  </button>
                </form>
              </section>
            ) : null}

            {request.status === "COLLECTED" ? (
              <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-950">Calculate final collection fee</h3>
                <p className="mt-1 text-sm text-slate-600">The backend will calculate the fee using each actual weight and its saved price per kg.</p>
                <div className="mt-4 space-y-2 text-sm">
                  {request.items.map((item) => (
                    <div key={item._id} className="flex justify-between gap-3">
                      <span>{item.categoryName}: {item.actualWeightKg} kg × ৳{item.pricePerKg}</span>
                      <strong>৳{((item.actualWeightKg || 0) * item.pricePerKg).toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
                {feeError ? <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{feeError}</p> : null}
                {feeMessage ? <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{feeMessage}</p> : null}
                <button type="button" onClick={finalizeFee} disabled={finalizingFee} className="mt-5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
                  {finalizingFee ? "Calculating..." : "Calculate final fee"}
                </button>
              </section>
            ) : null}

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
