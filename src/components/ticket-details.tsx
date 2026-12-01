"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";

import Link from "next/link";

import {
  ArrowLeft,
  Ticket,
  MessageSquare,
  Send,
  Clock,
  UserRound,
  Tag,
  Flag,
  LoaderCircle,
  RefreshCw,
  History,
  CheckCircle2,
  Pencil,
  XCircle,
} from "lucide-react";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";

type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN";
  isActive: boolean;
};

type TicketPermissions = {
  canEdit: boolean;
  canCancel: boolean;
  canComment: boolean;
  canUpdateStatus: boolean;
};

type TicketHistory = {
  id: string;
  action: "STATUS_CHANGED" | "ASSIGNED" | "UNASSIGNED";
  oldStatus: TicketStatus | null;
  newStatus: TicketStatus | null;
  oldAssignedToId: string | null;
  newAssignedToId: string | null;
  createdAt: string;
  changedBy: {
    id: string;
    name: string;
  };
};

type TicketDetailsData = {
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
    email: string;
  };

  assignedTo: {
    id: string;
    name: string;
    email: string;
  } | null;

  comments: {
    id: string;
    message: string;
    createdAt: string;
    user: {
      id: string;
      name: string;
      role: string;
    };
  }[];

  history: TicketHistory[];
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  data?: TicketDetailsData;
  permissions?: TicketPermissions;
};

type TicketDetailsProps = {
  ticketId: string;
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

const allowedNextStatuses: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "RESOLVED", "CANCELLED"],
  IN_PROGRESS: ["OPEN", "RESOLVED", "CANCELLED"],
  RESOLVED: ["OPEN"],
  CANCELLED: ["OPEN"],
};

function formatStatus(status: TicketStatus) {
  return status.replace("_", " ");
}

export default function TicketDetails({ ticketId }: TicketDetailsProps) {
  const [ticket, setTicket] = useState<TicketDetailsData | null>(null);

  // Permissions returned by the backend
  const [permissions, setPermissions] = useState<TicketPermissions | null>(
    null,
  );

  const canUpdateStatus = permissions?.canUpdateStatus ?? false;

  // Comments
  const [comment, setComment] = useState("");
  const [addingComment, setAddingComment] = useState(false);

  // Loading and messages
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Admin assignment
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [adminsLoading, setAdminsLoading] = useState(false);

  // Status and cancellation
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Ticket editing
  const [isEditing, setIsEditing] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<TicketPriority>("MEDIUM");

  // Load ticket details
  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(ticketId)}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse | null;

      console.log("Ticket status:", result?.data?.status);
      console.log("Ticket permissions:", result?.permissions);

      if (!response.ok || !result?.success || !result.data) {
        throw new Error(result?.message || "Unable to load ticket");
      }

      setTicket(result.data);
      setPermissions(result.permissions ?? null);

      setSelectedAssigneeId(result.data.assignedTo?.id ?? "");

      setEditTitle(result.data.title);
      setEditDescription(result.data.description);
      setEditPriority(result.data.priority);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    void loadTicket();
  }, [loadTicket]);

  // Load Admin accounts
  useEffect(() => {
    if (!canUpdateStatus) return;

    async function loadAdmins() {
      setAdminsLoading(true);

      try {
        const response = await fetch("/api/admin/users", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to fetch Admin accounts");
        }

        const adminUsers: AdminUser[] = result.data.filter(
          (user: AdminUser) => user.role === "ADMIN" && user.isActive,
        );

        setAdmins(adminUsers);
      } catch (error) {
        console.error("Load Admins error:", error);
        setError("Unable to load Admin accounts. Please refresh the page.");
      } finally {
        setAdminsLoading(false);
      }
    }

    void loadAdmins();
  }, [canUpdateStatus]);

  // Assign or unassign ticket
  async function handleAssignment() {
    if (!ticket) return;

    const assignedToId = selectedAssigneeId || null;

    if (assignedToId === (ticket.assignedTo?.id ?? null)) {
      return;
    }

    setAssigning(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/tickets/${encodeURIComponent(ticketId)}/assign`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ assignedToId }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to assign ticket");
      }

      await loadTicket();

      setSuccess(
        assignedToId
          ? "Ticket assigned successfully"
          : "Ticket unassigned successfully",
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to assign ticket",
      );
    } finally {
      setAssigning(false);
    }
  }

  // Add comment
  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = comment.trim();

    if (!message) {
      setError("Please enter a comment");
      return;
    }

    setAddingComment(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(ticketId)}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to add comment");
      }

      setComment("");
      await loadTicket();

      setSuccess("Comment added successfully");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add comment");
    } finally {
      setAddingComment(false);
    }
  }

  // Update ticket status - Admin only
  async function handleStatusUpdate(nextStatus: TicketStatus) {
    if (!ticket || nextStatus === ticket.status) return;

    const confirmed = window.confirm(
      `Change ticket status from ${formatStatus(ticket.status)} to ${formatStatus(nextStatus)}?`,
    );

    if (!confirmed) return;

    setUpdatingStatus(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(ticketId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update ticket status");
      }

      await loadTicket();
      setSuccess("Ticket status updated successfully");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update ticket status",
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  // Edit ticket - owner or Admin, OPEN tickets only
  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!ticket) return;

    setSavingEdit(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(ticketId)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: editTitle,
            description: editDescription,
            priority: editPriority,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update ticket");
      }

      setIsEditing(false);
      await loadTicket();

      setSuccess("Ticket updated successfully");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update ticket");
    } finally {
      setSavingEdit(false);
    }
  }

  // Cancel ticket - soft cancellation
  async function handleCancelTicket() {
    if (!ticket) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this ticket? This action will change its status to CANCELLED.",
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(ticketId)}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to cancel ticket");
      }

      await loadTicket();
      setSuccess("Ticket cancelled successfully");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel ticket");
    } finally {
      setCancelling(false);
    }
  }

  // Loading screen
  if (loading && !ticket) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={34}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-4 text-sm text-slate-500">
            Loading ticket details...
          </p>
        </div>
      </div>
    );
  }

  // Error or unavailable ticket
  if (!ticket) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <Ticket size={35} className="mx-auto text-slate-400" />

        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Unable to open ticket
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error || "Ticket not found"}
        </p>

        <Link
          href="/tickets"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft size={17} />
          Back to Tickets
        </Link>
      </div>
    );
  }

  const backUrl = canUpdateStatus ? "/admin/tickets" : "/tickets";

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      {/* Header */}
      <section>
        <Link
          href={backUrl}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Tickets
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="flex items-center gap-2 text-sm text-indigo-600">
              <Ticket size={17} />
              Ticket Details
            </p>

            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {ticket.title}
            </h1>

            <p className="mt-2 break-all text-xs text-slate-400">
              Ticket ID: {ticket.id}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[ticket.status]}`}
            >
              {formatStatus(ticket.status)}
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[ticket.priority]}`}
            >
              {ticket.priority} PRIORITY
            </span>
          </div>
        </div>

        {/* Edit and Cancel actions */}
        <div className="mt-5 flex flex-wrap gap-3">
          {permissions?.canEdit && !isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Pencil size={16} />
              Edit Ticket
            </button>
          )}

          {permissions?.canCancel && (
            <button
              type="button"
              onClick={handleCancelTicket}
              disabled={cancelling}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {cancelling ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}

              {cancelling ? "Cancelling..." : "Cancel Ticket"}
            </button>
          )}
        </div>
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
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Description and Edit Form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Ticket size={19} className="text-indigo-600" />

              <h2 className="font-bold text-slate-900">Issue Description</h2>
            </div>

            {isEditing ? (
              <form onSubmit={handleEditSubmit} className="mt-5 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Ticket Title
                  </label>

                  <input
                    required
                    minLength={5}
                    maxLength={150}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                  </label>

                  <textarea
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={5}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Priority
                  </label>

                  <select
                    value={editPriority}
                    onChange={(e) =>
                      setEditPriority(e.target.value as TicketPriority)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {savingEdit ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditTitle(ticket.title);
                      setEditDescription(ticket.description);
                      setEditPriority(ticket.priority);
                    }}
                    disabled={savingEdit}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel Edit
                  </button>
                </div>
              </form>
            ) : (
              <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {ticket.description}
              </p>
            )}
          </section>

          {/* Comments */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare size={19} className="text-indigo-600" />
                <h2 className="font-bold text-slate-900">Comments</h2>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {ticket.comments.length}
              </span>
            </div>

            {/* Existing comments */}
            <div className="mt-6 space-y-5">
              {ticket.comments.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No comments yet.
                </p>
              ) : (
                ticket.comments.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                      {item.user.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {item.user.name}
                        </p>

                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          {item.user.role}
                        </span>

                        <span className="text-xs text-slate-400">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                        {item.message}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add comment */}
            {permissions?.canComment && (
              <form
                onSubmit={handleCommentSubmit}
                className="mt-7 border-t border-slate-100 pt-6"
              >
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Add a comment
                </label>

                <textarea
                  rows={3}
                  maxLength={3000}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />

                <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-xs text-slate-400">
                    {comment.length}/3000 characters
                  </p>

                  <button
                    type="submit"
                    disabled={addingComment || !comment.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addingComment ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}

                    {addingComment ? "Sending..." : "Send Comment"}
                  </button>
                </div>
              </form>
            )}

            {/* Comments disabled message */}
            {!permissions?.canComment && (
              <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                {ticket.status === "RESOLVED"
                  ? "This ticket has been resolved. New comments are disabled."
                  : "This ticket has been cancelled. New comments are disabled."}
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-6">
          {/* Ticket Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-bold text-slate-900">Ticket Information</h2>

            <div className="mt-5 space-y-5">
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                  <Tag size={15} />
                  Category
                </p>

                <p className="mt-2 text-sm font-medium text-slate-800">
                  {ticket.category.name}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                  <Flag size={15} />
                  Priority
                </p>

                <p className="mt-2 text-sm font-medium text-slate-800">
                  {ticket.priority}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                  <UserRound size={15} />
                  Created By
                </p>

                <p className="mt-2 text-sm font-medium text-slate-800">
                  {ticket.createdBy.name}
                </p>

                <p className="mt-1 break-all text-xs text-slate-500">
                  {ticket.createdBy.email}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                  <UserRound size={15} />
                  Assigned To
                </p>

                <p className="mt-2 text-sm font-medium text-slate-800">
                  {ticket.assignedTo?.name ?? "Not assigned yet"}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                  <Clock size={15} />
                  Created At
                </p>

                <p className="mt-2 text-sm text-slate-700">
                  {new Date(ticket.createdAt).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                  <RefreshCw size={15} />
                  Last Updated
                </p>

                <p className="mt-2 text-sm text-slate-700">
                  {new Date(ticket.updatedAt).toLocaleString()}
                </p>
              </div>
            </div>
          </section>

          {/* Admin Ticket Assignment */}
          {canUpdateStatus && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-slate-900">
                Assign Support Ticket
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Select an administrator responsible for handling this ticket.
              </p>

              <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
                Assigned Administrator
              </label>

              <select
                value={selectedAssigneeId}
                onChange={(e) => setSelectedAssigneeId(e.target.value)}
                disabled={adminsLoading || assigning}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 disabled:opacity-50"
              >
                <option value="">Unassigned</option>

                {admins.map((admin) => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name} ({admin.email})
                  </option>
                ))}
              </select>

              {adminsLoading && (
                <p className="mt-2 text-xs text-slate-500">
                  Loading administrators...
                </p>
              )}

              {!adminsLoading && admins.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  No administrator accounts available.
                </p>
              )}

              <button
                type="button"
                onClick={handleAssignment}
                disabled={
                  assigning ||
                  adminsLoading ||
                  selectedAssigneeId === (ticket.assignedTo?.id ?? "")
                }
                className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning
                  ? "Updating Assignment..."
                  : selectedAssigneeId
                    ? "Assign Ticket"
                    : "Remove Assignment"}
              </button>
            </section>
          )}

          {/* Admin Status Management */}
          {canUpdateStatus && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-slate-900">Manage Ticket</h2>

              <p className="mt-2 text-sm text-slate-500">
                Update the status of this support request.
              </p>

              <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
                Ticket Status
              </label>

              <select
                value={ticket.status}
                disabled={updatingStatus}
                onChange={(e) =>
                  handleStatusUpdate(e.target.value as TicketStatus)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 disabled:opacity-50"
              >
                <option value={ticket.status}>
                  {formatStatus(ticket.status)}
                </option>

                {allowedNextStatuses[ticket.status].map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>

              {updatingStatus && (
                <p className="mt-3 flex items-center gap-2 text-xs text-indigo-600">
                  <LoaderCircle size={15} className="animate-spin" />
                  Updating status...
                </p>
              )}
            </section>
          )}

          {/* Activity History */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <History size={19} className="text-indigo-600" />

              <h2 className="font-bold text-slate-900">Activity History</h2>
            </div>

            <div className="mt-6 space-y-5">
              {ticket.history.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <CheckCircle2 size={16} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {item.action === "STATUS_CHANGED" &&
                        (item.oldStatus
                          ? `${formatStatus(item.oldStatus)} → ${item.newStatus ? formatStatus(item.newStatus) : "Unknown"}`
                          : `Ticket created: ${item.newStatus ? formatStatus(item.newStatus) : "Unknown"}`)}

                      {item.action === "ASSIGNED" &&
                        "Ticket assignment changed"}

                      {item.action === "UNASSIGNED" && "Ticket unassigned"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      By {item.changedBy.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}

              {ticket.history.length === 0 && (
                <p className="text-sm text-slate-500">
                  No activity history available.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
