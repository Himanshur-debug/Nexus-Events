import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchMyHostEvents } from "../lib/api";
import StatusBadge from "../components/ui/StatusBadge";
import { formatEventDate } from "../lib/validators";
import {
  Plus,
  Calendar,
  MapPin,
  LoaderCircle,
  AlertCircle,
  Settings,
  ExternalLink,
} from "lucide-react";

const HostDashboardPage = () => {
  const {
    data: events = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["myHostEvents"],
    queryFn: fetchMyHostEvents,
  });

  const upcomingCount = events.filter(
    (e) => e.status === "UPCOMING" || e.status === "ACTIVE"
  ).length;
  const cancelledCount = events.filter((e) => e.status === "CANCELLED").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 dark:border-stone-800 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50">
            Host Studio
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Create events, configure ticket tiers, upload photos, and track your
            attendees.
          </p>
        </div>
        <Link
          to="/host/events/create"
          id="host-create-event-btn"
          className="btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create New Event
        </Link>
      </div>

      {/* Summary Metrics */}
      {!isLoading && !isError && events.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Hosted
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50">
              {events.length}
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Active &amp; Upcoming
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {upcomingCount}
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Cancelled
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-stone-600 dark:text-stone-400">
              {cancelledCount}
            </p>
          </div>
        </div>
      )}

      {/* Events List */}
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
            <span>{error?.message || "Failed to load your hosted events."}</span>
          </div>
        ) : events.length === 0 ? (
          <div className="surface-card flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
              <Calendar className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              No events hosted yet
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-stone-600 dark:text-stone-400">
              Publish your first event in minutes and start selling tickets
              immediately.
            </p>
            <Link to="/host/events/create" className="btn-primary mt-6">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Event
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event.eventId}
                className="surface-card flex flex-col justify-between gap-4 p-5 transition-colors hover:border-stone-300 dark:hover:border-stone-700 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="truncate font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                      {event.eventName}
                    </h2>
                    <StatusBadge status={event.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 dark:text-stone-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatEventDate(event.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {event.city}, {event.state}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={`/events/${event.eventId}`}
                    className="btn-secondary py-2 text-xs"
                  >
                    Public View
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/host/events/${event.eventId}/manage`}
                    className="btn-primary py-2 text-xs"
                  >
                    <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HostDashboardPage;
