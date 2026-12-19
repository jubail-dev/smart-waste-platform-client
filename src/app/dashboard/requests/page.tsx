"use client";

import { notify } from "@/components/ui/toast-provider";

import Link from "next/link";
import { useEffect, useState } from "react";

type CollectionRequest = {
  _id: string;
  requestNumber: string;
  areaName: string;
  pickupAddress: string;
  preferredPickupDate: string;
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee: number | null;
  createdAt: string;
};

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-blue-50 text-blue-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  SCHEDULED: "bg-violet-50 text-violet-700",
  COLLECTED: "bg-cyan-50 text-cyan-700",
  AWAITING_PAYMENT: "bg-amber-50 text-amber-700",
  PAID: "bg-indigo-50 text-indigo-700",
  COMPLETED: "bg-green-50 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "Something needs attention", error); }, [error]);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const tokenResponse = await fetch("/api/auth/token", {
          credentials: "include",
        });
        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error("Please login again to view your requests.");
        }

        const response = await fetch("http://localhost:5000/api/customer/requests", {
          headers: { Authorization: `Bearer ${tokenData.token}` },
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load your requests.");
        }

        setRequests(result.data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Customer Portal</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">My Collection Requests</h1>
          <p className="mt-2 text-sm text-gray-600">View and track all your waste collection requests.</p>
        </div>
        <Link href="/dashboard/request-pickup" className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700">
          + New Pickup Request
        </Link>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 text-sm text-gray-600">Loading your requests...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-gray-800">No collection requests yet</p>
          <p className="mt-2 text-sm text-gray-500">Your submitted pickup requests will appear here.</p>
          <Link href="/dashboard/request-pickup" className="mt-5 inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">Create your first request</Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Request ID</th>
                  <th className="px-6 py-4 font-semibold">Area</th>
                  <th className="px-6 py-4 font-semibold">Pickup Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Final Fee</th>
                  <th className="px-6 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {requests.map((request) => (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-900">{request.requestNumber}</td>
                    <td className="px-6 py-4 text-gray-600">{request.areaName || "—"}</td>
                    <td className="px-6 py-4 text-gray-600">{new Date(request.preferredPickupDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4"><span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[request.status] || "bg-gray-100 text-gray-700"}`}>{request.status.replaceAll("_", " ")}</span></td>
                    <td className="px-6 py-4 font-semibold text-gray-800">{request.finalFee == null ? "Not calculated" : `৳${request.finalFee.toFixed(2)}`}</td>
                    <td className="px-6 py-4 text-right"><Link href={`/dashboard/requests/${request._id}`} className="font-semibold text-emerald-700 hover:text-emerald-800">View Details →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
