import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchMyOrderDetails, createPaymentIntent } from "../lib/api";
import { useToast } from "../components/ui/ToastProvider";
import StatusBadge from "../components/ui/StatusBadge";
import { formatCurrency, formatEventDateTime } from "../lib/validators";
import {
  LoaderCircle,
  AlertCircle,
  Ticket,
  Calendar,
  ArrowLeft,
  Copy,
  Check,
  CreditCard,
  ExternalLink,
} from "lucide-react";

const CustomerOrderDetailPage = () => {
  const { orderId } = useParams();
  const toast = useToast();
  const [copiedCode, setCopiedCode] = useState(null);
  const [paymentClientSecret, setPaymentClientSecret] = useState(null);

  useEffect(() => {
    setCopiedCode(null);
    setPaymentClientSecret(null);
  }, [orderId]);

  const {
    data: order,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["orderDetail", orderId],
    queryFn: () => fetchMyOrderDetails(orderId),
    enabled: Boolean(orderId),
  });

  const paymentIntentMutation = useMutation({
    mutationFn: () => createPaymentIntent(orderId),
    onSuccess: (data) => {
      setPaymentClientSecret(data?.clientSecret || null);
      toast.success(
        "Stripe payment intent initialized. Complete checkout or ask an administrator to confirm test orders."
      );
    },
    onError: (err) => {
      toast.error(err.message || "Could not initialize Stripe payment.");
    },
  });

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.info("Ticket code copied to clipboard.");
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast.error("Unable to copy ticket code.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div role="alert" className="surface-card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 font-display text-2xl font-bold">
            Order unavailable
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {error?.message || "We could not load this order."}
          </p>
          <Link to="/dashboard" className="btn-primary mt-6">
            Back to My Tickets
          </Link>
        </div>
      </div>
    );
  }

  const tickets = order.ticketPurchases || [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Tickets
      </Link>

      <div className="surface-card p-6 sm:p-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 dark:border-stone-800 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
                {order.eventName}
              </h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-2 font-mono text-xs text-stone-500 dark:text-stone-400">
              Order ID: {order.orderId}
            </p>
          </div>
          {order.eventId && (
            <Link
              to={`/events/${order.eventId}`}
              className="btn-secondary shrink-0 text-xs"
            >
              Event Page
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Summary Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-surface-mutedLight p-4 dark:bg-surface-mutedDark sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Order Date
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
              <Calendar className="h-4 w-4 text-brand-600" aria-hidden="true" />
              {formatEventDateTime(order.orderDate)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Paid
            </p>
            <p className="mt-1 font-mono text-base font-bold text-stone-900 dark:text-stone-50">
              {formatCurrency(order.totalAmount)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Order Status
            </p>
            <div className="mt-1">
              <StatusBadge status={order.status} />
            </div>
          </div>
        </div>

        {/* Pending Payment Banner */}
        {order.status === "PENDING" && Number(order.totalAmount) > 0 && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/60 dark:bg-amber-950/40">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Payment pending
                </p>
                <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                  Your tickets are reserved. Initialize payment to complete your
                  order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => paymentIntentMutation.mutate()}
                disabled={paymentIntentMutation.isPending}
                className="btn-primary shrink-0 text-xs"
              >
                {paymentIntentMutation.isPending ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Initializing...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Initialize Stripe Payment
                  </>
                )}
              </button>
            </div>
            {paymentClientSecret && (
              <p className="mt-3 break-all rounded-lg bg-white/80 p-2.5 font-mono text-xs text-stone-700 dark:bg-stone-900 dark:text-stone-300">
                Payment Intent Ready: {paymentClientSecret.slice(0, 28)}...
              </p>
            )}
          </div>
        )}

        {/* Tickets List */}
        <section className="mt-8">
          <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
            Digital Passes ({tickets.length})
          </h2>

          {tickets.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">
              No ticket passes are attached to this order.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {tickets.map((ticket) => {
                const isCopied = copiedCode === ticket.ticketCode;
                return (
                  <div
                    key={ticket.ticketPurchaseId}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900/70 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                        <Ticket className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-stone-100">
                          {ticket.ticketTypeName || "Event Pass"}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                          Quantity: {ticket.quantity} &times;{" "}
                          {formatCurrency(ticket.unitPriceAtPurchase)}
                        </p>
                      </div>
                    </div>

                    {ticket.ticketCode && (
                      <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 dark:border-stone-700 dark:bg-stone-800/80">
                        <span className="font-mono text-xs text-stone-700 dark:text-stone-200">
                          {ticket.ticketCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(ticket.ticketCode)}
                          aria-label="Copy ticket code"
                          className="rounded p-1 text-stone-500 transition-colors hover:text-stone-900 dark:hover:text-stone-100"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CustomerOrderDetailPage;
