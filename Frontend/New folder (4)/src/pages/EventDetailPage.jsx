import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchEventById,
  fetchTicketTypesForEvent,
  fetchEventImages,
  fetchReviewsForEvent,
  createOrder,
  createReview,
} from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../components/ui/ToastProvider";
import StatusBadge from "../components/ui/StatusBadge";
import { formatCurrency, formatEventDateTime } from "../lib/validators";
import {
  Calendar,
  MapPin,
  Clock,
  Mail,
  Phone,
  Ticket,
  LoaderCircle,
  Plus,
  Minus,
  ShoppingCart,
  Star,
  ArrowLeft,
  AlertCircle,
  MessageSquare,
} from "lucide-react";

const FALLBACK_IMAGE = "/images/event-fallback.jpg";

const EventDetailPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const toast = useToast();

  const [ticketQuantities, setTicketQuantities] = useState({});
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  // Review composer state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    setTicketQuantities({});
    setSelectedImageIdx(0);
    setFailedImages({});
    setRating(5);
    setComment("");
  }, [eventId]);

  const {
    data: event,
    isLoading: isLoadingEvent,
    isError: isEventError,
    error: eventError,
  } = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => fetchEventById(eventId),
    enabled: Boolean(eventId),
  });

  const { data: ticketTypes = [], isLoading: isLoadingTickets } = useQuery({
    queryKey: ["ticketTypes", eventId],
    queryFn: () => fetchTicketTypesForEvent(eventId),
    enabled: Boolean(eventId),
  });

  const { data: images = [] } = useQuery({
    queryKey: ["eventImages", eventId],
    queryFn: () => fetchEventImages(eventId),
    enabled: Boolean(eventId),
  });

  const { data: reviews = [], isLoading: isLoadingReviews } = useQuery({
    queryKey: ["eventReviews", eventId],
    queryFn: () => fetchReviewsForEvent(eventId),
    enabled: Boolean(eventId),
  });

  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (createdOrder) => {
      setTicketQuantities({});
      queryClient.invalidateQueries({ queryKey: ["ticketTypes", eventId] });
      queryClient.invalidateQueries({ queryKey: ["myOrders"] });
      if (createdOrder.status === "COMPLETED") {
        toast.success("Registration confirmed! Your free tickets are ready.");
      } else {
        toast.success("Order reserved! Review your order to complete payment.");
      }
      navigate(`/dashboard/orders/${createdOrder.orderId}`);
    },
    onError: (err) => {
      toast.error(err.message || "Could not complete your order.");
    },
  });

  const reviewMutation = useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      setComment("");
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ["eventReviews", eventId] });
      toast.success("Thank you for sharing your review!");
    },
    onError: (err) => {
      toast.error(err.message || "Unable to submit review.");
    },
  });

  const handleQuantityChange = (ticketTypeId, delta, maxAvailable) => {
    setTicketQuantities((prev) => {
      const current = prev[ticketTypeId] || 0;
      const next = Math.max(0, Math.min(maxAvailable, current + delta));
      return { ...prev, [ticketTypeId]: next };
    });
  };

  const { totalSelectedTickets, totalAmount } = useMemo(() => {
    let count = 0;
    let sum = 0;
    for (const type of ticketTypes) {
      const qty = ticketQuantities[type.ticketTypeId] || 0;
      if (qty > 0) {
        count += qty;
        sum += qty * Number(type.price || 0);
      }
    }
    return { totalSelectedTickets: count, totalAmount: sum };
  }, [ticketTypes, ticketQuantities]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return null;
    const total = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const handleCheckout = () => {
    if (!user) {
      navigate("/login", {
        state: { from: { pathname: `/events/${eventId}` } },
      });
      return;
    }

    if (user.role !== "CUSTOMER") {
      toast.error("Please sign in with a Customer account to book tickets.");
      return;
    }

    const validIds = new Set(ticketTypes.map((t) => t.ticketTypeId));
    const lineItems = Object.entries(ticketQuantities)
      .filter(([ticketTypeId, qty]) => validIds.has(ticketTypeId) && qty > 0)
      .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));

    if (lineItems.length === 0) {
      toast.info("Select at least one ticket to continue.");
      return;
    }

    orderMutation.mutate({ eventId, lineItems });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      toast.error("Please add a brief comment before posting your review.");
      return;
    }
    reviewMutation.mutate({
      eventId,
      reviewData: { rating, comment: trimmed },
    });
  };

  if (isLoadingEvent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isEventError || !event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div role="alert" className="surface-card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 font-display text-2xl font-bold">
            Event unavailable
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {eventError?.message || "We could not find this event."}
          </p>
          <Link to="/" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const gallery =
    images.length > 0
      ? images
      : [{ imageId: "fallback", imageUrl: FALLBACK_IMAGE, description: event.eventName }];
  const activeImage = gallery[selectedImageIdx] || gallery[0];
  const activeImageSrc = failedImages[activeImage.imageId]
    ? FALLBACK_IMAGE
    : activeImage.imageUrl;

  const isRegistrationClosed =
    event.status === "CANCELLED" ||
    event.status === "COMPLETED" ||
    (event.registrationEndDate &&
      new Date(event.registrationEndDate).getTime() < Date.now());

  const fullAddress = [
    event.addressLine1,
    event.addressLine2,
    [event.city, event.state, event.zipCode].filter(Boolean).join(", "),
    event.country,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All Events
      </Link>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Visuals, Story, Venue, Reviews */}
        <div className="space-y-8 lg:col-span-7 xl:col-span-8">
          {/* Hero Gallery */}
          <div className="surface-card overflow-hidden">
            <div className="relative aspect-[16/9] w-full bg-stone-200 dark:bg-stone-800">
              <img
                src={activeImageSrc}
                alt={activeImage.description || event.eventName}
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [activeImage.imageId]: true,
                  }))
                }
                className="h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4">
                <StatusBadge status={event.status} />
              </div>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto border-t border-stone-200/80 p-3 dark:border-stone-800">
                {gallery.map((img, idx) => (
                  <button
                    key={img.imageId}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    aria-pressed={selectedImageIdx === idx}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImageIdx === idx
                        ? "border-brand-600 opacity-100"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={
                        failedImages[img.imageId] ? FALLBACK_IMAGE : img.imageUrl
                      }
                      alt=""
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [img.imageId]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Event Title & Description */}
          <div className="surface-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-4xl">
                {event.eventName}
              </h1>
              {averageRating && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>{averageRating}</span>
                  <span className="text-xs font-normal opacity-80">
                    ({reviews.length})
                  </span>
                </div>
              )}
            </div>

            {/* Key Event Metadata */}
            <div className="mt-6 grid grid-cols-1 gap-4 border-y border-stone-200/80 py-5 dark:border-stone-800 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Event Date &amp; Time
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {formatEventDateTime(event.eventDate)}
                  </p>
                </div>
              </div>

              {event.registrationEndDate && (
                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Registration Closes
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {formatEventDateTime(event.registrationEndDate)}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 sm:col-span-2">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Venue &amp; Location
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {event.locationDetails || `${event.city}, ${event.state}`}
                  </p>
                  {fullAddress && (
                    <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
                      {fullAddress}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
                About this experience
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-stone-700 dark:text-stone-300 sm:text-base">
                {event.description}
              </p>
            </div>

            {(event.contactEmail || event.contactPhone) && (
              <div className="mt-8 rounded-xl bg-surface-mutedLight p-4 dark:bg-surface-mutedDark">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Organizer Contact
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-700 dark:text-stone-300">
                  {event.contactEmail && (
                    <a
                      href={`mailto:${event.contactEmail}`}
                      className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      {event.contactEmail}
                    </a>
                  )}
                  {event.contactPhone && (
                    <a
                      href={`tel:${event.contactPhone}`}
                      className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      {event.contactPhone}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <section className="surface-card p-6 sm:p-8" aria-labelledby="reviews-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <MessageSquare
                  className="h-5 w-5 text-brand-600 dark:text-brand-400"
                  aria-hidden="true"
                />
                <h2
                  id="reviews-heading"
                  className="font-display text-xl font-bold text-stone-900 dark:text-stone-100"
                >
                  Attendee Reviews ({reviews.length})
                </h2>
              </div>
              {averageRating && (
                <span className="text-sm font-semibold text-stone-600 dark:text-stone-400">
                  {averageRating} out of 5
                </span>
              )}
            </div>

            {/* Review Form for Authenticated Customers */}
            {user?.role === "CUSTOMER" && (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-6 rounded-xl border border-stone-200 bg-surface-mutedLight/60 p-4 dark:border-stone-800 dark:bg-surface-mutedDark/60"
              >
                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  Share your experience
                </p>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  Available to attendees with a completed order for this event.
                </p>

                <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      aria-checked={rating === star}
                      className="rounded-md p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating
                            ? "fill-amber-500 text-amber-500"
                            : "text-stone-300 dark:text-stone-600"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-medium text-stone-600 dark:text-stone-400">
                    {rating} / 5
                  </span>
                </div>

                <div className="mt-3">
                  <label htmlFor="review-comment" className="sr-only">
                    Review comment
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What stood out about this event?"
                    className="field-input"
                  />
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={reviewMutation.isPending}
                    className="btn-primary py-2 text-xs"
                  >
                    {reviewMutation.isPending ? "Posting..." : "Post Review"}
                  </button>
                </div>
              </form>
            )}

            {/* Review List */}
            {isLoadingReviews ? (
              <div className="mt-6 flex justify-center py-6">
                <LoaderCircle className="h-6 w-6 animate-spin text-brand-600" />
              </div>
            ) : reviews.length === 0 ? (
              <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">
                No reviews yet. Be the first verified attendee to share your
                thoughts.
              </p>
            ) : (
              <ul className="mt-6 divide-y divide-stone-200/80 dark:divide-stone-800">
                {reviews.map((review) => (
                  <li key={review.reviewId} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {review.customerUsername || "Verified Attendee"}
                      </span>
                      <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= review.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-stone-300 dark:text-stone-700"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="mt-1.5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                        {review.comment}
                      </p>
                    )}
                    {review.reviewDate && (
                      <p className="mt-1.5 text-xs text-stone-400">
                        {new Date(review.reviewDate).toLocaleDateString()}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Sticky Ticket Selection & Checkout */}
        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="surface-card sticky top-24 p-6">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-4 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <Ticket
                  className="h-5 w-5 text-brand-600 dark:text-brand-400"
                  aria-hidden="true"
                />
                <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                  Tickets
                </h2>
              </div>
              {isRegistrationClosed && (
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                  Sales Closed
                </span>
              )}
            </div>

            {isLoadingTickets ? (
              <div className="flex justify-center py-10">
                <LoaderCircle className="h-7 w-7 animate-spin text-brand-600" />
              </div>
            ) : ticketTypes.length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500 dark:text-stone-400">
                Tickets have not been released for this event yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {ticketTypes.map((type) => {
                  const available = Math.max(
                    0,
                    Number(type.totalQuantity || 0) -
                      Number(type.soldQuantity || 0)
                  );
                  const qty = ticketQuantities[type.ticketTypeId] || 0;
                  const soldOut = available === 0;

                  return (
                    <div
                      key={type.ticketTypeId}
                      className={`rounded-xl border p-4 transition-colors ${
                        qty > 0
                          ? "border-brand-600 bg-brand-50/40 dark:border-brand-500 dark:bg-brand-950/20"
                          : "border-stone-200 dark:border-stone-800"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                            {type.name}
                          </h3>
                          {type.description && (
                            <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                              {type.description}
                            </p>
                          )}
                          <p className="mt-2 font-mono text-base font-semibold text-stone-900 dark:text-stone-100">
                            {formatCurrency(type.price)}
                          </p>
                          <p
                            className={`mt-0.5 text-xs font-medium ${
                              soldOut
                                ? "text-rose-600 dark:text-rose-400"
                                : available <= 10
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-stone-500 dark:text-stone-400"
                            }`}
                          >
                            {soldOut
                              ? "Sold out"
                              : `${available} remaining`}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={qty <= 0 || isRegistrationClosed}
                            onClick={() =>
                              handleQuantityChange(
                                type.ticketTypeId,
                                -1,
                                available
                              )
                            }
                            aria-label={`Decrease quantity for ${type.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            className="w-6 text-center font-mono text-sm font-semibold"
                            aria-live="polite"
                          >
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={
                              soldOut ||
                              qty >= available ||
                              isRegistrationClosed
                            }
                            onClick={() =>
                              handleQuantityChange(
                                type.ticketTypeId,
                                1,
                                available
                              )
                            }
                            aria-label={`Increase quantity for ${type.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Order Summary & Checkout CTA (supports free $0 tickets!) */}
            {totalSelectedTickets > 0 && !isRegistrationClosed && (
              <div className="mt-5 border-t border-stone-200/80 pt-5 dark:border-stone-800">
                <div className="flex items-center justify-between text-sm text-stone-600 dark:text-stone-400">
                  <span>
                    Selected ({totalSelectedTickets}{" "}
                    {totalSelectedTickets === 1 ? "ticket" : "tickets"})
                  </span>
                  <span className="font-mono text-lg font-bold text-stone-900 dark:text-stone-50">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>

                {user && user.role !== "CUSTOMER" ? (
                  <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    You are signed in as {user.role}. Sign in with a Customer
                    account to reserve tickets.
                  </p>
                ) : (
                  <button
                    type="button"
                    id="checkout-tickets-btn"
                    onClick={handleCheckout}
                    disabled={orderMutation.isPending}
                    className="btn-primary mt-4 w-full py-3"
                  >
                    {orderMutation.isPending ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Reserving tickets...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                        {totalAmount === 0
                          ? "Confirm Free Registration"
                          : user
                            ? "Reserve & Continue"
                            : "Sign in to Reserve"}
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default EventDetailPage;
