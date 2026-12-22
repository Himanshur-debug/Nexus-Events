import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchMyOrders } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import StatusBadge from "../components/ui/StatusBadge";
import { formatCurrency, formatEventDate } from "../lib/validators";
import {
  Ticket,
  Calendar,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  Compass,
} from "lucide-react";

const CustomerDashboardPage = () => {
  const { user } = useAuth();

  const {
    data: orders = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["myOrders"],
    queryFn: fetchMyOrders,
  });

  const completedCount = orders.filter((o) => o.status === "COMPLETED").length;
  const pendingCount = orders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 dark:border-stone-800 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50">
            My Tickets &amp; Orders
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Signed in as <span className="font-medium">{user?.email}</span>
          </p>
        </div>
        <Link to="/" className="btn-secondary self-start sm:self-auto">
          <Compass className="h-4 w-4" aria-hidden="true" />
          Browse More Events
        </Link>
      </div>

      {/* Quick Stats */}
      {!isLoading && !isError && orders.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Orders
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50">
              {orders.length}
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Confirmed Passes
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {completedCount}
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Pending Payment
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-amber-700 dark:text-amber-400">
              {pendingCount}
            </p>
          </div>
        </div>
      )}

      {/* Orders List */}
      <div className="mt-8">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="h-9 w-9 animate-spin text-brand-600" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="surface-card flex items-center gap-3 border-rose-200 bg-rose-50/70 p-5 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error?.message || "Failed to load orders."}</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="surface-card flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
              <Ticket className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              No tickets booked yet
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-stone-600 dark:text-stone-400">
              Explore upcoming concerts, talks, and workshops to reserve your
              first pass.
            </p>
            <Link to="/" className="btn-primary mt-6">
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="surface-card flex flex-col justify-between gap-4 p-5 transition-colors hover:border-stone-300 dark:hover:border-stone-700 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-stone-900 dark:text-stone-100">
                      Order #{String(order.orderId || "").slice(0, 8)}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 dark:text-stone-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatEventDate(order.orderDate)}
                    </span>
                    <span className="font-mono font-semibold text-stone-900 dark:text-stone-200">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/dashboard/orders/${order.orderId}`}
                  className="btn-secondary self-start sm:self-auto"
                >
                  View Tickets
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboardPage;
