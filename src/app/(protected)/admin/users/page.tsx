"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";

import {
  Users,
  Search,
  ShieldCheck,
  UserRound,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Power,
  X,
} from "lucide-react";

type UserRole = "ADMIN" | "USER";

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type UsersResponse = {
  success?: boolean;
  message?: string;
  data?: ManagedUser[];
  pagination?: Pagination;
  total?: number;
};

type CurrentUserResponse = {
  success?: boolean;
  data?: {
    id: string;
  };
};

export default function AdminUsersPage() {
  // User data
  const [users, setUsers] = useState<ManagedUser[]>([]);

  // Current logged-in Admin
  const [currentUserId, setCurrentUserId] = useState("");
  const [identityLoading, setIdentityLoading] = useState(true);

  // Search and filters
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [role, setRole] = useState("");
  const [accountStatus, setAccountStatus] = useState("");

  // Pagination
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Loading and errors
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch currently logged-in Admin
  useEffect(() => {
    let cancelled = false;

    async function loadCurrentUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const result = (await response.json()) as CurrentUserResponse;

        if (!response.ok || !result.success || !result.data) {
          throw new Error("Unable to identify current user");
        }

        if (!cancelled) {
          setCurrentUserId(result.data.id);
        }
      } catch (err) {
        console.error("Current user error:", err);
      } finally {
        if (!cancelled) {
          setIdentityLoading(false);
        }
      }
    }

    void loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch users
  const loadUsers = useCallback(async () => {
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

      if (role) {
        params.set("role", role);
      }

      if (accountStatus) {
        params.set("status", accountStatus);
      }

      const response = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: "no-store",
      });

      const result = (await response.json()) as UsersResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch users");
      }

      setUsers(result.data ?? []);

      if (result.pagination) {
        setPagination(result.pagination);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users");
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, role, accountStatus]);

  // Load users whenever filters or page changes
  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  // Search submit
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setPage(1);
    setAppliedSearch(search.trim());
    setSuccess("");
  }

  // Clear filters
  function clearFilters() {
    setSearch("");
    setAppliedSearch("");
    setRole("");
    setAccountStatus("");
    setPage(1);
    setSuccess("");
  }

  // Activate / deactivate account
  async function handleToggleStatus(user: ManagedUser) {
    // Prevent self-deactivation in frontend
    if (user.id === currentUserId) {
      setError("You cannot deactivate your own account");
      return;
    }

    const nextStatus = !user.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`,
    );

    if (!confirmed) return;

    setUpdatingId(user.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update account");
      }

      // Update local user data
      setUsers((current) =>
        current.map((item) => (item.id === user.id ? result.data : item)),
      );

      setSuccess(result.message);

      // Refresh current results
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update account");
    } finally {
      setUpdatingId(null);
    }
  }

  // Current page statistics
  const activeCount = users.filter((user) => user.isActive).length;

  const inactiveCount = users.length - activeCount;

  const totalPages = Math.max(1, pagination.totalPages);

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-indigo-600">
            <Users size={18} />
            Administration
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            User Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and manage registered SupportDesk accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh Users
        </button>
      </section>

      {/* Messages */}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <XCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Matching Users</p>

            <Users size={20} className="text-indigo-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {pagination.total}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active on This Page</p>

            <CheckCircle2 size={20} className="text-green-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Inactive on This Page</p>

            <XCircle size={20} className="text-slate-500" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-slate-600">
            {inactiveCount}
          </h2>
        </div>
      </section>

      {/* Users Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="border-b border-slate-100 p-5">
          <div className="mb-4">
            <h2 className="font-bold text-slate-900">Registered Users</h2>

            <p className="mt-1 text-xs text-slate-500">
              Search accounts and manage account status.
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
                  placeholder="Search name or email..."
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

            {/* Role filter */}
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="USER">User</option>
            </select>

            {/* Account status filter */}
            <select
              value={accountStatus}
              onChange={(e) => {
                setAccountStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="">All Accounts</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            {/* Clear filters */}
            <button
              type="button"
              onClick={clearFilters}
              disabled={!search && !role && !accountStatus && !appliedSearch}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <X size={16} />
              Clear
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  User
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Role
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Account Status
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                  Registered
                </th>

                <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <LoaderCircle
                      size={30}
                      className="mx-auto animate-spin text-indigo-600"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading users...
                    </p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <Users size={35} className="mx-auto text-slate-300" />

                    <h3 className="mt-4 font-semibold text-slate-800">
                      No users found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isCurrentUser = user.id === currentUserId;

                  return (
                    <tr key={user.id} className="transition hover:bg-slate-50">
                      {/* User information */}
                      <td className="min-w-64 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {user.name.charAt(0).toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800">
                              {user.name}
                            </p>

                            <p className="truncate text-xs text-slate-500">
                              {user.email}
                            </p>

                            {isCurrentUser && (
                              <span className="text-[11px] font-semibold text-indigo-600">
                                Your account
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="whitespace-nowrap px-5 py-4">
                        {user.role === "ADMIN" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                            <ShieldCheck size={14} />
                            ADMIN
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            <UserRound size={14} />
                            USER
                          </span>
                        )}
                      </td>

                      {/* Account status */}
                      <td className="whitespace-nowrap px-5 py-4">
                        {user.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                            <CheckCircle2 size={14} />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            <XCircle size={14} />
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Registration date */}
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      {/* Action */}
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        {isCurrentUser ? (
                          <span className="text-xs font-semibold text-slate-400">
                            Current account
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(user)}
                            disabled={updatingId === user.id || identityLoading}
                            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              user.isActive
                                ? "border-red-200 text-red-600 hover:bg-red-50"
                                : "border-green-200 text-green-700 hover:bg-green-50"
                            }`}
                          >
                            {updatingId === user.id ? (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Power size={15} />
                            )}

                            {user.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && !error && (
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-500">
              Showing {users.length} of {pagination.total} users
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-sm font-medium text-slate-700">
                Page {pagination.total === 0 ? 0 : pagination.page} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || pagination.total === 0}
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
