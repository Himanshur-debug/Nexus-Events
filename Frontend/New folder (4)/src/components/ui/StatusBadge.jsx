import React from "react";

const STATUS_STYLES = {
  UPCOMING:
    "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-400/20",
  ACTIVE:
    "bg-teal-50 text-teal-800 ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-400/20",
  COMPLETED:
    "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-400/20",
  PENDING:
    "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-400/20",
  CANCELLED:
    "bg-rose-50 text-rose-800 ring-rose-600/20 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-400/20",
  FAILED:
    "bg-rose-50 text-rose-800 ring-rose-600/20 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-400/20",
  ADMIN:
    "bg-stone-900 text-stone-100 ring-stone-900/20 dark:bg-stone-100 dark:text-stone-900 dark:ring-stone-100/20",
  HOST:
    "bg-brand-50 text-brand-800 ring-brand-600/20 dark:bg-brand-950/70 dark:text-brand-300 dark:ring-brand-400/20",
  CUSTOMER:
    "bg-stone-100 text-stone-700 ring-stone-500/20 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-500/20",
};

const StatusBadge = ({ status, className = "" }) => {
  const key = String(status || "").toUpperCase();
  const colorClass =
    STATUS_STYLES[key] ||
    "bg-stone-100 text-stone-700 ring-stone-500/20 dark:bg-stone-800 dark:text-stone-300";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ring-1 ring-inset ${colorClass} ${className}`}
    >
      {key || "UNKNOWN"}
    </span>
  );
};

export default StatusBadge;
