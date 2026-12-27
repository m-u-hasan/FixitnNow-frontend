// Shared types that match the FixItNow backend responses.
// Keeping these in one place makes the API functions and UI components agree.

export type Role = "CUSTOMER" | "TECHNICIAN" | "ADMIN";
export type ActiveStatus = "ACTIVE" | "BLOCKED";
export type BookingStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "DECLINED"
  | "PAID"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED";

// Every backend response is wrapped in this envelope.
export type ApiResponse<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: PaginatedMeta;
};

export type PaginatedMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedResult<T> = {
  data: T[];
  meta: PaginatedMeta;
};

// ---------- Auth & users ----------

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  activeStatus: ActiveStatus;
  createdAt: string;
  updatedAt: string;
};

export type AuthUser = User & {
  technicianProfile: TechnicianProfile | null;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  // The backend does not allow registering as ADMIN.
  role: "CUSTOMER" | "TECHNICIAN";
};

// ---------- Categories ----------

export type Category = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateCategoryPayload = {
  name: string;
  description?: string;
};

// ---------- Services ----------

export type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  technicianId: string;
  categoryId: string;
};

export type ServiceWithCategory = Service & {
  category: Category;
};

// A single service returned by GET /api/services also embeds the
// technician profile and its user so cards can show who offers it.
export type ServiceListItem = ServiceWithCategory & {
  technician: TechnicianSummary;
};

export type ServiceFilters = {
  search?: string;
  categoryId?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "price";
  sortOrder?: "asc" | "desc";
};

export type CreateServicePayload = {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  location?: string;
};

export type UpdateServicePayload = {
  title?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  location?: string;
  isActive?: boolean;
};

// ---------- Technicians ----------

export type TechnicianProfile = {
  id: string;
  bio: string | null;
  experienceYears: number;
  skills: string[];
  location: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
};

export type TechnicianSummary = TechnicianProfile & {
  user: User;
};

export type Availability = {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
  technicianId: string;
};

export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  bookingId: string;
  customerId: string;
  technicianId: string;
};

export type ReviewWithCustomer = Review & {
  customer: User;
};

// Technicians in GET /api/technicians only include the rating number
// for each review, not the full review.
export type TechnicianListItem = TechnicianSummary & {
  services: ServiceWithCategory[];
  availabilities: Availability[];
  reviews: { rating: number }[];
  averageRating: number;
};

export type TechnicianDetail = TechnicianSummary & {
  services: ServiceWithCategory[];
  availabilities: Availability[];
  reviews: ReviewWithCustomer[];
  averageRating: number;
};

export type TechnicianFilters = {
  search?: string;
  location?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  page?: number;
  limit?: number;
};

export type UpdateTechnicianProfilePayload = {
  bio?: string;
  experienceYears?: number;
  skills?: string[];
  location?: string;
};

export type AvailabilitySlotInput = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

export type UpdateAvailabilityPayload = {
  slots: AvailabilitySlotInput[];
};

// ---------- Bookings ----------

export type Booking = {
  id: string;
  scheduledAt: string;
  status: BookingStatus;
  price: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  customerId: string;
  technicianId: string;
  serviceId: string;
  service: Service;
  customer: User;
  technician: TechnicianSummary;
};

export type CreateBookingPayload = {
  serviceId: string;
  scheduledAt: string;
  notes?: string;
};

export type TechnicianBookingStatus =
  | "ACCEPTED"
  | "DECLINED"
  | "IN_PROGRESS"
  | "COMPLETED";

// ---------- Payments ----------

export type Payment = {
  id: string;
  bookingId: string;
  customerId: string;
  amount: number;
  currency: string;
  provider: string;
  status: PaymentStatus;
  transactionId: string | null;
  stripeSessionId: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

// GET /api/payments embeds the booking (with its service) on each payment.
export type PaymentWithBooking = Payment & {
  booking: Omit<Booking, "customer" | "technician">;
};

export type CreatePaymentResponse = {
  sessionId: string;
  url: string;
};

// ---------- Reviews ----------

export type CreateReviewPayload = {
  bookingId: string;
  rating: number;
  comment?: string;
};

// ---------- Local helper data ----------

// Saved in localStorage while the customer is on the Stripe checkout page.
export type PendingPayment = {
  bookingId: string;
  amount: number;
  serviceTitle: string;
};
