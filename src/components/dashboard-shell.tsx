"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import NotificationBell from "@/components/notification-bell";
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Users,
  Tags,
  UserRound,
  LogOut,
  Menu,
  X,
  Headset,
} from "lucide-react";

type UserRole = "ADMIN" | "USER";

type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

type DashboardShellProps = {
  user: AppUser;
  children: ReactNode;
};

const commonLinks = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Tickets",
    href: "/tickets",
    icon: Ticket,
  },
  {
    label: "Create Ticket",
    href: "/tickets/create",
    icon: PlusCircle,
  },
  {
    label: "My Profile",
    href: "/profile",
    icon: UserRound,
  },
];

const adminLinks = [
  {
    label: "Manage Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    label: "All Tickets",
    href: "/admin/tickets",
    icon: Ticket,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: Tags,
  },
];

export default function DashboardShell({
  user,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const navigation =
    user.role === "ADMIN" ? [...commonLinks, ...adminLinks] : commonLinks;

  const pageTitle =
    navigation.find((item) => item.href === pathname)?.label ?? "SupportDesk";

  async function handleLogout() {
    setError("");
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed");
      }

      // Redirect after the server deletes the cookie
      window.location.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to logout. Please try again.",
      );

      setLoggingOut(false);
    }
  }
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-72 flex-col
          bg-slate-950 text-white transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5">
              <Headset size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">SupportDesk</h1>

              <p className="text-xs text-slate-400">Helpdesk management</p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          <div>
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </p>

            <div className="space-y-1">
              {commonLinks.map((item) => {
                const Icon = item.icon;

                const active =
                  pathname === item.href ||
                  (item.href === "/tickets" &&
                    pathname.startsWith("/tickets/") &&
                    pathname !== "/tickets/create");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 rounded-xl px-3 py-3
                      text-sm font-medium transition
                      ${
                        active
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                          : "text-slate-400 hover:bg-white/10 hover:text-white"
                      }
                    `}
                  >
                    <Icon size={19} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Admin navigation */}
          {user.role === "ADMIN" && (
            <div>
              <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Administration
              </p>

              <div className="space-y-1">
                {adminLinks.map((item) => {
                  const Icon = item.icon;

                  const active = pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`
                        flex items-center gap-3 rounded-xl px-3 py-3
                        text-sm font-medium transition
                        ${
                          active
                            ? "bg-indigo-600 text-white"
                            : "text-slate-400 hover:bg-white/10 hover:text-white"
                        }
                      `}
                    >
                      <Icon size={19} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        {/* User information */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>

              <p className="text-xs text-slate-400">{user.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top navbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">{pageTitle}</h2>

              <p className="hidden text-xs text-slate-500 sm:block">
                SupportDesk / {pageTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.name}
              </p>

              <p className="text-xs text-slate-500">
                {user.role === "ADMIN" ? "Administrator" : "Support User"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <LogOut size={17} />

              <span className="hidden sm:inline">
                {loggingOut ? "Logging out..." : "Logout"}
              </span>
            </button>
          </div>
        </header>

        {/* Logout error */}
        {error && (
          <div className="mx-4 mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 sm:mx-8">
            {error}
          </div>
        )}

        {/* Page content */}
        <main className="min-h-[calc(100vh-80px)] p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
