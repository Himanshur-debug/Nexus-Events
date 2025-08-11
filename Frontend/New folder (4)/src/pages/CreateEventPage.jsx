// --- File: src/pages/CreateEventPage.jsx ---

import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createHostEvent } from "../lib/api";
import { AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createEventSchema } from "../lib/validators";

const CreateEventPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // --- START: React Hook Form Setup ---
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createEventSchema),
  });
  // --- END: React Hook Form Setup ---

  const mutation = useMutation({
    mutationFn: createHostEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myHostEvents"] });
      navigate("/host/dashboard");
    },
  });

  // The onSubmit function now receives the validated data from React Hook Form
  const onSubmit = (data) => {
    const eventData = {
      ...data,
      eventDate: new Date(data.eventDate).toISOString(),
      registrationEndDate: new Date(data.registrationEndDate).toISOString(),
    };
    mutation.mutate(eventData);
  };

  const inputStyles =
    "block w-full rounded-md border-0 py-1.5 px-2 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 bg-white dark:bg-gray-700";
  const labelStyles =
    "block text-sm font-medium leading-6 text-gray-900 dark:text-gray-200";
  const errorInputStyles = "ring-red-500 dark:ring-red-500";
  const errorMessageStyles = "text-red-500 text-xs mt-1";

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">
        Create a New Event
      </h1>
      {/* The form now uses the handleSubmit from React Hook Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md border border-gray-200 dark:border-gray-700"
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

        {/* --- Location Section --- */}
        <div className="border-b border-gray-900/10 dark:border-gray-700 pb-8">
          <h2 className="text-base font-semibold leading-7">Location</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">
            <div className="col-span-full">
              <label htmlFor="addressLine1" className={labelStyles}>
                Street address
              </label>
              <input
                type="text"
                {...register("addressLine1")}
                id="addressLine1"
                className={`${inputStyles} ${
                  errors.addressLine1 ? errorInputStyles : ""
                }`}
              />
              {errors.addressLine1 && (
                <p className={errorMessageStyles}>
                  {errors.addressLine1.message}
                </p>
              )}
            </div>
            <div className="col-span-full">
              <label htmlFor="addressLine2" className={labelStyles}>
                Apartment, suite, etc. (optional)
              </label>
              <input
                type="text"
                {...register("addressLine2")}
                id="addressLine2"
                className={inputStyles}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="city" className={labelStyles}>
                City
              </label>
              <input
                type="text"
                {...register("city")}
                id="city"
                className={`${inputStyles} ${
                  errors.city ? errorInputStyles : ""
                }`}
              />
              {errors.city && (
                <p className={errorMessageStyles}>{errors.city.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="state" className={labelStyles}>
                State / Province
              </label>
              <input
                type="text"
                {...register("state")}
                id="state"
                className={`${inputStyles} ${
                  errors.state ? errorInputStyles : ""
                }`}
              />
              {errors.state && (
                <p className={errorMessageStyles}>{errors.state.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="zipCode" className={labelStyles}>
                ZIP / Postal code
              </label>
              <input
                type="text"
                {...register("zipCode")}
                id="zipCode"
                className={`${inputStyles} ${
                  errors.zipCode ? errorInputStyles : ""
                }`}
              />
              {errors.zipCode && (
                <p className={errorMessageStyles}>{errors.zipCode.message}</p>
              )}
            </div>
            <div className="col-span-full">
              <label htmlFor="country" className={labelStyles}>
                Country
              </label>
              <input
                type="text"
                {...register("country")}
                id="country"
                className={`${inputStyles} ${
                  errors.country ? errorInputStyles : ""
                }`}
              />
              {errors.country && (
                <p className={errorMessageStyles}>{errors.country.message}</p>
              )}
            </div>
            <div className="col-span-full">
              <label htmlFor="locationDetails" className={labelStyles}>
                Location Details (e.g., "Main Hall")
              </label>
              <input
                type="text"
                {...register("locationDetails")}
                id="locationDetails"
                className={`${inputStyles} ${
                  errors.locationDetails ? errorInputStyles : ""
                }`}
              />
              {errors.locationDetails && (
                <p className={errorMessageStyles}>
                  {errors.locationDetails.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* --- Contact Section --- */}
        <div>
          <h2 className="text-base font-semibold leading-7">
            Contact Information
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label htmlFor="contactEmail" className={labelStyles}>
                Contact Email
              </label>
              <input
                type="email"
                {...register("contactEmail")}
                id="contactEmail"
                className={`${inputStyles} ${
                  errors.contactEmail ? errorInputStyles : ""
                }`}
              />
              {errors.contactEmail && (
                <p className={errorMessageStyles}>
                  {errors.contactEmail.message}
                </p>
              )}
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="contactPhone" className={labelStyles}>
                Contact Phone
              </label>
              <input
                type="tel"
                {...register("contactPhone")}
                id="contactPhone"
                className={`${inputStyles} ${
                  errors.contactPhone ? errorInputStyles : ""
                }`}
              />
              {errors.contactPhone && (
                <p className={errorMessageStyles}>
                  {errors.contactPhone.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {mutation.isError && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md">
            <AlertCircle className="inline w-5 h-5 mr-2" />
            {mutation.error.message}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-x-6 border-t border-gray-900/10 dark:border-gray-700 pt-6">
          <button
            type="button"
            onClick={() => navigate("/host/dashboard")}
            className="text-sm font-semibold leading-6 text-gray-900 dark:text-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-400"
          >
            {mutation.isPending ? "Creating..." : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEventPage;
