// --- src/lib/api.js ---
const API_BASE_URL = "http://localhost:9090/api";

const getAuthToken = () => localStorage.getItem("token");

// --- Public API Calls ---

export const fetchEvents = async () => {
  const response = await fetch(`${API_BASE_URL}/events`);
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  return response.json();
};

export const fetchEventById = async (eventId) => {
  if (!eventId) return Promise.resolve(null);
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`);
  if (!response.ok) {
    throw new Error(`Could not fetch event with ID ${eventId}`);
  }
  return response.json();
};

export const fetchTicketTypesForEvent = async (eventId) => {
  if (!eventId) return [];
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/tickets`);
  if (!response.ok) {
    throw new Error("Could not fetch ticket types");
  }
  return response.json();
};

// --- Authenticated API Calls ---

export const registerUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Registration failed");
  }
  return response.json();
};

export const loginUser = async (credentials) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Login failed");
  }
  return response.json();
};

export const createOrder = async (orderData) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error("You must be logged in to create an order.");
  }
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create order");
  }
  return response.json();
};

export const fetchMyOrders = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");
  const response = await fetch(`${API_BASE_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch orders");
  }
  return response.json();
};

export const fetchMyOrderDetails = async (orderId) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch order details");
  }
  return response.json();
};

/**
 * Fetches all events created by the currently logged-in host.
 * @returns {Promise<Array>} A promise that resolves to an array of the host's event objects.
 */
export const fetchMyHostEvents = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const response = await fetch(`${API_BASE_URL}/host/events`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Failed to fetch host events");
  return response.json();
};

/**
 * Creates a new event as the currently logged-in host.
 * @param {object} eventData - The data for the new event.
 * @returns {Promise<object>} A promise that resolves to the newly created event object.
 */
export const createHostEvent = async (eventData) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const response = await fetch(`${API_BASE_URL}/host/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create event");
  }
  return response.json();
};

/**
 * Fetches the details for a single event owned by the logged-in host.
 * @param {string} eventId - The UUID of the event to fetch.
 * @returns {Promise<Object>} A promise that resolves to the event object.
 */
export const fetchHostEventById = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const response = await fetch(`${API_BASE_URL}/host/events/${eventId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch event details");
  }
  return response.json();
};

/**
 * Updates an event owned by the currently logged-in host.
 * @param {string} eventId - The ID of the event to update.
 * @param {object} eventData - The data to update.
 * @returns {Promise<object>} A promise that resolves to the updated event object.
 */
export const updateHostEvent = async ({ eventId, eventData }) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const response = await fetch(`${API_BASE_URL}/host/events/${eventId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to update event");
  }
  return response.json();
};

/**
 * Fetches a list of all users from the admin endpoint.
 * @returns {Promise<Array>} A promise that resolves to an array of all user objects.
 */
export const fetchAllUsers = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
};

/**
 * Updates the role of a specific user.
 * @param {string} userId - The ID of the user to update.
 * @param {string} role - The new role to assign (e.g., 'HOST', 'CUSTOMER').
 * @returns {Promise<Object>} A promise that resolves to the updated user object.
 */
export const updateUserRole = async ({ userId, role }) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ role }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to update user role");
  }
  return response.json();
};

/**
 * Creates a new ticket type for an event.
 */
export const createTicketType = async ({ eventId, ticketData }) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");
  const response = await fetch(
    `${API_BASE_URL}/host/events/${eventId}/tickets`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(ticketData),
    }
  );
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create ticket type");
  }
  return response.json();
};

/**
 * Deletes a ticket type for an event.
 */
export const deleteTicketType = async ({ eventId, ticketTypeId }) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");
  const response = await fetch(
    `${API_BASE_URL}/host/events/${eventId}/tickets/${ticketTypeId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to delete ticket type");
  }
  return true;
};

/**
 * Fetches the list of attendees for an event owned by the host.
 */
export const fetchEventAttendees = async (eventId) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");
  const response = await fetch(
    `${API_BASE_URL}/host/events/${eventId}/attendees`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) throw new Error("Failed to fetch attendees");
  return response.json();
};

/**
 * Fetches all images for a specific event.
 * NOTE: This requires a new public endpoint on the backend.
 * @param {string} eventId - The UUID of the event.
 * @returns {Promise<Array>} A promise that resolves to an array of image objects.
 */
export const fetchEventImages = async (eventId) => {
  if (!eventId) return [];
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/images`);
  if (!response.ok) {
    throw new Error("Could not fetch event images");
  }
  return response.json();
};

/**
 * Uploads an image file for an event owned by the host.
 * @param {string} eventId - The ID of the event.
 * @param {File} file - The image file to upload.
 * @returns {Promise<Object>} A promise that resolves to the new event image object.
 */
export const uploadEventImage = async ({ eventId, file }) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/host/events/${eventId}/images`,
    {
      method: "POST",
      headers: {
        // Note: We don't set Content-Type for multipart/form-data.
        // The browser will set it automatically with the correct boundary.
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to upload image");
  }
  return response.json();
};

/**
 * Deletes an image for an event.
 */
export const deleteEventImage = async ({ eventId, imageId }) => {
  const token = getAuthToken();
  if (!token) throw new Error("User is not authenticated");
  const response = await fetch(
    `${API_BASE_URL}/host/events/${eventId}/images/${imageId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to delete image");
  }
  return true;
};

/**
 * Fetches all reviews for a specific event.
 * @param {string} eventId - The UUID of the event.
 * @returns {Promise<Array>} A promise that resolves to an array of review objects.
 */
export const fetchReviewsForEvent = async (eventId) => {
  if (!eventId) return [];
  const response = await fetch(`${API_BASE_URL}/events/${eventId}/reviews`);
  if (!response.ok) {
    throw new Error("Could not fetch reviews");
  }
  return response.json();
};

/**
 * Creates a new review for an event. Requires authentication.
 * @param {string} eventId - The ID of the event being reviewed.
 * @param {object} reviewData - The review payload ({ rating, comment }).
 * @returns {Promise<object>} A promise that resolves to the newly created review object.
 */
export const createReview = async ({ eventId, reviewData }) => {
  const token = getAuthToken();
  if (!token) {
    throw new Error("You must be logged in to post a review.");
  }

  const response = await fetch(`${API_BASE_URL}/events/${eventId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reviewData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to post review");
  }
  return response.json();
};
