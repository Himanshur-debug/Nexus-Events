// Centralized API client for NexusEvents

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9090/api";

const getAuthToken = () => localStorage.getItem("token");

/**
 * Safely parses an error response body from Spring Boot (ApiRespDto, validation field map, or plain text).
 */
async function extractErrorMessage(response, fallbackMessage) {
  const contentType = response.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      const data = await response.json();
      if (data && typeof data === "object") {
        if (typeof data.message === "string" && data.message.trim()) {
          return data.message;
        }
        if (typeof data.error === "string" && data.error.trim()) {
          return data.error;
        }
        const fieldMessages = Object.entries(data)
          .filter(([, val]) => typeof val === "string" && val.trim())
          .map(([, val]) => val);
        if (fieldMessages.length > 0) {
          return fieldMessages.join(" ");
        }
      }
    } else {
      const text = await response.text();
      if (text && text.trim() && text.length < 300) {
        return text.trim();
      }
    }
  } catch {
    // Ignore parse failures and fall back to default error message
  }
  return fallbackMessage;
}

/**
 * Performs an HTTP request against the backend API with consistent auth and error handling.
 */
async function apiRequest(
  path,
  {
    method = "GET",
    body,
    requiresAuth = false,
    isFormData = false,
    fallbackError = "Request failed. Please try again.",
  } = {}
) {
  const headers = {};
  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = getAuthToken();
    if (!token) {
      throw new Error("You must be signed in to perform this action.");
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
  });

  if (!response.ok) {
    if (response.status === 401 && requiresAuth) {
      window.dispatchEvent(new CustomEvent("nexevent:unauthorized"));
    }
    const message = await extractErrorMessage(response, fallbackError);
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

// --- Public API Calls ---

export const fetchEvents = () =>
  apiRequest("/events", { fallbackError: "Unable to load events right now." });

export const fetchEventById = (eventId) => {
  if (!eventId) return Promise.resolve(null);
  return apiRequest(`/events/${eventId}`, {
    fallbackError: "Could not load event details.",
  });
};

export const fetchTicketTypesForEvent = (eventId) => {
  if (!eventId) return Promise.resolve([]);
  return apiRequest(`/events/${eventId}/tickets`, {
    fallbackError: "Could not load ticket types.",
  });
};

export const fetchEventImages = (eventId) => {
  if (!eventId) return Promise.resolve([]);
  return apiRequest(`/events/${eventId}/images`, {
    fallbackError: "Could not load event images.",
  });
};

export const fetchReviewsForEvent = (eventId) => {
  if (!eventId) return Promise.resolve([]);
  return apiRequest(`/events/${eventId}/reviews`, {
    fallbackError: "Could not load event reviews.",
  });
};

// --- Authentication API Calls ---

export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: userData,
    fallbackError: "Registration failed. Please check your details.",
  });

export const loginUser = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: credentials,
    fallbackError: "Invalid email or password.",
  });

// --- Customer API Calls ---

export const createOrder = (orderData) =>
  apiRequest("/orders", {
    method: "POST",
    body: orderData,
    requiresAuth: true,
    fallbackError: "Failed to create order.",
  });

export const fetchMyOrders = () =>
  apiRequest("/orders", {
    requiresAuth: true,
    fallbackError: "Failed to load your orders.",
  });

export const fetchMyOrderDetails = (orderId) =>
  apiRequest(`/orders/${orderId}`, {
    requiresAuth: true,
    fallbackError: "Failed to load order details.",
  });

export const createPaymentIntent = (orderId) =>
  apiRequest(`/orders/${orderId}/create-payment-intent`, {
    method: "POST",
    requiresAuth: true,
    fallbackError: "Unable to initialize payment.",
  });

export const createReview = ({ eventId, reviewData }) =>
  apiRequest(`/events/${eventId}/reviews`, {
    method: "POST",
    body: reviewData,
    requiresAuth: true,
    fallbackError: "Failed to submit review.",
  });

// --- Host API Calls ---

export const fetchMyHostEvents = () =>
  apiRequest("/host/events", {
    requiresAuth: true,
    fallbackError: "Failed to load your hosted events.",
  });

export const createHostEvent = (eventData) =>
  apiRequest("/host/events", {
    method: "POST",
    body: eventData,
    requiresAuth: true,
    fallbackError: "Failed to create event.",
  });

export const fetchHostEventById = (eventId) =>
  apiRequest(`/host/events/${eventId}`, {
    requiresAuth: true,
    fallbackError: "Failed to load event details.",
  });

export const updateHostEvent = ({ eventId, eventData }) =>
  apiRequest(`/host/events/${eventId}`, {
    method: "PUT",
    body: eventData,
    requiresAuth: true,
    fallbackError: "Failed to update event.",
  });

export const cancelHostEvent = (eventId) =>
  apiRequest(`/host/events/${eventId}`, {
    method: "DELETE",
    requiresAuth: true,
    fallbackError: "Failed to cancel event.",
  });

export const fetchHostTicketTypes = (eventId) =>
  apiRequest(`/host/events/${eventId}/tickets`, {
    requiresAuth: true,
    fallbackError: "Failed to load ticket types.",
  });

export const createTicketType = ({ eventId, ticketData }) =>
  apiRequest(`/host/events/${eventId}/tickets`, {
    method: "POST",
    body: ticketData,
    requiresAuth: true,
    fallbackError: "Failed to create ticket type.",
  });

export const updateTicketType = ({ eventId, ticketTypeId, ticketData }) =>
  apiRequest(`/host/events/${eventId}/tickets/${ticketTypeId}`, {
    method: "PUT",
    body: ticketData,
    requiresAuth: true,
    fallbackError: "Failed to update ticket type.",
  });

export const deleteTicketType = ({ eventId, ticketTypeId }) =>
  apiRequest(`/host/events/${eventId}/tickets/${ticketTypeId}`, {
    method: "DELETE",
    requiresAuth: true,
    fallbackError: "Failed to delete ticket type.",
  });

export const fetchEventAttendees = (eventId) =>
  apiRequest(`/host/events/${eventId}/attendees`, {
    requiresAuth: true,
    fallbackError: "Failed to load attendees.",
  });

export const uploadEventImage = ({ eventId, file }) => {
  const formData = new FormData();
  formData.append("file", file);
  return apiRequest(`/host/events/${eventId}/images`, {
    method: "POST",
    body: formData,
    requiresAuth: true,
    isFormData: true,
    fallbackError: "Failed to upload image.",
  });
};

export const deleteEventImage = ({ eventId, imageId }) =>
  apiRequest(`/host/events/${eventId}/images/${imageId}`, {
    method: "DELETE",
    requiresAuth: true,
    fallbackError: "Failed to delete image.",
  });

// --- Admin API Calls ---

export const fetchAllUsers = () =>
  apiRequest("/admin/users", {
    requiresAuth: true,
    fallbackError: "Failed to load users.",
  });

export const updateUserRole = ({ userId, role }) =>
  apiRequest(`/admin/users/${userId}/role`, {
    method: "PUT",
    body: { role },
    requiresAuth: true,
    fallbackError: "Failed to update user role.",
  });

export const fetchAdminEvents = () =>
  apiRequest("/admin/events", {
    requiresAuth: true,
    fallbackError: "Failed to load platform events.",
  });

export const updateAdminEventStatus = ({ eventId, status }) =>
  apiRequest(`/admin/events/${eventId}/status`, {
    method: "PUT",
    body: { status },
    requiresAuth: true,
    fallbackError: "Failed to update event status.",
  });

export const fetchAdminCategories = () =>
  apiRequest("/admin/categories", {
    requiresAuth: true,
    fallbackError: "Failed to load categories.",
  });

export const createAdminCategory = (categoryData) =>
  apiRequest("/admin/categories", {
    method: "POST",
    body: categoryData,
    requiresAuth: true,
    fallbackError: "Failed to create category.",
  });

export const deleteAdminCategory = (categoryId) =>
  apiRequest(`/admin/categories/${categoryId}`, {
    method: "DELETE",
    requiresAuth: true,
    fallbackError: "Failed to delete category.",
  });

export const fetchAdminOrders = () =>
  apiRequest("/admin/orders", {
    requiresAuth: true,
    fallbackError: "Failed to load orders.",
  });

export const markOrderAsPaid = (orderId) =>
  apiRequest(`/admin/orders/${orderId}/mark-as-paid`, {
    method: "POST",
    requiresAuth: true,
    fallbackError: "Failed to mark order as paid.",
  });
