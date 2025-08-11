// --- File: src/components/EventCard.jsx ---

import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchEventImages } from "../lib/api";
import { MapPin, ArrowRight } from "lucide-react";

export default function EventCard({ event }) {
  const eventDate = new Date(event.eventDate);
  const month = eventDate
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const day = eventDate.getDate();

  // Fetch images for this specific event
  const { data: images } = useQuery({
    queryKey: ["eventImages", event.eventId],
    queryFn: () => fetchEventImages(event.eventId),
  });

  // Use the first image as the primary, or null if none exist
  const primaryImage = images && images.length > 0 ? images[0].imageUrl : null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col border border-gray-200 dark:border-gray-700">
      <div className="relative">
        <div className="h-56 bg-gray-200 dark:bg-gray-700">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={event.eventName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-gray-400 dark:text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-12v.75m0 3v.75m0 3v.75m0 3V18m-3 .75h18A2.25 2.25 0 0021 16.5V7.5A2.25 2.25 0 0018.75 6H5.25A2.25 2.25 0 003 7.5v9A2.25 2.25 0 005.25 18.75z"
                />
              </svg>
            </div>
          )}
        </div>
        <div className="absolute top-4 left-4 bg-white/90 dark:bg-gray-900/80 backdrop-blur-sm px-3 py-2 rounded-xl text-center shadow-md border border-gray-200 dark:border-gray-700">
          <p className="text-indigo-600 dark:text-indigo-400 font-bold text-xl">
            {day}
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-xs font-semibold tracking-wider">
            {month}
          </p>
        </div>
      </div>
      <div className="p-5 flex-grow flex flex-col">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 flex-grow leading-tight">
          {event.eventName}
        </h3>
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
          <span className="truncate">
            {event.city}, {event.state}
          </span>
        </div>
        <Link
          to={`/events/${event.eventId}`}
          className="mt-5 w-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold py-2.5 px-4 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300"
        >
          View Details
          <ArrowRight className="w-4 h-4 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
        </Link>
      </div>
    </div>
  );
}
