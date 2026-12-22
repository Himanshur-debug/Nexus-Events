import React, { useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchHostEventById,
  fetchEventImages,
  uploadEventImage,
  deleteEventImage,
  cancelHostEvent,
} from "../lib/api";
import { useToast } from "../components/ui/ToastProvider";
import ConfirmModal from "../components/ui/ConfirmModal";
import StatusBadge from "../components/ui/StatusBadge";
import { formatEventDateTime } from "../lib/validators";
import {
  LoaderCircle,
  AlertCircle,
  Edit,
  Ticket,
  Users,
  UploadCloud,
  Trash2,
  ArrowLeft,
  Ban,
  ExternalLink,
} from "lucide-react";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const ImageManager = ({ eventId }) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const toast = useToast();
  const [imageToDelete, setImageToDelete] = useState(null);

  const {
    data: images = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["eventImages", eventId],
    queryFn: () => fetchEventImages(eventId),
  });

  const uploadMutation = useMutation({
    mutationFn: uploadEventImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventImages", eventId] });
      toast.success("Image uploaded successfully.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to upload image.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEventImage,
    onSuccess: () => {
      setImageToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["eventImages", eventId] });
      toast.success("Image deleted.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to delete image.");
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please upload a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    uploadMutation.mutate({ eventId, file });
  };

  return (
    <section className="surface-card p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
            Event Gallery
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Upload crisp cover photos (JPEG, PNG, WebP, or GIF up to 5 MB).
          </p>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          aria-label="Choose event image file"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadMutation.isPending}
          className="btn-primary self-start text-xs sm:self-auto"
        >
          {uploadMutation.isPending ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              Upload Image
            </>
          )}
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoaderCircle className="h-6 w-6 animate-spin text-brand-600" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error?.message || "Could not load images."}</span>
        </div>
      ) : images.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-stone-300 py-8 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
          No images uploaded yet. A default editorial cover image will be shown
          until you upload one.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {images.map((image) => (
            <div
              key={image.imageId}
              className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-800"
            >
              <img
                src={image.imageUrl}
                alt={image.description || "Event gallery photo"}
                className="aspect-[4/3] w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImageToDelete(image)}
                aria-label={`Delete image ${image.description || ""}`}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-stone-950/75 text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(imageToDelete)}
        title="Delete event image?"
        message="This photo will be removed from your event listing immediately."
        confirmLabel="Delete Image"
        isPending={deleteMutation.isPending}
        onCancel={() => setImageToDelete(null)}
        onConfirm={() =>
          imageToDelete &&
          deleteMutation.mutate({ eventId, imageId: imageToDelete.imageId })
        }
      />
    </section>
  );
};

const HostEventManagePage = () => {
  const { eventId } = useParams();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hostEvent", eventId],
    queryFn: () => fetchHostEventById(eventId),
    enabled: Boolean(eventId),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelHostEvent(eventId),
    onSuccess: () => {
      setConfirmCancelOpen(false);
      queryClient.invalidateQueries({ queryKey: ["hostEvent", eventId] });
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      queryClient.invalidateQueries({ queryKey: ["myHostEvents"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event cancelled and confirmed attendees have been notified.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to cancel event.");
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div role="alert" className="surface-card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 font-display text-2xl font-bold">
            Unable to load event
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {error?.message || "Event not found."}
          </p>
          <Link to="/host/dashboard" className="btn-primary mt-6">
            Back to Host Studio
          </Link>
        </div>
      </div>
    );
  }

  const canCancel =
    event.status !== "CANCELLED" && event.status !== "COMPLETED";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/host/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Host Studio
      </Link>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-6 dark:border-stone-800 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
              {event.eventName}
            </h1>
            <StatusBadge status={event.status} />
          </div>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
            {formatEventDateTime(event.eventDate)} · {event.city}, {event.state}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/events/${eventId}`}
            className="btn-secondary py-2 text-xs"
          >
            Public Listing
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              className="btn-danger py-2 text-xs"
            >
              <Ban className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel Event
            </button>
          )}
        </div>
      </div>

      {/* Management Actions */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to={`/host/events/${eventId}/edit`}
          className="surface-card group p-6 transition-all hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-elevated dark:hover:border-stone-700"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <Edit className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-base font-bold text-stone-900 group-hover:text-brand-600 dark:text-stone-100 dark:group-hover:text-brand-400">
            Edit Details
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
            Update title, schedule, venue address, and organizer contact info.
          </p>
        </Link>

        <Link
          to={`/host/events/${eventId}/tickets`}
          className="surface-card group p-6 transition-all hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-elevated dark:hover:border-stone-700"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-base font-bold text-stone-900 group-hover:text-brand-600 dark:text-stone-100 dark:group-hover:text-brand-400">
            Manage Tickets
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
            Create, edit, and track inventory across free or paid ticket tiers.
          </p>
        </Link>

        <Link
          to={`/host/events/${eventId}/attendees`}
          className="surface-card group p-6 transition-all hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-elevated dark:hover:border-stone-700"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-base font-bold text-stone-900 group-hover:text-brand-600 dark:text-stone-100 dark:group-hover:text-brand-400">
            Attendee List
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
            Inspect confirmed guests, filter passes, and export your roster.
          </p>
        </Link>
      </div>

      {/* Image Gallery Manager */}
      <div className="mt-8">
        <ImageManager eventId={eventId} />
      </div>

      <ConfirmModal
        isOpen={confirmCancelOpen}
        title="Cancel this event?"
        message={`Cancelling "${event.eventName}" will mark the event CANCELLED, cancel pending reservations, and email all confirmed attendees. This cannot be undone.`}
        confirmLabel="Cancel Event"
        isPending={cancelMutation.isPending}
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={() => cancelMutation.mutate()}
      />
    </div>
  );
};

export default HostEventManagePage;
