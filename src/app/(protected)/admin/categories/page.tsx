"use client";

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type SubmitEvent,
} from "react";

import {
  Plus,
  Search,
  Pencil,
  Power,
  Tag,
  X,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
};

export default function CategoriesPage() {
  // Category data
  const [categories, setCategories] = useState<Category[]>([]);

  // Loading and API states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Search
  const [search, setSearch] = useState("");

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all categories
  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/categories", {
        method: "GET",
        cache: "no-store",
      });

      const result = (await response.json().catch(() => null)) as ApiResponse<
        Category[]
      > | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Unable to fetch categories");
      }

      setCategories(result.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load categories when page opens
  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  // Filter categories
  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      `${category.name} ${category.description ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
    );
  }, [categories, search]);

  // Statistics
  const totalCategories = categories.length;

  const activeCategories = categories.filter(
    (category) => category.isActive,
  ).length;

  const inactiveCategories = totalCategories - activeCategories;

  // Reset form
  function resetForm() {
    setName("");
    setDescription("");
    setEditingCategory(null);
    setError("");
  }

  // Open create modal
  function openCreateModal() {
    resetForm();
    setSuccess("");
    setModalOpen(true);
  }

  // Open edit modal
  function openEditModal(category: Category) {
    resetForm();

    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description ?? "");

    setModalOpen(true);
  }

  // Close modal
  function closeModal() {
    setModalOpen(false);
    resetForm();
  }

  // Create or update category
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Category name must contain at least 2 characters");
      return;
    }

    setSaving(true);

    try {
      const isEditing = Boolean(editingCategory);

      const url = isEditing
        ? `/api/admin/categories/${editingCategory!.id}`
        : "/api/admin/categories";

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse<Category> | null;

      if (!response.ok || !result?.success) {
        const validationError = result?.errors
          ? Object.values(result.errors).flat()[0]
          : null;

        throw new Error(
          validationError || result?.message || "Unable to save category",
        );
      }

      setSuccess(
        isEditing
          ? "Category updated successfully"
          : "Category created successfully",
      );

      closeModal();

      // Refresh category list
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  // Activate or deactivate category
  async function handleToggleStatus(category: Category) {
    const nextStatus = !category.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`,
    );

    if (!confirmed) return;

    setUpdatingId(category.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      const result = (await response
        .json()
        .catch(() => null)) as ApiResponse<Category> | null;

      if (!response.ok || !result?.success || !result.data) {
        throw new Error(result?.message || "Unable to update category status");
      }

      setCategories((current) =>
        current.map((item) => (item.id === category.id ? result.data! : item)),
      );

      setSuccess(
        nextStatus
          ? "Category activated successfully"
          : "Category deactivated successfully",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-indigo-600">
            <Tag size={17} />
            Administration
          </div>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Ticket Categories
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create and manage categories for support tickets.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Category
        </button>
      </section>

      {/* Success Message */}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && !modalOpen && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Categories</p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalCategories}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            All registered categories
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Categories
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeCategories}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Available for new tickets
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Inactive Categories
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-500">
            {inactiveCategories}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Not available for new tickets
          </p>
        </div>
      </section>

      {/* Categories Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">All Categories</h2>

            <p className="mt-1 text-xs text-slate-500">
              Manage your support ticket categories.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <button
              type="button"
              onClick={loadCategories}
              disabled={loading}
              aria-label="Refresh categories"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Description
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Created
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <LoaderCircle
                      className="mx-auto animate-spin text-indigo-600"
                      size={28}
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading categories...
                    </p>
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <Tag size={32} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-semibold text-slate-700">
                      {search
                        ? "No matching categories found"
                        : "No categories available"}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      {search
                        ? "Try another search term."
                        : "Create your first ticket category."}
                    </p>

                    {!search && (
                      <button
                        type="button"
                        onClick={openCreateModal}
                        className="mt-4 font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        + Add your first category
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                          <Tag size={19} />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {category.name}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-xs px-6 py-4 text-sm text-slate-500">
                      <span className="line-clamp-2">
                        {category.description || "No description"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      {category.isActive ? (
                        <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                      {new Date(category.createdAt).toLocaleDateString()}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                          title="Edit category"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(category)}
                          disabled={updatingId === category.id}
                          title={
                            category.isActive
                              ? "Deactivate category"
                              : "Activate category"
                          }
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {updatingId === category.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <Power size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {!loading && (
          <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
            Showing {filteredCategories.length} of {totalCategories} categories
          </div>
        )}
      </section>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600">
                  <Tag size={17} />
                  Category Management
                </div>

                <h2
                  id="category-modal-title"
                  className="mt-2 text-xl font-bold text-slate-900"
                >
                  {editingCategory ? "Edit Category" : "Create Category"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingCategory
                    ? "Update the category information."
                    : "Add a new support ticket category."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category Name
                </label>

                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Technical Support"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  rows={4}
                  maxLength={250}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this category is used for..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {description.length}/250 characters
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
