import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchHostTicketTypes,
  createTicketType,
  updateTicketType,
  deleteTicketType,
} from "../lib/api";
import { useToast } from "../components/ui/ToastProvider";
import ConfirmModal from "../components/ui/ConfirmModal";
import { formatCurrency } from "../lib/validators";
import {
  LoaderCircle,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowLeft,
  AlertCircle,
  Ticket,
} from "lucide-react";

const HostTicketManagerPage = () => {
  const { eventId } = useParams();
  const queryClient = useQueryClient();
  const toast = useToast();

  // Create form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [totalQuantity, setTotalQuantity] = useState("");
  const [description, setDescription] = useState("");

  // Edit inline state
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    name: "",
    price: "",
    totalQuantity: "",
    description: "",
  });

  // Confirm delete modal state
  const [ticketToDelete, setTicketToDelete] = useState(null);

  const {
    data: ticketTypes = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hostTicketTypes", eventId],
    queryFn: () => fetchHostTicketTypes(eventId),
    enabled: Boolean(eventId),
  });

  const invalidateTickets = () => {
    queryClient.invalidateQueries({ queryKey: ["hostTicketTypes", eventId] });
    queryClient.invalidateQueries({ queryKey: ["ticketTypes", eventId] });
  };

  const createMutation = useMutation({
    mutationFn: createTicketType,
    onSuccess: () => {
      invalidateTickets();
      setName("");
      setPrice("");
      setTotalQuantity("");
      setDescription("");
      toast.success("Ticket tier created.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to create ticket tier.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateTicketType,
    onSuccess: () => {
      invalidateTickets();
      setEditingId(null);
      toast.success("Ticket tier updated.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update ticket tier.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTicketType,
    onSuccess: () => {
      setTicketToDelete(null);
      invalidateTickets();
      toast.success("Ticket tier removed.");
    },
    onError: (err) => {
      setTicketToDelete(null);
      toast.error(err.message || "Failed to delete ticket tier.");
    },
  });

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericQty = Number.parseInt(totalQuantity, 10);

    if (!name.trim()) {
      toast.error("Please enter a ticket name.");
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error("Price must be 0 or greater.");
      return;
    }
    if (Number.isNaN(numericQty) || numericQty < 1) {
      toast.error("Total quantity must be at least 1.");
      return;
    }

    createMutation.mutate({
      eventId,
      ticketData: {
        name: name.trim(),
        price: numericPrice,
        totalQuantity: numericQty,
        description: description.trim(),
      },
    });
  };

  const startEditing = (ticket) => {
    setEditingId(ticket.ticketTypeId);
    setEditDraft({
      name: ticket.name || "",
      price: String(ticket.price ?? 0),
      totalQuantity: String(ticket.totalQuantity ?? 1),
      description: ticket.description || "",
    });
  };

  const handleSaveEdit = (ticketTypeId) => {
    const numericPrice = Number(editDraft.price);
    const numericQty = Number.parseInt(editDraft.totalQuantity, 10);

    if (!editDraft.name.trim()) {
      toast.error("Ticket name cannot be blank.");
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error("Price cannot be negative.");
      return;
    }
    if (Number.isNaN(numericQty) || numericQty < 1) {
      toast.error("Quantity must be at least 1.");
      return;
    }

    updateMutation.mutate({
      eventId,
      ticketTypeId,
      ticketData: {
        name: editDraft.name.trim(),
        price: numericPrice,
        totalQuantity: numericQty,
        description: editDraft.description.trim(),
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/host/events/${eventId}/manage`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Manage Event
      </Link>

      <div className="border-b border-stone-200/80 pb-5 dark:border-stone-800">
        <h1 className="font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50 sm:text-3xl">
          Ticket Tiers &amp; Pricing
        </h1>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          Add free ($0) or paid ticket tiers, update allocations, and monitor
          real-time sales.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Existing Tiers */}
        <section className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
            Active Ticket Tiers ({ticketTypes.length})
          </h2>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <LoaderCircle className="h-8 w-8 animate-spin text-brand-600" />
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="surface-card flex items-center gap-2.5 border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error?.message || "Failed to load ticket types."}</span>
            </div>
          ) : ticketTypes.length === 0 ? (
            <div className="surface-card flex flex-col items-center p-10 text-center">
              <Ticket className="h-8 w-8 text-stone-400" />
              <p className="mt-3 text-sm font-medium text-stone-700 dark:text-stone-300">
                No ticket tiers yet
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Create your first ticket tier using the form on the right.
              </p>
            </div>
          ) : (
            ticketTypes.map((ticket) => {
              const isEditing = editingId === ticket.ticketTypeId;
              const sold = Number(ticket.soldQuantity || 0);
              const total = Number(ticket.totalQuantity || 1);
              const pct = Math.min(100, Math.round((sold / total) * 100));

              return (
                <div key={ticket.ticketTypeId} className="surface-card p-5">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-1">
                          <label
                            htmlFor={`edit-name-${ticket.ticketTypeId}`}
                            className="field-label text-xs"
                          >
                            Name
                          </label>
                          <input
                            id={`edit-name-${ticket.ticketTypeId}`}
                            type="text"
                            value={editDraft.name}
                            onChange={(e) =>
                              setEditDraft((d) => ({
                                ...d,
                                name: e.target.value,
                              }))
                            }
                            className="field-input py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`edit-price-${ticket.ticketTypeId}`}
                            className="field-label text-xs"
                          >
                            Price (USD)
                          </label>
                          <input
                            id={`edit-price-${ticket.ticketTypeId}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={editDraft.price}
                            onChange={(e) =>
                              setEditDraft((d) => ({
                                ...d,
                                price: e.target.value,
                              }))
                            }
                            className="field-input py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`edit-qty-${ticket.ticketTypeId}`}
                            className="field-label text-xs"
                          >
                            Quantity (min {Math.max(1, sold)})
                          </label>
                          <input
                            id={`edit-qty-${ticket.ticketTypeId}`}
                            type="number"
                            min={Math.max(1, sold)}
                            step="1"
                            value={editDraft.totalQuantity}
                            onChange={(e) =>
                              setEditDraft((d) => ({
                                ...d,
                                totalQuantity: e.target.value,
                              }))
                            }
                            className="field-input py-2 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor={`edit-desc-${ticket.ticketTypeId}`}
                          className="field-label text-xs"
                        >
                          Description
                        </label>
                        <input
                          id={`edit-desc-${ticket.ticketTypeId}`}
                          type="text"
                          value={editDraft.description}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              description: e.target.value,
                            }))
                          }
                          className="field-input py-2 text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="btn-secondary py-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={updateMutation.isPending}
                          onClick={() => handleSaveEdit(ticket.ticketTypeId)}
                          className="btn-primary py-1.5 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {updateMutation.isPending ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                              {ticket.name}
                            </h3>
                            <span className="font-mono text-sm font-semibold text-brand-600 dark:text-brand-400">
                              {formatCurrency(ticket.price)}
                            </span>
                          </div>
                          {ticket.description && (
                            <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                              {ticket.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditing(ticket)}
                            aria-label={`Edit ${ticket.name}`}
                            className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setTicketToDelete(ticket)}
                            disabled={sold > 0}
                            title={
                              sold > 0
                                ? "Cannot delete tier with sold tickets"
                                : `Delete ${ticket.name}`
                            }
                            aria-label={`Delete ${ticket.name}`}
                            className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Inventory bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400">
                          <span>
                            {sold} / {total} sold
                          </span>
                          <span>{Math.max(0, total - sold)} available</span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                          <div
                            className="h-full rounded-full bg-brand-600 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>

        {/* Create Ticket Form */}
        <section className="lg:col-span-5">
          <form
            onSubmit={handleCreateSubmit}
            className="surface-card sticky top-24 space-y-4 p-6"
          >
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              Add New Ticket Tier
            </h2>

            <div>
              <label htmlFor="ticket-name" className="field-label">
                Tier name
              </label>
              <input
                id="ticket-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., General Admission, VIP, Early Bird"
                className="field-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ticket-price" className="field-label">
                  Price (USD)
                </label>
                <input
                  id="ticket-price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="ticket-quantity" className="field-label">
                  Total quantity
                </label>
                <input
                  id="ticket-quantity"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={totalQuantity}
                  onChange={(e) => setTotalQuantity(e.target.value)}
                  placeholder="100"
                  className="field-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ticket-description" className="field-label">
                Description (optional)
              </label>
              <textarea
                id="ticket-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What perks or seating access does this tier include?"
                className="field-input"
              />
            </div>

            <button
              type="submit"
              id="add-ticket-tier-btn"
              disabled={createMutation.isPending}
              className="btn-primary w-full py-2.5"
            >
              {createMutation.isPending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Ticket Tier
                </>
              )}
            </button>
          </form>
        </section>
      </div>

      <ConfirmModal
        isOpen={Boolean(ticketToDelete)}
        title="Delete ticket tier?"
        message={`Remove "${ticketToDelete?.name}" from this event? This action cannot be undone.`}
        confirmLabel="Delete Tier"
        isPending={deleteMutation.isPending}
        onCancel={() => setTicketToDelete(null)}
        onConfirm={() =>
          ticketToDelete &&
          deleteMutation.mutate({
            eventId,
            ticketTypeId: ticketToDelete.ticketTypeId,
          })
        }
      />
    </div>
  );
};

export default HostTicketManagerPage;
