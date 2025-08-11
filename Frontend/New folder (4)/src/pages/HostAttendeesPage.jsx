// --- File: src/pages/HostAttendeesPage.jsx (NEW FILE) ---

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { fetchEventAttendees } from "../lib/api";
import { LoaderCircle, AlertTriangle, ArrowLeft, User } from "lucide-react";

const HostAttendeesPage = () => {
  const { eventId } = useParams();

  const {
    data: attendees,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["eventAttendees", eventId],
    queryFn: () => fetchEventAttendees(eventId),
    enabled: !!eventId,
  });

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to={`/host/events/${eventId}/manage`}
        className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Management
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">
        Event Attendees
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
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
        {attendees && (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {attendees.length === 0 ? (
              <li className="p-6 text-center text-gray-500 dark:text-gray-400">
                No attendees have purchased tickets yet.
              </li>
            ) : (
              attendees.map((attendee) => (
                <li
                  key={attendee.ticketPurchaseId}
                  className="p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-full">
                      <User className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {attendee.customerName}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {attendee.customerEmail}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {attendee.ticketTypeName}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Quantity: {attendee.quantity}
                    </p>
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

export default HostAttendeesPage;
