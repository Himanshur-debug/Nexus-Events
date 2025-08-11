// --- File: src/pages/HostDashboardPage.jsx (NEW FILE) ---

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchMyHostEvents } from "../lib/api";
import { LoaderCircle, AlertTriangle, PlusCircle, Settings } from "lucide-react";

const HostDashboardPage = () => {
  const {
    data: events,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["myHostEvents"],
    queryFn: fetchMyHostEvents,
  });

  // Helper function to get styling for status badges
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "UPCOMING":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "ACTIVE":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
      case "CANCELLED":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Host Dashboard
        </h1>
        <Link
          to="/host/events/create"
          className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <PlusCircle className="w-5 h-5" />
          Create New Event
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <h2 className="text-xl font-semibold">My Events</h2>
        </div>
        {isLoading && (
          <div className="p-6 text-center">
            <LoaderCircle className="w-8 h-8 mx-auto animate-spin text-indigo-600" />
          </div>
        )}
        {isError && (
          <div className="p-6 text-red-500">
            <AlertTriangle className="inline w-5 h-5 mr-2" />
            {error.message}
          </div>
        )}
        {events && (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {events.length === 0 ? (
              <li className="p-6 text-center text-gray-500">
                You haven't created any events yet.
              </li>
            ) : (
              events.map((event) => (
                <li
                  key={event.eventId}
                  className="p-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                >
                  <div className="flex-grow">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {event.eventName}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {event.city}, {event.state}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(
                        event.status
                      )}`}
                    >
                      {event.status}
                    </span>
                    <Link
                      to={`/host/events/${event.eventId}/manage`}
                      className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200 flex items-center gap-1 text-sm font-medium"
                    >
                      <Settings className="w-4 h-4" />
                      Manage
                    </Link>
                  </div>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </div>
  );
};

export default HostDashboardPage;
