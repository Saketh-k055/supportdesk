"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

import {
  Bell,
  BellOff,
  CheckCheck,
  MessageSquare,
  UserCheck,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Ticket,
} from "lucide-react";

type NotificationType =
  | "TICKET_ASSIGNED"
  | "TICKET_STATUS_CHANGED"
  | "NEW_COMMENT";

type ReadFilter = "all" | "read" | "unread";

type TypeFilter = "all" | NotificationType;

type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  ticket: {
    id: string;
    title: string;
  } | null;
};

type NotificationResponse = {
  success: boolean;
  message?: string;
  data?: NotificationItem[];
  unreadCount?: number;
  pagination?: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
};

function NotificationIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case "TICKET_ASSIGNED":
      return <UserCheck size={20} className="text-indigo-600" />;

    case "TICKET_STATUS_CHANGED":
      return <RefreshCw size={20} className="text-amber-600" />;

    case "NEW_COMMENT":
      return <MessageSquare size={20} className="text-green-600" />;

    default:
      return <Bell size={20} className="text-slate-500" />;
  }
}

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const limit = 10;

  // Fetch notifications
  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (typeFilter !== "all") {
        params.set("type", typeFilter);
      }

      if (readFilter !== "all") {
        params.set("read", readFilter);
      }

      const response = await fetch(`/api/notifications?${params.toString()}`, {
        cache: "no-store",
      });

      const result = (await response.json()) as NotificationResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load notifications");
      }

      setNotifications(result.data ?? []);
      setUnreadCount(result.unreadCount ?? 0);
      setTotalCount(result.pagination?.totalCount ?? 0);
      setTotalPages(result.pagination?.totalPages ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, readFilter]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  // Mark an individual notification as read
  async function markAsRead(notification: NotificationItem) {
    if (notification.isRead) return true;

    try {
      const response = await fetch(
        `/api/notifications/${encodeURIComponent(notification.id)}`,
        {
          method: "PATCH",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to mark notification as read",
        );
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item,
        ),
      );

      setUnreadCount((count) => Math.max(0, count - 1));

      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update notification",
      );

      return false;
    }
  }

  // Mark all notifications as read
  async function markAllAsRead() {
    if (unreadCount === 0) return;

    setUpdating(true);
    setError("");

    try {
      const response = await fetch("/api/notifications/read-all", {
        method: "PATCH",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to mark notifications as read",
        );
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update notifications",
      );
    } finally {
      setUpdating(false);
    }
  }

  // Open related ticket
  async function handleNotificationClick(notification: NotificationItem) {
    const success = await markAsRead(notification);

    if (!success) return;

    if (notification.ticket) {
      router.push(`/tickets/${notification.ticket.id}`);
    }
  }

  // Change filters and reset pagination
  function handleTypeFilter(value: TypeFilter) {
    setTypeFilter(value);
    setPage(1);
  }

  function handleReadFilter(value: ReadFilter) {
    setReadFilter(value);
    setPage(1);
  }

  const displayedTotalPages = Math.max(totalPages, 1);

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      {/* Page Header */}
      <section>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Bell size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>

            <p className="mt-1 text-sm text-slate-500">
              Stay updated with your support ticket activities.
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Notifications
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {totalCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Unread Notifications
          </p>

          <h2 className="mt-2 text-3xl font-bold text-indigo-600">
            {unreadCount}
          </h2>
        </div>
      </section>

      {/* Filters and Actions */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Type Filter */}
          <div>
            <label
              htmlFor="typeFilter"
              className="mb-2 block text-xs font-semibold text-slate-500"
            >
              Notification Type
            </label>

            <select
              id="typeFilter"
              value={typeFilter}
              onChange={(e) => handleTypeFilter(e.target.value as TypeFilter)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="all">All Types</option>
              <option value="TICKET_ASSIGNED">Ticket Assigned</option>
              <option value="TICKET_STATUS_CHANGED">Status Changed</option>
              <option value="NEW_COMMENT">New Comment</option>
            </select>
          </div>

          {/* Read Filter */}
          <div>
            <label
              htmlFor="readFilter"
              className="mb-2 block text-xs font-semibold text-slate-500"
            >
              Read Status
            </label>

            <select
              id="readFilter"
              value={readFilter}
              onChange={(e) => handleReadFilter(e.target.value as ReadFilter)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="all">All Notifications</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0 || updating}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updating ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <CheckCheck size={17} />
          )}
          Mark All as Read
        </button>
      </section>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Notification List */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-900">All Notifications</h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {notifications.length} of {totalCount} notifications
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
            Page {page}
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle size={32} className="animate-spin text-indigo-600" />

            <p className="mt-3 text-sm text-slate-500">
              Loading notifications...
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <BellOff size={28} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              No notifications found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your filters or check back when new ticket activity
              occurs.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${
                  notification.isRead ? "bg-white" : "bg-indigo-50/30"
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                  <NotificationIcon type={notification.type} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {notification.title}
                    </h3>

                    {!notification.isRead && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">
                        UNREAD
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {notification.message}
                  </p>

                  {notification.ticket && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-indigo-600">
                      <Ticket size={14} />

                      <span className="font-medium">
                        {notification.ticket.title}
                      </span>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-slate-400">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {!notification.isRead && (
                    <button
                      type="button"
                      onClick={() => void markAsRead(notification)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Mark as Read
                    </button>
                  )}

                  {notification.ticket && (
                    <button
                      type="button"
                      onClick={() => void handleNotificationClick(notification)}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Open Ticket
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 p-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Page {page} of {displayedTotalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((previous) => previous - 1)}
                disabled={page <= 1 || loading}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => setPage((previous) => previous + 1)}
                disabled={page >= displayedTotalPages || loading}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
