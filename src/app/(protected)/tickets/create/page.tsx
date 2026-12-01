"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";

import Link from "next/link";

import {
  Ticket,
  ArrowLeft,
  Send,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Tag,
  Flag,
  FileText,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  description: string | null;
};

type CreatedTicket = {
  id: string;
  title: string;
  status: string;
  priority: string;
  category: {
    id: string;
    name: string;
  };
};

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
};

type Priority = "LOW" | "MEDIUM" | "HIGH";

export default function CreateTicketPage() {
  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  // Form submission
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdTicket, setCreatedTicket] = useState<CreatedTicket | null>(
    null,
  );

  // Fetch active categories
  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoryError("");

    try {
      const response = await fetch("/api/categories", {
        method: "GET",
        cache: "no-store",
      });

      const result = (await response.json().catch(() => null)) as ApiResponse<
        Category[]
      > | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to load categories");
      }

      setCategories(result.data ?? []);
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Unable to load categories",
      );
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  // Load categories when page opens
  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  // Submit ticket
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setCreatedTicket(null);

    if (title.trim().length < 5) {
      setError("Title must contain at least 5 characters");
      return;
    }

    if (description.trim().length < 10) {
      setError("Description must contain at least 10 characters");
      return;
    }

    if (!categoryId) {
      setError("Please select a category");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId,
          priority,
        }),
      });

      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse<CreatedTicket> | null;

      if (!response.ok || !result?.success || !result.data) {
        const validationError = result?.errors
          ? Object.values(result.errors).flat()[0]
          : null;

        throw new Error(
          validationError || result?.message || "Unable to create ticket",
        );
      }

      // Display successful ticket information
      setCreatedTicket(result.data);

      // Reset form fields
      setTitle("");
      setDescription("");
      setCategoryId("");
      setPriority("MEDIUM");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  // Successful submission screen
  if (createdTicket) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={34} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Ticket Created Successfully!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Your support request has been submitted successfully.
          </p>

          <div className="mt-7 rounded-xl bg-slate-50 p-5 text-left">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Ticket ID
            </p>

            <p className="mt-1 break-all font-semibold text-indigo-600">
              {createdTicket.id}
            </p>

            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Ticket Title
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {createdTicket.title}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {createdTicket.status}
                </span>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                  {createdTicket.priority}
                </span>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {createdTicket.category.name}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setCreatedTicket(null)}
              className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Create Another Ticket
            </button>

            <Link
              href="/tickets"
              className="flex-1 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              View My Tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Header */}
      <div>
        <Link
          href="/tickets"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Tickets
        </Link>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Ticket size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Create Support Ticket
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Describe your issue and our support team will assist you.
            </p>
          </div>
        </div>
      </div>

      {/* Ticket Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7 border-b border-slate-100 pb-5">
          <h2 className="text-lg font-bold text-slate-900">
            Ticket Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Provide the details of your support request.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={17} />
              Ticket Title
            </label>

            <input
              type="text"
              required
              minLength={5}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unable to access my account"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />

            <p className="mt-2 text-right text-xs text-slate-400">
              {title.length}/150 characters
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={17} />
              Description
            </label>

            <textarea
              required
              minLength={10}
              maxLength={5000}
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain your problem in detail. Include any error messages or steps that caused the issue..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />

            <p className="mt-2 text-right text-xs text-slate-400">
              {description.length}/5000 characters
            </p>
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Tag size={17} />
              Category
            </label>

            {categoriesLoading ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 p-4 text-sm text-slate-500">
                <LoaderCircle size={18} className="animate-spin" />
                Loading categories...
              </div>
            ) : categoryError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-600">{categoryError}</p>

                <button
                  type="button"
                  onClick={loadCategories}
                  className="mt-2 text-sm font-semibold text-indigo-600 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : categories.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                No active categories are currently available. Please contact an
                administrator.
              </div>
            ) : (
              <>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="" disabled>
                    Select a category
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                {categoryId && (
                  <p className="mt-2 text-xs text-slate-500">
                    {categories.find((category) => category.id === categoryId)
                      ?.description || "Selected category"}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Priority */}
          <div>
            <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Flag size={17} />
              Priority
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  {
                    value: "LOW",
                    label: "Low",
                    description: "Minor issue",
                  },
                  {
                    value: "MEDIUM",
                    label: "Medium",
                    description: "Normal issue",
                  },
                  {
                    value: "HIGH",
                    label: "High",
                    description: "Urgent issue",
                  },
                ] as const
              ).map((item) => (
                <label
                  key={item.value}
                  className={`
                    flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition
                    ${
                      priority === item.value
                        ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                        : "border-slate-200 hover:border-slate-300"
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="priority"
                    value={item.value}
                    checked={priority === item.value}
                    onChange={() => setPriority(item.value)}
                    className="mt-1 accent-indigo-600"
                  />

                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      {item.label}
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      {item.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Automatic information */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
            <p className="text-sm font-semibold text-indigo-900">
              What happens after submission?
            </p>

            <ul className="mt-2 space-y-1 text-xs leading-5 text-indigo-800">
              <li>
                • Your account will automatically be recorded as the ticket
                creator.
              </li>
              <li>• The ticket will initially receive OPEN status.</li>
              <li>• Our support team can assign and manage the ticket.</li>
            </ul>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              href="/tickets"
              className="rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                categoriesLoading ||
                categories.length === 0 ||
                Boolean(categoryError)
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating Ticket...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
