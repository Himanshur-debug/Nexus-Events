import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAllUsers,
  updateUserRole,
  fetchAdminEvents,
  updateAdminEventStatus,
  fetchAdminOrders,
  markOrderAsPaid,
  fetchAdminCategories,
  createAdminCategory,
  deleteAdminCategory,
} from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../components/ui/ToastProvider";
import StatusBadge from "../components/ui/StatusBadge";
import ConfirmModal from "../components/ui/ConfirmModal";
import { formatCurrency, formatEventDate } from "../lib/validators";
import {
  Users,
  Calendar,
  ShoppingBag,
  Tag,
  LoaderCircle,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";

const TABS = [
  { id: "users", label: "Users", icon: Users },
  { id: "events", label: "Events", icon: Calendar },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "categories", label: "Categories", icon: Tag },
];

const EVENT_STATUSES = ["UPCOMING", "ACTIVE", "COMPLETED", "CANCELLED"];

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [pendingUserId, setPendingUserId] = useState(null);
  const [pendingEventId, setPendingEventId] = useState(null);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const { user: currentAdmin } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const usersQuery = useQuery({
    queryKey: ["adminUsers"],
    queryFn: fetchAllUsers,
  });

  const eventsQuery = useQuery({
    queryKey: ["adminEvents"],
    queryFn: fetchAdminEvents,
    enabled: activeTab === "events",
  });

  const ordersQuery = useQuery({
    queryKey: ["adminOrders"],
    queryFn: fetchAdminOrders,
    enabled: activeTab === "orders",
  });

  const categoriesQuery = useQuery({
    queryKey: ["adminCategories"],
    queryFn: fetchAdminCategories,
    enabled: activeTab === "categories",
  });

  const roleMutation = useMutation({
    mutationFn: updateUserRole,
    onMutate: ({ userId }) => setPendingUserId(userId),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      toast.success(`Updated ${updated.email} to ${updated.role}.`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update user role.");
    },
    onSettled: () => setPendingUserId(null),
  });

  const eventStatusMutation = useMutation({
    mutationFn: updateAdminEventStatus,
    onMutate: ({ eventId }) => setPendingEventId(eventId),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["adminEvents"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success(`Updated "${updated.eventName}" status to ${updated.status}.`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update event status.");
    },
    onSettled: () => setPendingEventId(null),
  });

  const markPaidMutation = useMutation({
    mutationFn: markOrderAsPaid,
    onMutate: (orderId) => setPendingOrderId(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminOrders"] });
      toast.success("Order marked as COMPLETED and confirmation email sent.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to mark order as paid.");
    },
    onSettled: () => setPendingOrderId(null),
  });

  const createCategoryMutation = useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => {
      setCategoryName("");
      setCategoryDesc("");
      queryClient.invalidateQueries({ queryKey: ["adminCategories"] });
      toast.success("Category created.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to create category.");
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => {
      setCategoryToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["adminCategories"] });
      toast.success("Category deleted.");
    },
    onError: (err) => {
      setCategoryToDelete(null);
      toast.error(err.message || "Failed to delete category.");
    },
  });

  const handleCategorySubmit = (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      toast.error("Category name is required.");
      return;
    }
    createCategoryMutation.mutate({
      categoryName: categoryName.trim(),
      description: categoryDesc.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-stone-200/80 pb-6 dark:border-stone-800">
        <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50">
          Admin Console
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Manage accounts, moderate events, approve manual orders, and organize
          event categories.
        </p>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="mt-6 flex flex-wrap gap-2"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                selected
                  ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                  : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* USERS TAB */}
      {activeTab === "users" && (
        <section className="mt-6 surface-card overflow-hidden">
          {usersQuery.isLoading ? (
            <div className="flex justify-center py-14">
              <LoaderCircle className="h-8 w-8 animate-spin text-brand-600" />
            </div>
          ) : usersQuery.isError ? (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-6 text-sm text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{usersQuery.error?.message || "Failed to load users."}</span>
            </div>
          ) : (usersQuery.data || []).length === 0 ? (
            <p className="p-10 text-center text-sm text-stone-500">
              No registered users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-200/80 dark:divide-stone-800">
                <thead className="bg-surface-mutedLight dark:bg-surface-mutedDark">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      User
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Email
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Role
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Role Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80 dark:divide-stone-800">
                  {(usersQuery.data || []).map((u) => {
                    const isSelf =
                      currentAdmin?.email?.toLowerCase() ===
                      u.email?.toLowerCase();
                    const isUpdating = pendingUserId === u.userId;

                    return (
                      <tr key={u.userId} className="text-sm">
                        <td className="whitespace-nowrap px-6 py-4">
                          <p className="font-semibold text-stone-900 dark:text-stone-100">
                            {u.firstName} {u.lastName}
                          </p>
                          <p className="text-xs text-stone-500">@{u.username}</p>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-stone-600 dark:text-stone-300">
                          {u.email}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <StatusBadge status={u.role} />
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          {isSelf ? (
                            <span className="text-xs italic text-stone-400">
                              Current admin
                            </span>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              {u.role !== "HOST" && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    roleMutation.mutate({
                                      userId: u.userId,
                                      role: "HOST",
                                    })
                                  }
                                  className="btn-secondary py-1.5 text-xs"
                                >
                                  {isUpdating ? "Updating..." : "Make Host"}
                                </button>
                              )}
                              {u.role !== "CUSTOMER" && (
                                <button
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    roleMutation.mutate({
                                      userId: u.userId,
                                      role: "CUSTOMER",
                                    })
                                  }
                                  className="btn-secondary py-1.5 text-xs"
                                >
                                  {isUpdating ? "Updating..." : "Make Customer"}
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* EVENTS TAB */}
      {activeTab === "events" && (
        <section className="mt-6 surface-card overflow-hidden">
          {eventsQuery.isLoading ? (
            <div className="flex justify-center py-14">
              <LoaderCircle className="h-8 w-8 animate-spin text-brand-600" />
            </div>
          ) : eventsQuery.isError ? (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-6 text-sm text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>
                {eventsQuery.error?.message || "Failed to load events."}
              </span>
            </div>
          ) : (eventsQuery.data || []).length === 0 ? (
            <p className="p-10 text-center text-sm text-stone-500">
              No events created yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-200/80 dark:divide-stone-800">
                <thead className="bg-surface-mutedLight dark:bg-surface-mutedDark">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Event
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Host
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Date
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80 dark:divide-stone-800">
                  {(eventsQuery.data || []).map((ev) => (
                    <tr key={ev.eventId} className="text-sm">
                      <td className="px-6 py-4 font-semibold text-stone-900 dark:text-stone-100">
                        {ev.eventName}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-stone-600 dark:text-stone-300">
                        @{ev.hostUsername}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-stone-600 dark:text-stone-300">
                        {formatEventDate(ev.eventDate)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <label htmlFor={`status-${ev.eventId}`} className="sr-only">
                          Status for {ev.eventName}
                        </label>
                        <select
                          id={`status-${ev.eventId}`}
                          value={ev.status}
                          disabled={pendingEventId === ev.eventId}
                          onChange={(e) =>
                            eventStatusMutation.mutate({
                              eventId: ev.eventId,
                              status: e.target.value,
                            })
                          }
                          className="field-input w-auto py-1.5 text-xs font-semibold"
                        >
                          {EVENT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ORDERS TAB */}
      {activeTab === "orders" && (
        <section className="mt-6 surface-card overflow-hidden">
          {ordersQuery.isLoading ? (
            <div className="flex justify-center py-14">
              <LoaderCircle className="h-8 w-8 animate-spin text-brand-600" />
            </div>
          ) : ordersQuery.isError ? (
            <div
              role="alert"
              className="flex items-center gap-2.5 p-6 text-sm text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>
                {ordersQuery.error?.message || "Failed to load orders."}
              </span>
            </div>
          ) : (ordersQuery.data || []).length === 0 ? (
            <p className="p-10 text-center text-sm text-stone-500">
              No orders placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-200/80 dark:divide-stone-800">
                <thead className="bg-surface-mutedLight dark:bg-surface-mutedDark">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Order ID
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Date
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Amount
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Status
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80 dark:divide-stone-800">
                  {(ordersQuery.data || []).map((order) => (
                    <tr key={order.orderId} className="text-sm">
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-stone-700 dark:text-stone-300">
                        {String(order.orderId).slice(0, 12)}...
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-stone-600 dark:text-stone-300">
                        {formatEventDate(order.orderDate)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-mono font-semibold text-stone-900 dark:text-stone-100">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        {order.status === "PENDING" ? (
                          <button
                            type="button"
                            disabled={pendingOrderId === order.orderId}
                            onClick={() =>
                              markPaidMutation.mutate(order.orderId)
                            }
                            className="btn-primary py-1.5 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {pendingOrderId === order.orderId
                              ? "Confirming..."
                              : "Mark as Paid"}
                          </button>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === "categories" && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-card p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              Event Categories
            </h2>
            {categoriesQuery.isLoading ? (
              <div className="flex justify-center py-10">
                <LoaderCircle className="h-7 w-7 animate-spin text-brand-600" />
              </div>
            ) : categoriesQuery.isError ? (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2.5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
              >
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>
                  {categoriesQuery.error?.message ||
                    "Failed to load categories."}
                </span>
              </div>
            ) : (categoriesQuery.data || []).length === 0 ? (
              <p className="mt-4 text-sm text-stone-500">
                No categories configured yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-stone-200/80 dark:divide-stone-800">
                {(categoriesQuery.data || []).map((cat) => (
                  <li
                    key={cat.categoryId}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div>
                      <p className="font-semibold text-stone-900 dark:text-stone-100">
                        {cat.categoryName}
                      </p>
                      {cat.description && (
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setCategoryToDelete(cat)}
                      aria-label={`Delete category ${cat.categoryName}`}
                      className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleCategorySubmit}
            className="surface-card space-y-4 self-start p-6 lg:col-span-5"
          >
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              New Category
            </h2>
            <div>
              <label htmlFor="cat-name" className="field-label">
                Category name
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g., Live Music, Design, Culinary"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="cat-desc" className="field-label">
                Description (optional)
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                value={categoryDesc}
                onChange={(e) => setCategoryDesc(e.target.value)}
                placeholder="Short summary for this event category..."
                className="field-input"
              />
            </div>
            <button
              type="submit"
              disabled={createCategoryMutation.isPending}
              className="btn-primary w-full"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {createCategoryMutation.isPending
                ? "Creating..."
                : "Create Category"}
            </button>
          </form>
        </section>
      )}

      <ConfirmModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete category?"
        message={`Delete "${categoryToDelete?.categoryName}"? Categories currently assigned to events cannot be deleted.`}
        confirmLabel="Delete Category"
        isPending={deleteCategoryMutation.isPending}
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={() =>
          categoryToDelete &&
          deleteCategoryMutation.mutate(categoryToDelete.categoryId)
        }
      />
    </div>
  );
};

export default AdminDashboardPage;
