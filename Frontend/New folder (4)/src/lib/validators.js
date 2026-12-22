import { z } from "zod";

/**
 * Formats a browser `datetime-local` value (YYYY-MM-DDTHH:mm) into a Spring LocalDateTime
 * string (YYYY-MM-DDTHH:mm:ss) WITHOUT trailing 'Z' timezone suffix.
 */
export const toLocalDateTimePayload = (dateTimeLocalValue) => {
  if (!dateTimeLocalValue || typeof dateTimeLocalValue !== "string") {
    return undefined;
  }
  const trimmed = dateTimeLocalValue.trim();
  if (!trimmed) return undefined;
  // Already has seconds (YYYY-MM-DDTHH:mm:ss)
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 19);
  }
  // Standard datetime-local (YYYY-MM-DDTHH:mm)
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)) {
    return `${trimmed}:00`;
  }
  return trimmed;
};

/**
 * Converts a backend LocalDateTime ISO string into `YYYY-MM-DDTHH:mm` for `<input type="datetime-local" />`.
 */
export const formatDateForInput = (isoString) => {
  if (!isoString || typeof isoString !== "string") return "";
  // Backend sends LocalDateTime like "2026-12-25T18:30:00" — slice directly to preserve wall-clock time
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(isoString)) {
    return isoString.slice(0, 16);
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const formatCurrency = (amount) => {
  const num = Number(amount ?? 0);
  if (num === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
};

export const formatEventDate = (isoString, options) => {
  if (!isoString) return "TBA";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "TBA";
  return date.toLocaleDateString(
    "en-US",
    options || {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
};

export const formatEventDateTime = (isoString) => {
  if (!isoString) return "TBA";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "TBA";
  return date.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const registrationSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters.")
    .max(50, "Username must be 50 characters or fewer.")
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username may only contain letters, numbers, underscores, dots, and hyphens."
    ),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(72, "Password must be 72 characters or fewer.")
    .regex(/[A-Za-z]/, "Password must include at least one letter.")
    .regex(/[0-9]/, "Password must include at least one number."),
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  lastName: z.string().trim().min(1, "Last name is required.").max(100),
  phoneNumber: z
    .string()
    .trim()
    .regex(
      /^\+?[0-9\s\-()]{10,20}$/,
      "Please enter a valid phone number (10-15 digits)."
    ),
  role: z.enum(["CUSTOMER", "HOST"]),
});

const futureDateString = (label) =>
  z
    .string()
    .min(1, `${label} is required.`)
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: `Please enter a valid ${label.toLowerCase()}.`,
    })
    .refine((val) => new Date(val).getTime() > Date.now(), {
      message: `${label} must be in the future.`,
    });

const optionalFutureDateString = (label) =>
  z
    .string()
    .optional()
    .refine((val) => !val || !Number.isNaN(Date.parse(val)), {
      message: `Please enter a valid ${label.toLowerCase()}.`,
    })
    .refine((val) => !val || new Date(val).getTime() > Date.now(), {
      message: `${label} must be in the future.`,
    });

export const createEventSchema = z
  .object({
    eventName: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters.")
      .max(100, "Event name must be 100 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters long.")
      .max(5000, "Description must be 5000 characters or fewer."),
    eventDate: futureDateString("Event date"),
    registrationEndDate: futureDateString("Registration end date"),
    addressLine1: z.string().trim().min(1, "Street address is required.").max(255),
    addressLine2: z.string().trim().max(255).optional().or(z.literal("")),
    city: z.string().trim().min(1, "City is required.").max(100),
    state: z.string().trim().min(1, "State / Province is required.").max(100),
    zipCode: z.string().trim().min(1, "ZIP / Postal code is required.").max(20),
    country: z.string().trim().min(1, "Country is required.").max(100),
    locationDetails: z
      .string()
      .trim()
      .min(1, "Venue / location details are required.")
      .max(255),
    contactEmail: z
      .string()
      .trim()
      .email("A valid contact email is required.")
      .max(255),
    contactPhone: z
      .string()
      .trim()
      .regex(
        /^\+?[0-9\s\-()]{10,20}$/,
        "A valid contact phone number is required."
      ),
  })
  .refine(
    (data) =>
      new Date(data.registrationEndDate).getTime() <
      new Date(data.eventDate).getTime(),
    {
      path: ["registrationEndDate"],
      message: "Registration deadline must be earlier than the event date.",
    }
  );

export const updateEventSchema = z
  .object({
    eventName: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters.")
      .max(100, "Event name must be 100 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters long.")
      .max(5000, "Description must be 5000 characters or fewer."),
    eventDate: optionalFutureDateString("Event date"),
    registrationEndDate: optionalFutureDateString("Registration end date"),
    addressLine1: z.string().trim().min(1, "Street address is required.").max(255),
    addressLine2: z.string().trim().max(255).optional().or(z.literal("")),
    city: z.string().trim().min(1, "City is required.").max(100),
    state: z.string().trim().min(1, "State / Province is required.").max(100),
    zipCode: z.string().trim().min(1, "ZIP / Postal code is required.").max(20),
    country: z.string().trim().min(1, "Country is required.").max(100),
    locationDetails: z
      .string()
      .trim()
      .min(1, "Venue / location details are required.")
      .max(255),
    contactEmail: z
      .string()
      .trim()
      .email("A valid contact email is required.")
      .max(255),
    contactPhone: z
      .string()
      .trim()
      .regex(
        /^\+?[0-9\s\-()]{10,20}$/,
        "A valid contact phone number is required."
      ),
  })
  .refine(
    (data) => {
      if (!data.eventDate || !data.registrationEndDate) return true;
      return (
        new Date(data.registrationEndDate).getTime() <
        new Date(data.eventDate).getTime()
      );
    },
    {
      path: ["registrationEndDate"],
      message: "Registration deadline must be earlier than the event date.",
    }
  );
