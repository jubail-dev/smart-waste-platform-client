"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: "REQUEST" | "PAYMENT" | "COLLECTION" | "RECYCLING" | "SYSTEM";
  isRead: boolean;
  createdAt: string;
  readAt?: string | null;
  relatedRequest?: string | { _id?: string } | null;
}

interface NotificationsResponse {
  success: boolean;
  message?: string;
  data?: {
    notifications: NotificationItem[];
    unreadCount: number;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? ""
).replace(/\/$/, "");

async function readJsonResponse<T>(response: Response): Promise<T> {
  const responseText = await response.text();

  try {
    return JSON.parse(responseText) as T;
  } catch {
    if (response.status === 429) {
      throw new Error("Too many requests. Please wait a moment, then try again.");
    }

    throw new Error(
      `The server returned an unexpected response (HTTP ${response.status}). Please try again.`
    );
  }
}

function getRelativeTime(value: string) {
  const date = new Date(value);
  const elapsed = Date.now() - date.getTime();

  if (!Number.isFinite(elapsed)) return "Recently";

  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
}

export default function NotificationBell() {
  const { data: session, isPending } = authClient.useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [busyId, setBusyId] = useState("");
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hasLoadedRef = useRef(false);
  const isFetchingRef = useRef(false);
  const userId = session?.user?.id;

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Your session could not be verified. Please sign in again.");
    }

    const result = await readJsonResponse<{ token?: string }>(response);

    if (!result.token) {
      throw new Error("A valid access token was not returned.");
    }

    return result.token;
  }, []);

  const loadNotifications = useCallback(async () => {
    if (!userId || isFetchingRef.current) return;

    isFetchingRef.current = true;
    setIsLoading(true);
    setErrorMessage("");

    try {
      const token = await getToken();
      const response = await fetch(
        `${apiBaseUrl}/api/notifications?page=1&limit=10`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );

      const result = await readJsonResponse<NotificationsResponse>(response);

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Notifications could not be loaded.");
      }

      setNotifications(result.data.notifications);
      setUnreadCount(result.data.unreadCount);
      hasLoadedRef.current = true;
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading notifications."
      );
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
    }
  }, [getToken, userId]);

  useEffect(() => {
    let active = true;
    hasLoadedRef.current = false;

    if (userId) {
      const load = async () => {
        await Promise.resolve();
        if (active) await loadNotifications();
      };
      void load();
      return () => { active = false; };
    }

    const reset = async () => {
      await Promise.resolve();
      if (active) {
        setNotifications([]);
        setUnreadCount(0);
        setIsOpen(false);
      }
    };
    void reset();
    return () => { active = false; };
  }, [loadNotifications, userId]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const updateReadStatus = async (
    notificationId: string,
    action: "read" | "unread"
  ) => {
    setBusyId(notificationId);
    setErrorMessage("");

    try {
      const token = await getToken();
      const response = await fetch(
        `${apiBaseUrl}/api/notifications/${notificationId}/${action}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = (await readJsonResponse(response)) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Notification could not be updated.");
      }

      await loadNotifications();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusyId("");
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    setIsMarkingAll(true);
    setErrorMessage("");

    try {
      const token = await getToken();
      const response = await fetch(
        `${apiBaseUrl}/api/notifications/read-all`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = (await readJsonResponse(response)) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Notifications could not be updated.");
      }

      await loadNotifications();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  if (isPending || !session?.user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          const nextOpen = !isOpen;
          setIsOpen(nextOpen);
          if (nextOpen && !hasLoadedRef.current) void loadNotifications();
        }}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-emerald-900/10 bg-white/85 text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-white hover:text-emerald-800 hover:shadow-md"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[10px] font-extrabold leading-none text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-2xl shadow-slate-900/15"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Notifications
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {unreadCount} unread {unreadCount === 1 ? "message" : "messages"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadNotifications()}
              disabled={isLoading}
              aria-label="Refresh notifications"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              >
                <path
                  d="M20 7v5h-5M4 17v-5h5M5.6 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.4-3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {unreadCount > 0 && (
            <div className="flex justify-end border-b border-slate-100 px-4 py-2">
              <button
                type="button"
                onClick={() => void markAllAsRead()}
                disabled={isMarkingAll}
                className="text-xs font-bold text-emerald-700 transition hover:text-emerald-900 disabled:opacity-50"
              >
                {isMarkingAll ? "Updating..." : "Mark all as read"}
              </button>
            </div>
          )}

          <div className="max-h-[min(65vh,440px)] overflow-y-auto">
            {selectedNotification ? (
              <div className="p-4">
                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  className="mb-4 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  <span aria-hidden="true">←</span> Back to notifications
                </button>
                <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white p-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 shadow-sm">
                      {selectedNotification.type}
                    </span>
                    <span className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${selectedNotification.isRead ? "bg-slate-100 text-slate-600" : "bg-emerald-100 text-emerald-800"}`}>
                      {selectedNotification.isRead ? "Read" : "Unread"}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold leading-6 text-slate-900">
                    {selectedNotification.title}
                  </h3>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {selectedNotification.message}
                  </p>
                  <div className="mt-5 space-y-3 border-t border-emerald-900/10 pt-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date & time</p>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {new Date(selectedNotification.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                      </p>
                    </div>
                    {selectedNotification.relatedRequest && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Related request ID</p>
                        <p className="mt-1 break-all font-mono text-xs font-semibold text-slate-700">
                          {typeof selectedNotification.relatedRequest === "string"
                            ? selectedNotification.relatedRequest
                            : selectedNotification.relatedRequest._id || "Request linked"}
                        </p>
                      </div>
                    )}
                    {selectedNotification.readAt && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Read at</p>
                        <p className="mt-1 text-xs font-semibold text-slate-700">
                          {new Date(selectedNotification.readAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : isLoading && notifications.length === 0 ? (
              <div className="space-y-3 p-4" aria-label="Loading notifications">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="animate-pulse space-y-2">
                    <div className="h-3 w-2/3 rounded bg-slate-100" />
                    <div className="h-3 w-full rounded bg-slate-100" />
                    <div className="h-2.5 w-1/4 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : errorMessage ? (
              <div className="p-6 text-center">
                <p className="text-sm text-rose-600">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => void loadNotifications()}
                  className="mt-3 text-xs font-bold text-emerald-700 hover:text-emerald-900"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                    <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  You are all caught up
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  New updates will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.map((notification) => (
                  <li
                    key={notification._id}
                    className={`px-4 py-4 transition hover:bg-emerald-50/50 ${notification.isRead ? "bg-white" : "bg-emerald-50/60"}`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${notification.isRead ? "bg-slate-100 text-slate-500" : "bg-emerald-100 text-emerald-800"}`}
                        aria-hidden="true"
                      >
                        {notification.type === "PAYMENT"
                          ? "৳"
                          : notification.type === "COLLECTION"
                            ? "♻"
                            : notification.type === "RECYCLING"
                              ? "↻"
                              : notification.type === "SYSTEM"
                                ? "i"
                                : "▤"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={async () => {
                            setSelectedNotification(notification);
                            if (!notification.isRead) {
                              await updateReadStatus(notification._id, "read");
                              setSelectedNotification({ ...notification, isRead: true, readAt: new Date().toISOString() });
                            }
                          }}
                          className="block w-full text-left"
                          aria-label={`View notification: ${notification.title}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">
                              {notification.title}
                            </p>
                            {!notification.isRead && (
                              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                            {notification.message}
                          </p>
                        </button>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400">
                            {getRelativeTime(notification.createdAt)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void updateReadStatus(
                                notification._id,
                                notification.isRead ? "unread" : "read"
                              )
                            }
                            disabled={busyId === notification._id}
                            className="text-[11px] font-bold text-emerald-700 transition hover:text-emerald-900 disabled:opacity-50"
                          >
                            {busyId === notification._id
                              ? "Updating..."
                              : notification.isRead
                                ? "Mark unread"
                                : "Mark as read"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
            <p className="text-center text-[11px] font-medium text-slate-500">
              Showing your 10 most recent notifications
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
