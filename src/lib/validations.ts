import { z } from "zod";

// Zod schemas used by every form. The same rules create friendly inline
// messages under the fields before the request is sent to the backend.

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name is too long"),
    email: z
      .string()
      .min(1, "Email is required")
      .pipe(z.email("Enter a valid email address")),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: z.enum(["CUSTOMER", "TECHNICIAN"], {
      error: "Choose an account type",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const profileNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
});

export type ProfileNameValues = z.infer<typeof profileNameSchema>;

export const technicianProfileSchema = z.object({
  bio: z
    .string()
    .trim()
    .max(600, "Bio must be 600 characters or fewer")
    .optional()
    .or(z.literal("")),
  experienceYears: z
    .number({ error: "Enter your experience in years" })
    .min(0, "Experience can't be negative")
    .max(60, "Experience looks too high"),
  location: z
    .string()
    .trim()
    .max(100, "Location is too long")
    .optional()
    .or(z.literal("")),
});

export type TechnicianProfileValues = z.infer<typeof technicianProfileSchema>;

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Describe the service in at least 10 characters")
    .max(1000, "Description is too long"),
  price: z
    .number({ error: "Enter a price" })
    .min(1, "Price must be at least ৳1")
    .max(1000000, "Price looks too high"),
  categoryId: z.string().min(1, "Choose a category"),
  location: z
    .string()
    .trim()
    .max(100, "Location is too long")
    .optional()
    .or(z.literal("")),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;

export const bookingSchema = z.object({
  serviceId: z.string().min(1, "Choose a service"),
  scheduledAt: z.string().min(1, "Pick a date and time"),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const reviewSchema = z.object({
  rating: z
    .number({ error: "Pick a star rating" })
    .min(1, "Pick a star rating")
    .max(5, "Rating can't be more than 5"),
  comment: z
    .string()
    .trim()
    .max(500, "Comment must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name is too long"),
  description: z
    .string()
    .trim()
    .max(200, "Description must be 200 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
