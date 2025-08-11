// --- File: src/lib/validators.js (NEW FILE) ---

import { z } from "zod";

// This schema defines all the validation rules for our registration form.
// Each rule has a corresponding error message that will be shown to the user.
export const registrationSchema = z.object({
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long." }),
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  // A simple regex to check for a common phone number format.
  // This can be adjusted for different international formats.
  phoneNumber: z.string().regex(/^\+?[0-9]{10,15}$/, {
    message: "Please enter a valid phone number.",
  }),
  role: z.enum(["CUSTOMER", "HOST"]), // Ensures the role is one of these two values
});

export const createEventSchema = z.object({
  eventName: z
    .string()
    .min(3, { message: "Event name must be at least 3 characters." }),
  description: z
    .string()
    .min(20, { message: "Description must be at least 20 characters long." }),
  eventDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Event date is required.",
  }),
  registrationEndDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Registration end date is required.",
  }),
  addressLine1: z.string().min(1, { message: "Street address is required." }),
  addressLine2: z.string().optional(), // addressLine2 is not required
  city: z.string().min(1, { message: "City is required." }),
  state: z.string().min(1, { message: "State is required." }),
  zipCode: z.string().min(1, { message: "ZIP code is required." }),
  country: z.string().min(1, { message: "Country is required." }),
  locationDetails: z
    .string()
    .min(1, { message: "Location details are required." }),
  contactEmail: z
    .string()
    .email({ message: "A valid contact email is required." }),
  contactPhone: z.string().regex(/^\+?[0-9]{10,15}$/, {
    message: "A valid phone number is required.",
  }),
});

export const updateEventSchema = createEventSchema.partial();
