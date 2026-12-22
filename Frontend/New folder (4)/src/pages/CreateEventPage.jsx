import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { createHostEvent } from "../lib/api";
import { createEventSchema, toLocalDateTimePayload } from "../lib/validators";
import { useToast } from "../components/ui/ToastProvider";
import { LoaderCircle, AlertCircle, ArrowLeft } from "lucide-react";

const CreateEventPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createEventSchema),
  });

  const mutation = useMutation({
    mutationFn: createHostEvent,
    onSuccess: (createdEvent) => {
      queryClient.invalidateQueries({ queryKey: ["myHostEvents"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event published! Next, add ticket types and photos.");
      navigate(`/host/events/${createdEvent.eventId}/manage`);
    },
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      eventDate: toLocalDateTimePayload(data.eventDate),
      registrationEndDate: toLocalDateTimePayload(data.registrationEndDate),
    };
    mutation.mutate(payload);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/host/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Host Studio
      </Link>

      <div className="surface-card p-6 sm:p-8">
        <div className="border-b border-stone-200/80 pb-5 dark:border-stone-800">
          <h1 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
            Create a New Event
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Provide clear venue, schedule, and contact details so attendees know
            what to expect.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-8" noValidate>
          {/* Section 1: Core Details */}
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              1. Event Basics
            </h2>
            <div>
              <label htmlFor="eventName" className="field-label">
                Event name
              </label>
              <input
                id="eventName"
                type="text"
                aria-invalid={Boolean(errors.eventName)}
                placeholder="e.g., Sunset Acoustic Courtyard Sessions"
                {...register("eventName")}
                className="field-input"
              />
              {errors.eventName && (
                <p className="field-error">{errors.eventName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="field-label">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                aria-invalid={Boolean(errors.description)}
                placeholder="Tell guests about the lineup, schedule, and what makes this event special..."
                {...register("description")}
                className="field-input"
              />
              {errors.description && (
                <p className="field-error">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="registrationEndDate" className="field-label">
                  Registration closes
                </label>
                <input
                  id="registrationEndDate"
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
                <label htmlFor="eventDate" className="field-label">
                  Event date &amp; time
                </label>
                <input
                  id="eventDate"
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

          {/* Section 2: Location */}
          <section className="space-y-4 border-t border-stone-200/80 pt-8 dark:border-stone-800">
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              2. Venue &amp; Address
            </h2>
            <div>
              <label htmlFor="locationDetails" className="field-label">
                Venue name / room details
              </label>
              <input
                id="locationDetails"
                type="text"
                aria-invalid={Boolean(errors.locationDetails)}
                placeholder="e.g., Main Auditorium, Hall B"
                {...register("locationDetails")}
                className="field-input"
              />
              {errors.locationDetails && (
                <p className="field-error">{errors.locationDetails.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="addressLine1" className="field-label">
                  Street address
                </label>
                <input
                  id="addressLine1"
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
                <label htmlFor="addressLine2" className="field-label">
                  Apartment, suite, etc. (optional)
                </label>
                <input
                  id="addressLine2"
                  type="text"
                  {...register("addressLine2")}
                  className="field-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="city" className="field-label">
                  City
                </label>
                <input
                  id="city"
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
                <label htmlFor="state" className="field-label">
                  State / Province
                </label>
                <input
                  id="state"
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
                <label htmlFor="zipCode" className="field-label">
                  ZIP / Postal code
                </label>
                <input
                  id="zipCode"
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
              <label htmlFor="country" className="field-label">
                Country
              </label>
              <input
                id="country"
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
                <label htmlFor="contactEmail" className="field-label">
                  Contact email
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  aria-invalid={Boolean(errors.contactEmail)}
                  placeholder="events@example.com"
                  {...register("contactEmail")}
                  className="field-input"
                />
                {errors.contactEmail && (
                  <p className="field-error">{errors.contactEmail.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="contactPhone" className="field-label">
                  Contact phone
                </label>
                <input
                  id="contactPhone"
                  type="tel"
                  aria-invalid={Boolean(errors.contactPhone)}
                  placeholder="+1 555 234 5678"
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
              <span>{mutation.error?.message || "Failed to create event."}</span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-stone-200/80 pt-6 dark:border-stone-800">
            <Link to="/host/dashboard" className="btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              id="create-event-submit-btn"
              disabled={mutation.isPending}
              className="btn-primary px-6"
            >
              {mutation.isPending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                "Publish Event"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
