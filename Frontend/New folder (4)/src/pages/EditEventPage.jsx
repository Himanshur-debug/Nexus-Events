import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, Link } from "react-router-dom";
import { fetchHostEventById, updateHostEvent } from "../lib/api";
import {
  updateEventSchema,
  formatDateForInput,
  toLocalDateTimePayload,
} from "../lib/validators";
import { useToast } from "../components/ui/ToastProvider";
import { LoaderCircle, AlertCircle, ArrowLeft } from "lucide-react";

const EditEventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const {
    data: event,
    isLoading: isLoadingEvent,
    isError: isLoadError,
    error: loadError,
  } = useQuery({
    queryKey: ["hostEvent", eventId],
    queryFn: () => fetchHostEventById(eventId),
    enabled: Boolean(eventId),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateEventSchema),
  });

  useEffect(() => {
    if (event) {
      reset({
        eventName: event.eventName || "",
        description: event.description || "",
        eventDate: formatDateForInput(event.eventDate),
        registrationEndDate: formatDateForInput(event.registrationEndDate),
        addressLine1: event.addressLine1 || "",
        addressLine2: event.addressLine2 || "",
        city: event.city || "",
        state: event.state || "",
        zipCode: event.zipCode || "",
        country: event.country || "",
        locationDetails: event.locationDetails || "",
        contactEmail: event.contactEmail || "",
        contactPhone: event.contactPhone || "",
      });
    }
  }, [event, reset]);

  const mutation = useMutation({
    mutationFn: updateHostEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myHostEvents"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["hostEvent", eventId] });
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      toast.success("Event details updated.");
      navigate(`/host/events/${eventId}/manage`);
    },
  });

  const onSubmit = (data) => {
    const payload = {
      eventName: data.eventName,
      description: data.description,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      state: data.state,
      zipCode: data.zipCode,
      country: data.country,
      locationDetails: data.locationDetails,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
    };

    const formattedEventDate = toLocalDateTimePayload(data.eventDate);
    if (formattedEventDate) {
      payload.eventDate = formattedEventDate;
    }

    const formattedRegEndDate = toLocalDateTimePayload(data.registrationEndDate);
    if (formattedRegEndDate) {
      payload.registrationEndDate = formattedRegEndDate;
    }

    mutation.mutate({ eventId, eventData: payload });
  };

  if (isLoadingEvent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isLoadError || !event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div role="alert" className="surface-card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 font-display text-2xl font-bold">
            Unable to load event
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {loadError?.message || "Event not found."}
          </p>
          <Link to="/host/dashboard" className="btn-primary mt-6">
            Back to Host Studio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/host/events/${eventId}/manage`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Manage Event
      </Link>

      <div className="surface-card p-6 sm:p-8">
        <div className="border-b border-stone-200/80 pb-5 dark:border-stone-800">
          <h1 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
            Edit Event Details
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Update details for{" "}
            <span className="font-semibold text-stone-900 dark:text-stone-100">
              {event.eventName}
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-8" noValidate>
          {/* Section 1: Core Details */}
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              1. Event Basics
            </h2>
            <div>
              <label htmlFor="edit-eventName" className="field-label">
                Event name
              </label>
              <input
                id="edit-eventName"
                type="text"
                aria-invalid={Boolean(errors.eventName)}
                {...register("eventName")}
                className="field-input"
              />
              {errors.eventName && (
                <p className="field-error">{errors.eventName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="edit-description" className="field-label">
                Description
              </label>
              <textarea
                id="edit-description"
                rows={4}
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
                className="field-input"
              />
              {errors.description && (
                <p className="field-error">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-registrationEndDate" className="field-label">
                  Registration closes
                </label>
                <input
                  id="edit-registrationEndDate"
                  type="datetime-local"
                  aria-invalid={Boolean(errors.registrationEndDate)}
                  {...register("registrationEndDate")}
                  className="field-input"
                />
                {errors.registrationEndDate && (
                  <p className="field-error">
                    {errors.registrationEndDate.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="edit-eventDate" className="field-label">
                  Event date &amp; time
                </label>
                <input
                  id="edit-eventDate"
                  type="datetime-local"
                  aria-invalid={Boolean(errors.eventDate)}
                  {...register("eventDate")}
                  className="field-input"
                />
                {errors.eventDate && (
                  <p className="field-error">{errors.eventDate.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Venue & Address */}
          <section className="space-y-4 border-t border-stone-200/80 pt-8 dark:border-stone-800">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              2. Venue &amp; Address
            </h2>
            <div>
              <label htmlFor="edit-locationDetails" className="field-label">
                Venue name / room details
              </label>
              <input
                id="edit-locationDetails"
                type="text"
                aria-invalid={Boolean(errors.locationDetails)}
                {...register("locationDetails")}
                className="field-input"
              />
              {errors.locationDetails && (
                <p className="field-error">{errors.locationDetails.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-addressLine1" className="field-label">
                  Street address
                </label>
                <input
                  id="edit-addressLine1"
                  type="text"
                  aria-invalid={Boolean(errors.addressLine1)}
                  {...register("addressLine1")}
                  className="field-input"
                />
                {errors.addressLine1 && (
                  <p className="field-error">{errors.addressLine1.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-addressLine2" className="field-label">
                  Apartment, suite, etc. (optional)
                </label>
                <input
                  id="edit-addressLine2"
                  type="text"
                  {...register("addressLine2")}
                  className="field-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="edit-city" className="field-label">
                  City
                </label>
                <input
                  id="edit-city"
                  type="text"
                  aria-invalid={Boolean(errors.city)}
                  {...register("city")}
                  className="field-input"
                />
                {errors.city && (
                  <p className="field-error">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-state" className="field-label">
                  State / Province
                </label>
                <input
                  id="edit-state"
                  type="text"
                  aria-invalid={Boolean(errors.state)}
                  {...register("state")}
                  className="field-input"
                />
                {errors.state && (
                  <p className="field-error">{errors.state.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-zipCode" className="field-label">
                  ZIP / Postal code
                </label>
                <input
                  id="edit-zipCode"
                  type="text"
                  aria-invalid={Boolean(errors.zipCode)}
                  {...register("zipCode")}
                  className="field-input"
                />
                {errors.zipCode && (
                  <p className="field-error">{errors.zipCode.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="edit-country" className="field-label">
                Country
              </label>
              <input
                id="edit-country"
                type="text"
                aria-invalid={Boolean(errors.country)}
                {...register("country")}
                className="field-input"
              />
              {errors.country && (
                <p className="field-error">{errors.country.message}</p>
              )}
            </div>
          </section>

          {/* Section 3: Contact */}
          <section className="space-y-4 border-t border-stone-200/80 pt-8 dark:border-stone-800">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              3. Organizer Contact
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-contactEmail" className="field-label">
                  Contact email
                </label>
                <input
                  id="edit-contactEmail"
                  type="email"
                  aria-invalid={Boolean(errors.contactEmail)}
                  {...register("contactEmail")}
                  className="field-input"
                />
                {errors.contactEmail && (
                  <p className="field-error">{errors.contactEmail.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-contactPhone" className="field-label">
                  Contact phone
                </label>
                <input
                  id="edit-contactPhone"
                  type="tel"
                  aria-invalid={Boolean(errors.contactPhone)}
                  {...register("contactPhone")}
                  className="field-input"
                />
                {errors.contactPhone && (
                  <p className="field-error">{errors.contactPhone.message}</p>
                )}
              </div>
            </div>
          </section>

          {mutation.isError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{mutation.error?.message || "Failed to update event."}</span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-stone-200/80 pt-6 dark:border-stone-800">
            <Link to={`/host/events/${eventId}/manage`} className="btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="btn-primary px-6"
            >
              {mutation.isPending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEventPage;
