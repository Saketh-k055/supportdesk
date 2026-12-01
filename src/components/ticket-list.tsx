"use client";

import { useState, useEffect, useCallback, type SubmitEvent } from "react";

import Link from "next/link";

import {
  Search,
  Ticket as TicketIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  X,
} from "lucide-react";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";
type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

type Ticket = {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  updatedAt: string;

  category: {
    id: string;
    name: string;
  };

  createdBy: {
    id: string;
    name: string;
  };

  assignedTo: {
    id: string;
    name: string;
  } | null;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  data?: Ticket[];
  pagination?: Pagination;
};

type TicketListProps = {
  title: string;
  description: string;
  isAdmin?: boolean;
};

type AdminOption = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
};

const statusStyles: Record<TicketStatus, string> = {
  OPEN: "bg-blue-50 text-blue-700",
  IN_PROGRESS: "bg-amber-50 text-amber-700",
  RESOLVED: "bg-green-50 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const priorityStyles: Record<TicketPriority, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-orange-50 text-orange-700",
  HIGH: "bg-red-50 text-red-700",
};

export default function TicketList({
  title,
  description,
  isAdmin = false,
}: TicketListProps) {
  // Ticket data
  const [tickets, setTickets] = useState<Ticket[]>([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignedToId, setAssignedToId] = useState("");

  // Admin accounts
  const [admins, setAdmins] = useState<AdminOption[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Request states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Admin accounts for assignment filter
  useEffect(() => {
    if (!isAdmin) return;

    async function loadAdmins() {
      setAdminsLoading(true);

      try {
        const response = await fetch("/api/admin/users", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load administrators");
        }

        const adminUsers: AdminOption[] = result.data.filter(
          (user: AdminOption) => user.role === "ADMIN" && user.isActive,
        );

        setAdmins(adminUsers);
      } catch (err) {
        console.error("Load Admins error:", err);
      } finally {
        setAdminsLoading(false);
      }
    }

    void loadAdmins();
  }, [isAdmin]);

  // Fetch tickets with filters and pagination
  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (appliedSearch) {
        params.set("search", appliedSearch);
      }

      if (status) {
        params.set("status", status);
      }

      if (priority) {
        params.set("priority", priority);
      }

      // Admin-only assignment filter
      if (isAdmin && assignedToId) {
        params.set("assignedToId", assignedToId);
      }

      const response = await fetch(`/api/tickets?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });

      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to fetch tickets");
      }

      setTickets(result.data ?? []);

      if (result.pagination) {
        setPagination(result.pagination);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, status, priority, assignedToId, isAdmin]);

  // Load tickets whenever a filter or page changes
  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  // Search submit
  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setPage(1);
    setAppliedSearch(search.trim());
  }

  // Clear all filters
  function clearFilters() {
    setSearch("");
    setAppliedSearch("");
    setStatus("");
    setPriority("");
    setAssignedToId("");
    setPage(1);
  }

  const hasFilters = Boolean(
    appliedSearch || status || priority || assignedToId,
  );

  const currentPage = pagination.page;
  const totalPages = Math.max(1, pagination.totalPages);

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-indigo-600">
            <TicketIcon size={17} />
            Support Management
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>

          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>

        <Link
          href="/tickets/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Ticket
        </Link>
      </section>

      {/* Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Tickets</p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {pagination.total}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">On Current Page</p>

          <h2 className="mt-2 text-3xl font-bold text-indigo-600">
            {tickets.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Current Page</p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {pagination.total === 0 ? 0 : currentPage}

            <span className="text-lg text-slate-400">
              {" "}
              / {Math.max(1, pagination.totalPages)}
            </span>
          </h2>
        </div>
      </section>

      {/* Ticket Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Filters */}
        <div className="border-b border-slate-100 p-5">
          <div className="mb-4">
            <h2 className="font-bold text-slate-900">Ticket Records</h2>

            <p className="mt-1 text-xs text-slate-500">
              Search and filter support tickets.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ticket title or description..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Search
              </button>
            </form>

            {/* Status, priority and assignment filters */}
            <div className="flex flex-wrap gap-2">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
              >
                <option value="">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              <select
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              {/* Admin-only assignment filter */}
              {isAdmin && (
                <select
                  value={assignedToId}
                  onChange={(e) => {
                    setAssignedToId(e.target.value);
                    setPage(1);
                  }}
                  disabled={adminsLoading}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500 disabled:opacity-50"
                >
                  <option value="">All Assignments</option>

                  <option value="UNASSIGNED">Unassigned</option>

                  {admins.map((admin) => (
                    <option key={admin.id} value={admin.id}>
                      {admin.name}
                    </option>
                  ))}
                </select>
              )}

              {/* Clear filters */}
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasFilters && !search}
                title="Clear filters"
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <X size={16} />
                Clear
              </button>

              {/* Refresh */}
              <button
                type="button"
                onClick={loadTickets}
                disabled={loading}
                title="Refresh tickets"
                className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Errors */}
        {error && (
          <div
            role="alert"
            className="m-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Ticket
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Category
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Priority
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Status
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Created
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Assigned To
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <LoaderCircle
                      size={28}
                      className="mx-auto animate-spin text-indigo-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading tickets...
                    </p>
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <TicketIcon size={34} className="mx-auto text-slate-300" />

                    <h3 className="mt-4 font-semibold text-slate-800">
                      {hasFilters
                        ? "No matching tickets found"
                        : "No tickets available"}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {hasFilters
                        ? "Try changing your search or filters."
                        : "Create your first support ticket to get started."}
                    </p>

                    {!hasFilters && (
                      <Link
                        href="/tickets/create"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        <Plus size={17} />
                        Create Ticket
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket.id} className="transition hover:bg-slate-50">
                    {/* Ticket information */}
                    <td className="min-w-64 px-5 py-4">
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="max-w-64 truncate font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                      >
                        {ticket.title}
                      </Link>

                      <p className="mt-1 text-xs text-slate-400">
                        #{ticket.id.slice(0, 8).toUpperCase()}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        By {ticket.createdBy.name}
                      </p>
                    </td>

                    {/* Category */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                      {ticket.category.name}
                    </td>

                    {/* Priority */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[ticket.priority]}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[ticket.status]}`}
                      >
                        {ticket.status.replace("_", " ")}
                      </span>
                    </td>

                    {/* Created date */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>

                    {/* Assigned administrator */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                      {ticket.assignedTo?.name ?? "Unassigned"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && !error && (
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-500">
              Showing {tickets.length} of {pagination.total} tickets
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage <= 1 || loading}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-sm font-medium text-slate-700">
                Page {pagination.total === 0 ? 0 : currentPage} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={
                  currentPage >= totalPages || loading || pagination.total === 0
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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
