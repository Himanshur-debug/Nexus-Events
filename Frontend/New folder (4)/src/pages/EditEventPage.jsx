// --- File: src/pages/EditEventPage.jsx ---

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate, Link } from "react-router-dom";
import { fetchHostEventById, updateHostEvent } from "../lib/api";
import { LoaderCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";

// Define the validation schema for updating an event.
// It's derived from the create schema but makes all fields optional.
const updateEventSchema = z
  .object({
    eventName: z
      .string()
      .min(3, { message: "Event name must be at least 3 characters." })
      .optional(),
    description: z
      .string()
      .min(20, { message: "Description must be at least 20 characters long." })
      .optional(),
    eventDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "A valid date is required.",
      })
      .optional(),
    registrationEndDate: z
      .string()
      .refine((val) => !isNaN(Date.parse(val)), {
        message: "A valid date is required.",
      })
      .optional(),
    addressLine1: z
      .string()
      .min(1, { message: "Street address is required." })
      .optional(),
    addressLine2: z.string().optional(),
    city: z.string().min(1, { message: "City is required." }).optional(),
    state: z.string().min(1, { message: "State is required." }).optional(),
    zipCode: z.string().min(1, { message: "ZIP code is required." }).optional(),
    country: z.string().min(1, { message: "Country is required." }).optional(),
    locationDetails: z
      .string()
      .min(1, { message: "Location details are required." })
      .optional(),
    contactEmail: z
      .string()
      .email({ message: "A valid contact email is required." })
      .optional(),
    contactPhone: z
      .string()
      .regex(/^\+?[0-9]{10,15}$/, {
        message: "A valid phone number is required.",
      })
      .optional(),
  })
  .partial();

const EditEventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset, // Function from react-hook-form to populate the form
  } = useForm({
    resolver: zodResolver(updateEventSchema),
  });

  // 1. Fetch the current event data
  const {
    data: event,
    isLoading: isLoadingEvent,
    isError: isEventError,
    error: eventError,
  } = useQuery({
    queryKey: ["hostEvent", eventId],
    queryFn: () => fetchHostEventById(eventId),
    enabled: !!eventId,
  });

  // 2. When the event data is successfully fetched, populate the form fields
  useEffect(() => {
    if (event) {
      const formatDateForInput = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        return date.toISOString().slice(0, 16);
      };

      reset({
        ...event,
        eventDate: formatDateForInput(event.eventDate),
        registrationEndDate: formatDateForInput(event.registrationEndDate),
      });
    }
  }, [event, reset]);

  // 3. Set up the mutation for submitting the update
  const mutation = useMutation({
    mutationFn: updateHostEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hostEvent", eventId] });
      queryClient.invalidateQueries({ queryKey: ["myHostEvents"] });
      navigate(`/host/events/${eventId}/manage`);
    },
  });

  const onSubmit = (data) => {
    const eventData = {
      ...data,
      eventDate: new Date(data.eventDate).toISOString(),
      registrationEndDate: new Date(data.registrationEndDate).toISOString(),
    };
    mutation.mutate({ eventId, eventData });
  };

  const inputStyles =
    "block w-full rounded-md border-0 py-1.5 px-2 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 bg-white dark:bg-gray-700";
  const labelStyles =
    "block text-sm font-medium leading-6 text-gray-900 dark:text-gray-200";
  const errorInputStyles = "ring-red-500 dark:ring-red-500";
  const errorMessageStyles = "text-red-500 text-xs mt-1";

  if (isLoadingEvent) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (isEventError) {
    return (
      <div className="p-6 text-red-500">
        <AlertCircle className="inline w-5 h-5 mr-2" />
        {eventError.message}
      </div>
    );
  }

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
        Edit Event
      </h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md"
      >
        {/* --- Event Details Section --- */}
        <div className="border-b border-gray-900/10 dark:border-gray-700 pb-8">
          <h2 className="text-base font-semibold leading-7">Event Details</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">
            <div className="sm:col-span-4">
              <label htmlFor="eventName" className={labelStyles}>
                Event Name
              </label>
              <input
                type="text"
                {...register("eventName")}
                id="eventName"
                className={`${inputStyles} ${
                  errors.eventName ? errorInputStyles : ""
                }`}
              />
              {errors.eventName && (
                <p className={errorMessageStyles}>{errors.eventName.message}</p>
              )}
            </div>
            <div className="col-span-full">
              <label htmlFor="description" className={labelStyles}>
                Description
              </label>
              <textarea
                {...register("description")}
                id="description"
                rows={3}
                className={`${inputStyles} ${
                  errors.description ? errorInputStyles : ""
                }`}
              ></textarea>
              {errors.description && (
                <p className={errorMessageStyles}>
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="eventDate" className={labelStyles}>
                Event Date & Time
              </label>
              <input
                type="datetime-local"
                {...register("eventDate")}
                id="eventDate"
                className={`${inputStyles} ${
                  errors.eventDate ? errorInputStyles : ""
                }`}
              />
              {errors.eventDate && (
                <p className={errorMessageStyles}>{errors.eventDate.message}</p>
              )}
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="registrationEndDate" className={labelStyles}>
                Registration End Date
              </label>
              <input
                type="datetime-local"
                {...register("registrationEndDate")}
                id="registrationEndDate"
                className={`${inputStyles} ${
                  errors.registrationEndDate ? errorInputStyles : ""
                }`}
              />
              {errors.registrationEndDate && (
                <p className={errorMessageStyles}>
                  {errors.registrationEndDate.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* --- Location & Contact Sections would go here, following the same pattern --- */}

        {mutation.isError && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md">
            <AlertCircle className="inline w-5 h-5 mr-2" />
            {mutation.error.message}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-x-6">
          <button
            type="button"
            onClick={() => navigate(`/host/events/${eventId}/manage`)}
            className="text-sm font-semibold leading-6"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-400"
          >
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditEventPage;
