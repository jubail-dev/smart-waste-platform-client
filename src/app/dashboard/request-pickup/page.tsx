"use client";


import { notify } from "@/components/ui/toast-provider";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
}

interface CollectionArea {
  _id: string;
  areaName: string;
  cityOrDistrict: string;
  description: string;
}

interface RequestItem {
  category: string;
  estimatedWeightKg: string;
  description: string;
  wasteImage: string;
}

const timeSlots = ["08:00 AM - 11:00 AM", "11:00 AM - 02:00 PM", "02:00 PM - 05:00 PM"];

const steps = [
  "Select Categories",
  "Waste Details",
  "Pickup Information",
  "Review Request",
  "Submit",
];

export default function RequestPickupPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<CollectionArea[]>([]);
  const [items, setItems] = useState<RequestItem[]>([]);
  const [area, setArea] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [preferredPickupDate, setPreferredPickupDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImageFor, setUploadingImageFor] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Request could not be completed", error); }, [error]);
  const [success, setSuccess] = useState("");
  useEffect(() => { if (success) notify("success", "Pickup request submitted", `Request number: ${success}`); }, [success]);

  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    const today = new Date();
    const localDate = new Date(
      today.getTime() - today.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);

    setMinDate(localDate);
  }, []);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", { credentials: "include" });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const headers = { Authorization: `Bearer ${tokenData.token}` };
        const [categoryResponse, areaResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}${"/api/customer/waste-categories".startsWith("/") ? "/api/customer/waste-categories" : `/${"/api/customer/waste-categories"}`}`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}${"/api/customer/collection-areas".startsWith("/") ? "/api/customer/collection-areas" : `/${"/api/customer/collection-areas"}`}`, { headers }),
        ]);
        const [categoryResult, areaResult] = await Promise.all([
          categoryResponse.json(),
          areaResponse.json(),
        ]);

        if (!categoryResponse.ok || !categoryResult.success) {
          throw new Error(categoryResult.message || "Unable to load active waste categories.");
        }
        if (!areaResponse.ok || !areaResult.success) {
          throw new Error(areaResult.message || "Unable to load active collection areas.");
        }

        setCategories(categoryResult.data);
        setAreas(areaResult.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load request form.");
      } finally {
        setLoading(false);
      }
    };
    loadOptions();
  }, []);

  const selectedCategories = useMemo(
    () => items.map((item) => ({
      item,
      category: categories.find((category) => category._id === item.category),
    })).filter((entry) => entry.category),
    [items, categories]
  );

  const estimatedFee = selectedCategories.reduce(
    (total, entry) => total + Number(entry.item.estimatedWeightKg || 0) * (entry.category?.pricePerKg || 0),
    0
  );

  const updateItem = (categoryId: string, field: keyof RequestItem, value: string) => {
    setItems((current) => current.map((item) =>
      item.category === categoryId ? { ...item, [field]: value } : item
    ));
  };

  const uploadWasteImage = async (categoryId: string, file: File, input: HTMLInputElement) => {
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
      input.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Waste image size must not exceed 5 MB.");
      input.value = "";
      return;
    }

    setUploadingImageFor(categoryId);
    setError("");

    try {
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include" });
      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${"/api/uploads/waste-image".startsWith("/") ? "/api/uploads/waste-image" : `/${"/api/uploads/waste-image"}`}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenData.token}` },
        body: formData,
      });
      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.image) {
        throw new Error(result.message || "Unable to upload the waste image.");
      }

      updateItem(categoryId, "wasteImage", result.data.image);
      notify("success", "Waste image uploaded", "The image is securely saved to Cloudinary.");
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Waste image upload failed.";
      setError(message);
    } finally {
      setUploadingImageFor(null);
      input.value = "";
    }
  };

  const toggleCategory = (categoryId: string) => {
    setItems((current) => current.some((item) => item.category === categoryId)
      ? current.filter((item) => item.category !== categoryId)
      : [...current, { category: categoryId, estimatedWeightKg: "", description: "", wasteImage: "" }]
    );
  };

  const validateStep = () => {
    if (step === 0 && items.length === 0) return "Please select at least one waste category.";
    if (step === 1) {
      if (items.some((item) => !Number.isFinite(Number(item.estimatedWeightKg)) || Number(item.estimatedWeightKg) <= 0)) {
        return "Enter a valid estimated weight greater than 0 kg for every selected category.";
      }
      if (items.some((item) => item.description.length > 500 || item.wasteImage.length > 1000)) {
        return "Description or image URL is too long.";
      }
    }
    if (step === 2) {
      if (!area || !pickupAddress.trim() || !preferredPickupDate || !preferredTimeSlot) {
        return "Please complete all required pickup information.";
      }
      if (pickupAddress.trim().length > 500 || additionalInstructions.length > 1000) {
        return "Pickup address or instructions exceed the allowed length.";
      }
      if (new Date(`${preferredPickupDate}T23:59:59`) <= new Date()) {
        return "Please choose a future pickup date.";
      }
    }
    return "";
  };

  const nextStep = () => {
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const tokenResponse = await fetch("/api/auth/token", { credentials: "include" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${"/api/customer/requests".startsWith("/") ? "/api/customer/requests" : `/${"/api/customer/requests"}`}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            category: item.category,
            estimatedWeightKg: Number(item.estimatedWeightKg),
            description: item.description.trim(),
            wasteImage: item.wasteImage.trim(),
          })),
          area,
          pickupAddress: pickupAddress.trim(),
          preferredPickupDate,
          preferredTimeSlot,
          additionalInstructions: additionalInstructions.trim(),
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your collection request.");
      }

      setSuccess(result.data.requestNumber);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Request submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border bg-white p-12 text-center text-gray-600">Loading active categories and service areas...</div>;
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">✓</div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-emerald-700">Request submitted</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Your pickup request is received!</h1>
        <p className="mt-3 text-gray-600">Your request number is</p>
        <p className="mt-2 rounded-xl bg-slate-50 px-4 py-3 font-bold text-emerald-800">{success}</p>
        <p className="mt-4 text-sm text-gray-500">Status: REQUESTED · Payment: UNPAID. An Admin will review your request.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => router.push("/dashboard")} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800">Back to Dashboard</button>
          <button onClick={() => router.push("/dashboard")} className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50">Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Customer Portal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">Request Waste Pickup</h1>
        <p className="mt-2 text-gray-600">Complete these five steps to arrange your waste collection.</p>
      </div>

      <div className="mb-8 grid grid-cols-5 gap-2">
        {steps.map((label, index) => (
          <div key={label} className="min-w-0">
            <div className={`h-2 rounded-full ${index <= step ? "bg-emerald-600" : "bg-gray-200"}`} />
            <p className={`mt-2 truncate text-xs font-semibold sm:text-sm ${index === step ? "text-emerald-700" : "text-gray-500"}`}>{index + 1}. {label}</p>
          </div>
        ))}
      </div>

      {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={submitRequest} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        {step === 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900">Step 1: Select Waste Categories</h2>
            <p className="mt-1 text-sm text-gray-500">You can select multiple active categories in one request.</p>
            {categories.length === 0 ? (
              <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">No active waste categories are available. Please contact the Admin.</p>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {categories.map((category) => {
                  const checked = items.some((item) => item.category === category._id);
                  return (
                    <button type="button" key={category._id} onClick={() => toggleCategory(category._id)} className={`rounded-2xl border p-4 text-left transition ${checked ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500" : "border-gray-200 hover:border-emerald-300"}`}>
                      <div className="flex items-start gap-3">
                        <img src={category.image} alt={category.name} className="h-16 w-16 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900">{category.name}</p>
                          <p className="mt-1 text-sm text-gray-500">{category.description}</p>
                          <p className="mt-2 text-sm font-semibold text-emerald-700">৳{category.pricePerKg} / kg</p>
                        </div>
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-sm ${checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-300"}`}>{checked ? "✓" : ""}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {step === 1 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900">Step 2: Estimated Waste Quantity</h2>
            <p className="mt-1 text-sm text-gray-500">Add an estimated weight for each selected category. The Operator records actual weight after collection.</p>
            <div className="mt-6 space-y-5">
              {selectedCategories.map(({ item, category }) => category && (
                <div key={category._id} className="rounded-xl border border-gray-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-gray-900">{category.name}</h3>
                    <span className="text-sm font-semibold text-emerald-700">৳{category.pricePerKg} / kg</span>
                  </div>
                  <label className="mt-4 block text-sm font-medium text-gray-700">Estimated weight (kg) *</label>
                  <input type="number" min="0.01" step="0.01" required value={item.estimatedWeightKg} onChange={(event) => updateItem(item.category, "estimatedWeightKg", event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" placeholder="e.g. 5" />
                  <label className="mt-4 block text-sm font-medium text-gray-700">Description (optional)</label>
                  <textarea maxLength={500} rows={2} value={item.description} onChange={(event) => updateItem(item.category, "description", event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Describe the waste..." />
                  <label className="mt-4 block text-sm font-medium text-gray-700">Upload waste image (optional)</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/x-ms-bmp,image/tiff,image/avif"
                    disabled={uploadingImageFor === item.category}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadWasteImage(item.category, file, event.target);
                    }}
                    className="mt-1 block w-full cursor-pointer rounded-xl border border-gray-300 bg-white text-sm text-gray-700 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100 disabled:opacity-60"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    JPG, PNG, WebP, GIF, BMP, TIFF or AVIF · Maximum 5 MB.
                    {uploadingImageFor === item.category ? " Uploading to Cloudinary..." : ""}
                  </p>
                  {item.wasteImage && (
                    <div className="mt-3 flex items-center gap-3 rounded-xl bg-emerald-50 p-3">
                      <img src={item.wasteImage} alt={`Uploaded ${category.name} waste`} className="h-16 w-16 rounded-lg border border-emerald-100 object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-emerald-800">Waste image attached</p>
                        <p className="truncate text-xs text-emerald-700">Cloudinary image URL saved to this request.</p>
                      </div>
                      <button type="button" onClick={() => updateItem(item.category, "wasteImage", "")} className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-white">
                        Remove
                      </button>
                    </div>
                  )}
                  <label className="mt-4 block text-sm font-medium text-gray-700">Or paste an image URL</label>
                  <input type="url" maxLength={1000} value={item.wasteImage} onChange={(event) => updateItem(item.category, "wasteImage", event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500" placeholder="https://..." />
                </div>
              ))}
            </div>
          </section>
        )}

        {step === 2 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900">Step 3: Pickup Information</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Pickup address *</label>
                <textarea required maxLength={500} rows={3} value={pickupAddress} onChange={(event) => setPickupAddress(event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500" placeholder="House, road, area and nearby landmark" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Active service area *</label>
                <select required value={area} onChange={(event) => setArea(event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-emerald-500">
                  <option value="">Select area</option>
                  {areas.map((entry) => <option key={entry._id} value={entry._id}>{entry.areaName} — {entry.cityOrDistrict}</option>)}
                </select>
                {areas.length === 0 && <p className="mt-1 text-xs text-amber-700">No active service areas are available.</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Preferred pickup date *</label>
                <input type="date" required min={minDate} value={preferredPickupDate} onChange={(event) => setPreferredPickupDate(event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Preferred time slot *</label>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {timeSlots.map((slot) => <button type="button" key={slot} onClick={() => setPreferredTimeSlot(slot)} className={`rounded-xl border px-3 py-3 text-sm font-medium ${preferredTimeSlot === slot ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-gray-200 text-gray-700 hover:border-emerald-300"}`}>{slot}</button>)}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Additional instructions (optional)</label>
                <textarea maxLength={1000} rows={3} value={additionalInstructions} onChange={(event) => setAdditionalInstructions(event.target.value)} className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Any directions for the collection team..." />
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900">Step 4: Review Your Request</h2>
            <div className="mt-6 overflow-hidden rounded-xl border border-gray-200">
              <div className="grid grid-cols-3 bg-gray-50 px-4 py-3 text-xs font-semibold uppercase text-gray-500"><span>Category</span><span>Weight / Unit price</span><span className="text-right">Estimated fee</span></div>
              {selectedCategories.map(({ item, category }) => category && <div key={category._id} className="grid grid-cols-3 border-t border-gray-100 px-4 py-4 text-sm"><span className="font-medium text-gray-800">{category.name}</span><span className="text-gray-600">{item.estimatedWeightKg} kg × ৳{category.pricePerKg}</span><span className="text-right font-semibold text-gray-900">৳{(Number(item.estimatedWeightKg) * category.pricePerKg).toFixed(2)}</span></div>)}
              <div className="flex items-center justify-between border-t border-gray-200 bg-emerald-50 px-4 py-4"><span className="font-semibold text-emerald-900">Estimated collection fee</span><span className="text-xl font-bold text-emerald-800">৳{estimatedFee.toFixed(2)}</span></div>
            </div>
            <div className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-5 text-sm sm:grid-cols-2">
              <div><p className="text-gray-500">Pickup area</p><p className="mt-1 font-semibold text-gray-900">{areas.find((entry) => entry._id === area)?.areaName || "—"}, {areas.find((entry) => entry._id === area)?.cityOrDistrict || ""}</p></div>
              <div><p className="text-gray-500">Pickup address</p><p className="mt-1 font-semibold text-gray-900">{pickupAddress}</p></div>
              <div><p className="text-gray-500">Preferred date</p><p className="mt-1 font-semibold text-gray-900">{preferredPickupDate}</p></div>
              <div><p className="text-gray-500">Preferred time slot</p><p className="mt-1 font-semibold text-gray-900">{preferredTimeSlot}</p></div>
              {additionalInstructions && <div className="sm:col-span-2"><p className="text-gray-500">Additional instructions</p><p className="mt-1 font-semibold text-gray-900">{additionalInstructions}</p></div>}
            </div>
            <p className="mt-4 text-xs text-gray-500">This is an estimate based on current Admin pricing. Final fee is calculated using actual collected weight.</p>
          </section>
        )}

        {step === 4 && (
          <section className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">♻</div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">Ready to submit?</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-gray-600">Your request will be saved with status REQUESTED and payment status UNPAID. You cannot approve the request or assign an Operator yourself.</p>
            <p className="mt-4 text-lg font-bold text-emerald-800">Estimated fee: ৳{estimatedFee.toFixed(2)}</p>
          </section>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-6">
          <button type="button" disabled={step === 0 || submitting} onClick={() => { setError(""); setStep((current) => current - 1); }} className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40">Back</button>
          {step < 4 ? (
            <button type="button" disabled={(step === 0 && categories.length === 0) || (step === 2 && areas.length === 0)} onClick={nextStep} className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">Continue</button>
          ) : (
            <button type="submit" disabled={submitting || uploadingImageFor !== null} className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Submitting..." : uploadingImageFor !== null ? "Uploading image..." : "Submit Pickup Request"}</button>
          )}
        </div>
      </form>
    </div>
  );
}
