
"use client";

import { apiUrl } from "@/lib/api";

import { useEffect, useState } from "react";

interface DashboardStatistics {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollected: number;
  totalAmountPaid: number;
}

type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

type StatusOverview = Record<RequestStatus, number>;

interface RecentRequest {
  _id: string;
  requestNumber: string;
  status: RequestStatus;
  areaName: string;
  createdAt: string;
}

interface DashboardData {
  statistics: DashboardStatistics;
  statusOverview: StatusOverview;
  recentRequests: RecentRequest[];
}

const initialStatistics: DashboardStatistics = {
  totalRequests: 0,
  pendingRequests: 0,
  scheduledPickups: 0,
  completedCollections: 0,
  totalWasteCollected: 0,
  totalAmountPaid: 0,
};

const initialStatusOverview: StatusOverview = {
  REQUESTED: 0,
  APPROVED: 0,
  REJECTED: 0,
  SCHEDULED: 0,
  COLLECTED: 0,
  AWAITING_PAYMENT: 0,
  PAID: 0,
  COMPLETED: 0,
  CANCELLED: 0,
};

const statisticCards = [
  {
    title: "Total Requests",
    key: "totalRequests",
    icon: "📋",
    color: "bg-blue-50 text-blue-700",
    iconColor: "bg-blue-100",
  },
  {
    title: "Pending Requests",
    key: "pendingRequests",
    icon: "⏳",
    color: "bg-amber-50 text-amber-700",
    iconColor: "bg-amber-100",
  },
  {
    title: "Scheduled Pickups",
    key: "scheduledPickups",
    icon: "📅",
    color: "bg-purple-50 text-purple-700",
    iconColor: "bg-purple-100",
  },
  {
    title: "Completed Collections",
    key: "completedCollections",
    icon: "✓",
    color: "bg-green-50 text-green-700",
    iconColor: "bg-green-100",
  },
  {
    title: "Total Waste Collected",
    key: "totalWasteCollected",
    icon: "♻️",
    color: "bg-teal-50 text-teal-700",
    iconColor: "bg-teal-100",
    suffix: " kg",
  },
  {
    title: "Total Amount Paid",
    key: "totalAmountPaid",
    icon: "৳",
    color: "bg-indigo-50 text-indigo-700",
    iconColor: "bg-indigo-100",
    prefix: "৳ ",
  },
] as const;

const statusItems: {
  key: RequestStatus;
  label: string;
  color: string;
  barColor: string;
}[] = [
  {
    key: "REQUESTED",
    label: "Requested",
    color: "text-blue-700 bg-blue-50",
    barColor: "bg-blue-500",
  },
  {
    key: "APPROVED",
    label: "Approved",
    color: "text-green-700 bg-green-50",
    barColor: "bg-green-500",
  },
  {
    key: "REJECTED",
    label: "Rejected",
    color: "text-red-700 bg-red-50",
    barColor: "bg-red-500",
  },
  {
    key: "SCHEDULED",
    label: "Scheduled",
    color: "text-purple-700 bg-purple-50",
    barColor: "bg-purple-500",
  },
  {
    key: "COLLECTED",
    label: "Collected",
    color: "text-teal-700 bg-teal-50",
    barColor: "bg-teal-500",
  },
  {
    key: "AWAITING_PAYMENT",
    label: "Awaiting Payment",
    color: "text-amber-700 bg-amber-50",
    barColor: "bg-amber-500",
  },
  {
    key: "PAID",
    label: "Paid",
    color: "text-indigo-700 bg-indigo-50",
    barColor: "bg-indigo-500",
  },
  {
    key: "COMPLETED",
    label: "Completed",
    color: "text-emerald-700 bg-emerald-50",
    barColor: "bg-emerald-500",
  },
  {
    key: "CANCELLED",
    label: "Cancelled",
    color: "text-gray-700 bg-gray-100",
    barColor: "bg-gray-500",
  },
];

function getStatusStyle(status: RequestStatus) {
  return (
    statusItems.find((item) => item.key === status) ??
    statusItems[0]
  );
}

function formatStatus(status: RequestStatus) {
  return status.replaceAll("_", " ");
}

export default function CustomerDashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData>({
    statistics: initialStatistics,
    statusOverview: initialStatusOverview,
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
          apiUrl("/api/customer/dashboard"),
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

        setDashboard({
          statistics: result.data.statistics,
          statusOverview: result.data.statusOverview,
          recentRequests: result.data.recentRequests,
        });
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

  const totalStatusRequests = Object.values(
    dashboard.statusOverview
  ).reduce((total, count) => total + count, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Customer Portal
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Customer Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-600 sm:text-base">
            Manage your waste collection activities and track your
            recycling progress.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
            <p className="mt-4 font-medium text-gray-600">
              Loading your dashboard...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-800">
              Unable to load dashboard
            </h2>
            <p className="mt-2 text-sm text-red-700">{error}</p>
          </div>
        ) : (
          <>
            <section>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Overview
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Your collection activity at a glance
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {statisticCards.map((card) => {
                  const value = dashboard.statistics[card.key];

                  return (
                    <div
                      key={card.key}
                      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                          {card.title}
                        </p>

                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${card.iconColor}`}
                        >
                          {card.icon}
                        </div>
                      </div>

                      <p
                        className={`mt-5 inline-flex rounded-xl px-4 py-2 text-2xl font-bold ${card.color}`}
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

            <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Request Status Overview
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Track the progress of all your collection requests
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-50 px-4 py-2">
                  <p className="text-xs font-medium text-emerald-700">
                    Total Requests
                  </p>
                  <p className="text-xl font-bold text-emerald-800">
                    {totalStatusRequests}
                  </p>
                </div>
              </div>

              <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                {statusItems.map((item) => {
                  const count = dashboard.statusOverview[item.key];
                  const percentage =
                    totalStatusRequests > 0
                      ? (count / totalStatusRequests) * 100
                      : 0;

                  return (
                    <div key={item.key}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${item.color}`}
                        >
                          {item.label}
                        </span>

                        <span className="text-sm font-bold text-gray-800">
                          {count}
                        </span>
                      </div>

                      <div
                        className="h-2.5 overflow-hidden rounded-full bg-gray-100"
                        role="progressbar"
                        aria-label={`${item.label} requests`}
                        aria-valuenow={Math.round(percentage)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${item.barColor}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Recent Collection Requests
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your latest waste collection activities
                </p>
              </div>

              {dashboard.recentRequests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl">
                    ♻️
                  </div>

                  <p className="mt-4 font-semibold text-gray-800">
                    No collection requests yet
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Your recent collection requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-4 py-4 font-semibold">
                          Request ID
                        </th>
                        <th className="px-4 py-4 font-semibold">
                          Area
                        </th>
                        <th className="px-4 py-4 font-semibold">
                          Status
                        </th>
                        <th className="px-4 py-4 font-semibold">
                          Request Date
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboard.recentRequests.map((request) => {
                        const statusStyle = getStatusStyle(
                          request.status
                        );

                        return (
                          <tr
                            key={request._id}
                            className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                          >
                            <td className="px-4 py-4 font-semibold text-gray-900">
                              {request.requestNumber}
                            </td>

                            <td className="px-4 py-4 text-gray-600">
                              {request.areaName || "—"}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`inline-flex rounded-lg px-3 py-1.5 text-xs font-semibold ${statusStyle.color}`}
                              >
                                {formatStatus(request.status)}
                              </span>
                            </td>

                            <td className="px-4 py-4 text-gray-600">
                              {new Date(
                                request.createdAt
                              ).toLocaleDateString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
