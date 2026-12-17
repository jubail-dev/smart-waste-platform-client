
"use client";

import { useEffect, useState } from "react";

interface DashboardStatistics {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollected: number;
  totalAmountPaid: number;
}

interface DashboardData {
  statistics: DashboardStatistics;
  recentRequests: {
    _id: string;
    requestNumber: string;
    status: string;
    areaName: string;
    createdAt: string;
  }[];
}

const initialStatistics: DashboardStatistics = {
  totalRequests: 0,
  pendingRequests: 0,
  scheduledPickups: 0,
  completedCollections: 0,
  totalWasteCollected: 0,
  totalAmountPaid: 0,
};

const statisticCards = [
  {
    title: "Total Requests",
    key: "totalRequests",
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Pending Requests",
    key: "pendingRequests",
    color: "bg-amber-50 text-amber-700",
  },
  {
    title: "Scheduled Pickups",
    key: "scheduledPickups",
    color: "bg-purple-50 text-purple-700",
  },
  {
    title: "Completed Collections",
    key: "completedCollections",
    color: "bg-green-50 text-green-700",
  },
  {
    title: "Total Waste Collected",
    key: "totalWasteCollected",
    color: "bg-teal-50 text-teal-700",
    suffix: " kg",
  },
  {
    title: "Total Amount Paid",
    key: "totalAmountPaid",
    color: "bg-indigo-50 text-indigo-700",
    prefix: "৳ ",
  },
] as const;

export default function CustomerDashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData>({
    statistics: initialStatistics,
    recentRequests: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const tokenResponse = await fetch("/api/auth/token", {
          credentials: "include",
        });

        if (!tokenResponse.ok) {
          throw new Error("Unable to retrieve authentication token.");
        }

        const tokenData = await tokenResponse.json();

        if (!tokenData.token) {
          throw new Error("Authentication token is missing.");
        }

        const apiResponse = await fetch(
          "http://localhost:5000/api/customer/dashboard",
          {
            headers: {
              Authorization: `Bearer ${tokenData.token}`,
            },
          }
        );

        const result = await apiResponse.json();

        if (!apiResponse.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load dashboard data."
          );
        }

        setDashboard(result.data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Customer Portal
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Customer Dashboard
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your waste collection activities and track your progress.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
            <p className="font-medium text-gray-600">
              Loading your dashboard...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="font-medium text-red-700">{error}</p>
          </div>
        ) : (
          <>
            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                Overview
              </h2>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {statisticCards.map((card) => {
                  const value =
                    dashboard.statistics[card.key];

                  return (
                    <div
                      key={card.key}
                      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                    >
                      <p className="text-sm font-medium text-gray-500">
                        {card.title}
                      </p>

                      <p
                        className={`mt-4 inline-flex rounded-lg px-4 py-2 text-2xl font-bold ${card.color}`}
                      >
                        {"prefix" in card ? card.prefix : ""}
                        {value.toLocaleString()}
                        {"suffix" in card ? card.suffix : ""}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900">
                Recent Collection Requests
              </h2>

              {dashboard.recentRequests.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-medium text-gray-700">
                    No collection requests yet.
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Your recent collection requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-4 py-3">Request ID</th>
                        <th className="px-4 py-3">Area</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboard.recentRequests.map((request) => (
                        <tr
                          key={request._id}
                          className="border-b last:border-0"
                        >
                          <td className="px-4 py-4 font-medium text-gray-900">
                            {request.requestNumber}
                          </td>

                          <td className="px-4 py-4 text-gray-600">
                            {request.areaName}
                          </td>

                          <td className="px-4 py-4">
                            {request.status}
                          </td>

                          <td className="px-4 py-4 text-gray-600">
                            {new Date(
                              request.createdAt
                            ).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
