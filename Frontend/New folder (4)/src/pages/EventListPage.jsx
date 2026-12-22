import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchEvents } from "../lib/api";
import HeroSection from "../components/HeroSection";
import EventCard from "../components/EventCard";
import { useAuth } from "../contexts/AuthContext";
import {
  AlertCircle,
  CalendarOff,
  RefreshCw,
  SlidersHorizontal,
  Plus,
} from "lucide-react";

const EventCardSkeleton = () => (
  <div className="surface-card overflow-hidden animate-pulse">
    <div className="aspect-[16/10] w-full bg-stone-200 dark:bg-stone-800" />
    <div className="space-y-3 p-5">
      <div className="h-3 w-32 rounded bg-stone-200 dark:bg-stone-800" />
      <div className="h-5 w-3/4 rounded bg-stone-200 dark:bg-stone-800" />
      <div className="h-4 w-full rounded bg-stone-200 dark:bg-stone-800" />
      <div className="h-4 w-2/3 rounded bg-stone-200 dark:bg-stone-800" />
    </div>
  </div>
);

const EventListPage = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [sortBy, setSortBy] = useState("date-asc");

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["events"],
    queryFn: fetchEvents,
  });

  const cities = useMemo(() => {
    const unique = new Set(
      events.map((e) => e.city?.trim()).filter(Boolean)
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [events]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = events.filter((event) => {
      if (selectedCity !== "ALL" && event.city?.trim() !== selectedCity) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        event.eventName,
        event.description,
        event.city,
        event.state,
        event.locationDetails,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name-asc") {
        return (a.eventName || "").localeCompare(b.eventName || "");
      }
      const timeA = a.eventDate ? new Date(a.eventDate).getTime() : 0;
      const timeB = b.eventDate ? new Date(b.eventDate).getTime() : 0;
      return sortBy === "date-desc" ? timeB - timeA : timeA - timeB;
    });
  }, [events, searchQuery, selectedCity, sortBy]);

  const hasActiveFilters = searchQuery.trim() !== "" || selectedCity !== "ALL";

  return (
    <div>
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalEventsCount={events.length}
      />

      <section
        id="upcoming-events-section"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        {/* Section Header + Controls */}
        <div className="flex flex-col gap-4 border-b border-stone-200/80 pb-6 dark:border-stone-800 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
              Upcoming Experiences
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {isLoading
                ? "Loading curated schedule..."
                : `Showing ${filteredEvents.length} of ${events.length} ${events.length === 1 ? "event" : "events"}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 text-stone-500"
                aria-hidden="true"
              />
              <label htmlFor="event-sort-select" className="sr-only">
                Sort events
              </label>
              <select
                id="event-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="field-input w-auto py-2 pr-8 text-xs font-medium"
              >
                <option value="date-asc">Soonest first</option>
                <option value="date-desc">Latest first</option>
                <option value="name-asc">Alphabetical (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* City Filter Pills */}
        {cities.length > 1 && (
          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter events by city"
          >
            <button
              type="button"
              onClick={() => setSelectedCity("ALL")}
              aria-pressed={selectedCity === "ALL"}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCity === "ALL"
                  ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                  : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
              }`}
            >
              All Cities
            </button>
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                aria-pressed={selectedCity === city}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCity === city
                    ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                    : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <EventCardSkeleton key={n} />
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div
            role="alert"
            className="mt-8 surface-card flex flex-col items-center justify-center p-10 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-stone-900 dark:text-stone-100">
              Unable to load events
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-stone-600 dark:text-stone-400">
              {error?.message ||
                "Please ensure the backend server is running and try again."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="btn-secondary mt-5"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {/* Empty / No Matches State */}
        {!isLoading && !isError && filteredEvents.length === 0 && (
          <div className="mt-8 surface-card flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
              <CalendarOff className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-stone-900 dark:text-stone-100">
              {hasActiveFilters
                ? "No matching events found"
                : "No upcoming events yet"}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-stone-600 dark:text-stone-400">
              {hasActiveFilters
                ? "Try broadening your search terms or switching back to all cities."
                : "Check back soon for new live experiences, or create the first one as a host."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCity("ALL");
                  }}
                  className="btn-secondary"
                >
                  Clear filters
                </button>
              )}
              {user?.role === "HOST" && (
                <Link to="/host/events/create" className="btn-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Event
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Event Grid */}
        {!isLoading && !isError && filteredEvents.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.eventId} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default EventListPage;