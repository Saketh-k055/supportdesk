"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  LoaderCircle,
  MessageSquare,
  UserCheck,
  RefreshCw,
  BellOff,
} from "lucide-react";

type NotificationType =
  | "TICKET_ASSIGNED"
  | "TICKET_STATUS_CHANGED"
  | "NEW_COMMENT";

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
};

function NotificationIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case "TICKET_ASSIGNED":
      return <UserCheck size={18} className="text-indigo-600" />;

    case "TICKET_STATUS_CHANGED":
      return <RefreshCw size={18} className="text-amber-600" />;

    case "NEW_COMMENT":
      return <MessageSquare size={18} className="text-green-600" />;

    default:
      return <Bell size={18} />;
  }
}

export default function NotificationBell() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  // Fetch notifications
  const loadNotifications = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/notifications", {
        cache: "no-store",
      });

      const result = (await response.json()) as NotificationResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load notifications");
      }

      setNotifications(result.data ?? []);
      setUnreadCount(result.unreadCount ?? 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load notifications",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load notifications when component mounts
  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  // Automatically refresh notifications every 30 seconds
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void loadNotifications();
    }, 30_000);

    // Refresh when the user returns to the browser tab
    const handleFocus = () => {
      void loadNotifications();
    };

    window.addEventListener("focus", handleFocus);

    // Cleanup when component unmounts
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadNotifications]);
  // Refresh whenever dropdown opens
  useEffect(() => {
    if (isOpen) {
      void loadNotifications();
    }
  }, [isOpen, loadNotifications]);

  // Mark one notification as read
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
        throw new Error(result.message || "Unable to update notifications");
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

  // Open related ticket after marking notification as read
  async function handleNotificationClick(notification: NotificationItem) {
    const success = await markAsRead(notification);

    if (!success) return;

    setIsOpen(false);

    if (notification.ticket) {
      router.push(`/tickets/${notification.ticket.id}`);
    }
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/10 sm:hidden"
          />

          <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-[380px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <div>
                <h2 className="font-bold text-slate-900">Notifications</h2>

                <p className="mt-1 text-xs text-slate-500">
                  {unreadCount} unread notifications
                </p>
              </div>

              <button
                type="button"
                onClick={markAllAsRead}
                disabled={unreadCount === 0 || updating}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                {updating ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <CheckCheck size={15} />
                )}
                Mark all as read
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600">
                {error}
              </div>
            )}

            {/* Notification List */}
            <div className="max-h-[420px] overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <LoaderCircle
                    size={26}
                    className="animate-spin text-indigo-600"
                  />

                  <p className="mt-3 text-sm text-slate-500">
                    Loading notifications...
                  </p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <BellOff size={25} />
                  </div>

                  <p className="mt-4 font-semibold text-slate-700">
                    No notifications yet
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    New ticket activity will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    type="button"
                    key={notification.id}
                    onClick={() => void handleNotificationClick(notification)}
                    className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                      notification.isRead ? "bg-white" : "bg-indigo-50/50"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                      <NotificationIcon type={notification.type} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {notification.title}
                        </p>

                        {!notification.isRead && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        )}
                      </div>

                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {notification.message}
                      </p>

                      {notification.ticket && (
                        <p className="mt-1 truncate text-xs font-medium text-indigo-600">
                          {notification.ticket.title}
                        </p>
                      )}

                      <p className="mt-2 text-[11px] text-slate-400">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center">
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View All Notifications
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
