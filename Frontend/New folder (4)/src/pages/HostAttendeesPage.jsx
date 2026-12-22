import React, { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchEventAttendees } from "../lib/api";
import {
  LoaderCircle,
  AlertCircle,
  Users,
  Ticket,
  Mail,
  ArrowLeft,
  Search,
  Download,
} from "lucide-react";

const HostAttendeesPage = () => {
  const { eventId } = useParams();
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: attendees = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["attendees", eventId],
    queryFn: () => fetchEventAttendees(eventId),
    enabled: Boolean(eventId),
  });

  const filteredAttendees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return attendees;
    return attendees.filter((a) =>
      [a.customerName, a.customerEmail, a.ticketTypeName]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [attendees, searchQuery]);

  const totalTickets = useMemo(
    () => attendees.reduce((acc, a) => acc + Number(a.quantity || 0), 0),
    [attendees]
  );

  const exportCsv = () => {
    const sanitizeCell = (value) => {
      const str = String(value ?? "");
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const headers = ["Name", "Email", "Ticket Type", "Quantity"];
    const rows = filteredAttendees.map((a) => [
      sanitizeCell(a.customerName),
      sanitizeCell(a.customerEmail),
      sanitizeCell(a.ticketTypeName),
      Number(a.quantity ?? 0),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `event-${eventId}-attendees.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/host/events/${eventId}/manage`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Manage Event
      </Link>

      <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 dark:border-stone-800 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
            Confirmed Attendees
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {attendees.length} confirmed{" "}
            {attendees.length === 1 ? "line item" : "line items"} ·{" "}
            {totalTickets} total {totalTickets === 1 ? "pass" : "passes"}
          </p>
        </div>

        {attendees.length > 0 && (
          <button
            type="button"
            onClick={exportCsv}
            className="btn-secondary self-start text-xs sm:self-auto"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        )}
      </div>

      {attendees.length > 0 && (
        <div className="mt-6 relative max-w-sm">
          <label htmlFor="attendee-search" className="sr-only">
            Search attendees
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            id="attendee-search"
            type="text"
            inputMode="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, email, or tier..."
            className="field-input pl-10"
          />
        </div>
      )}

      <div className="mt-6">
        {isLoading ? (
          <div className="flex justify-center py-14">
            <LoaderCircle className="h-8 w-8 animate-spin text-brand-600" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="surface-card flex items-center gap-3 border-rose-200 bg-rose-50/70 p-5 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error?.message || "Failed to load attendees."}</span>
          </div>
        ) : filteredAttendees.length === 0 ? (
          <div className="surface-card flex flex-col items-center p-12 text-center">
            <Users className="h-9 w-9 text-stone-400" />
            <h2 className="mt-3 font-display text-base font-bold text-stone-900 dark:text-stone-100">
              {attendees.length === 0
                ? "No confirmed attendees yet"
                : "No matching attendees"}
            </h2>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
              {attendees.length === 0
                ? "Guests appear here automatically once their orders are completed."
                : "Try a different search query."}
            </p>
          </div>
        ) : (
          <div className="surface-card divide-y divide-stone-200/80 overflow-hidden dark:divide-stone-800">
            {filteredAttendees.map((attendee) => (
              <div
                key={attendee.ticketPurchaseId}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-stone-900 dark:text-stone-100">
                    {attendee.customerName}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{attendee.customerEmail}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800 dark:bg-brand-950/60 dark:text-brand-300 sm:self-auto">
                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {attendee.quantity} &times; {attendee.ticketTypeName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HostAttendeesPage;
