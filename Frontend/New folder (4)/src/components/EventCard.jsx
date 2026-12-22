import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchEventImages } from "../lib/api";
import { MapPin, ArrowUpRight, Calendar } from "lucide-react";

const FALLBACK_IMAGE = "/images/event-fallback.jpg";

const EventCard = ({ event }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const { data: images } = useQuery({
    queryKey: ["eventImages", event.eventId],
    queryFn: () => fetchEventImages(event.eventId),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const primaryImageUrl =
    !imgFailed && images && images.length > 0
      ? images[0].imageUrl
      : FALLBACK_IMAGE;

  const eventDateObj = event.eventDate ? new Date(event.eventDate) : null;
  const isValidDate = eventDateObj && !Number.isNaN(eventDateObj.getTime());

  const monthLabel = isValidDate
    ? eventDateObj.toLocaleDateString("en-US", { month: "short" })
    : "TBA";
  const dayLabel = isValidDate ? eventDateObj.getDate() : "--";
  const timeLabel = isValidDate
    ? eventDateObj.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <Link
      to={`/events/${event.eventId}`}
      className="group surface-card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-elevated dark:hover:border-stone-700"
    >
      {/* Cover Image with Calendar Stamp */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
        <img
          src={primaryImageUrl}
          alt={event.eventName}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-stone-950/55 via-transparent to-transparent"
        />

        {/* Editorial Calendar Date Stamp */}
        <div className="absolute left-3.5 top-3.5 flex min-w-[52px] flex-col items-center rounded-xl bg-white/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur-sm dark:bg-stone-900/95">
          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {monthLabel}
          </span>
          <span className="font-display text-lg font-extrabold leading-none text-stone-900 dark:text-stone-50">
            {dayLabel}
          </span>
        </div>

        {/* Status Pill if ACTIVE */}
        {event.status === "ACTIVE" && (
          <span className="absolute right-3.5 top-3.5 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            Happening Now
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
          <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <span>
            {isValidDate
              ? `${eventDateObj.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })} · ${timeLabel}`
              : "Date TBA"}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-lg font-bold leading-snug text-stone-900 transition-colors group-hover:text-brand-600 dark:text-stone-100 dark:group-hover:text-brand-400">
          {event.eventName}
        </h3>

        {event.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
            {event.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4 text-xs text-stone-600 dark:border-stone-800/80 dark:text-stone-400">
          <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
            <span className="truncate">
              {event.city}, {event.state}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-brand-600 transition-transform group-hover:translate-x-0.5 dark:text-brand-400">
            Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
