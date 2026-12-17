/**
 * Domain constants. Enum-like string values are stored as TEXT in the
 * database (SQLite has no enums) and validated with these sets + zod.
 */

export const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
/** Statuses that block calendar time. */
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ["PENDING", "CONFIRMED"];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_POLICIES = ["NONE", "DEPOSIT", "FULL"] as const;
export type PaymentPolicy = (typeof PAYMENT_POLICIES)[number];

export const PAYMENT_TYPES = ["DEPOSIT", "FULL"] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

export const PAYMENT_PROVIDERS = ["TEST", "STRIPE"] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_RECORD_STATUSES = ["PENDING", "PAID", "REFUNDED", "FAILED"] as const;
export type PaymentRecordStatus = (typeof PAYMENT_RECORD_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "BOOKING_CREATED",
  "BOOKING_CONFIRMED",
  "BOOKING_CANCELLED",
  "BOOKING_RESCHEDULED",
  "BOOKING_REMINDER",
  "PAYMENT_RECEIVED",
  "PAYMENT_REFUNDED",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const ROLES = ["CLIENT", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Completada",
  NO_SHOW: "No asistió",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Pendiente en centro",
  PENDING: "Pago pendiente",
  PAID: "Pagado",
  REFUNDED: "Reembolsado",
};

export const PAYMENT_POLICY_LABELS: Record<PaymentPolicy, string> = {
  NONE: "Pago en el centro",
  DEPOSIT: "Señal requerida",
  FULL: "Pago total online",
};

export const ROLE_LABELS: Record<Role, string> = {
  CLIENT: "Cliente",
  ADMIN: "Administración",
};

/** Legal status transitions (see booking.service.ts). */
export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"],
  CONFIRMED: ["CANCELLED", "COMPLETED", "NO_SHOW"],
  CANCELLED: [],
  COMPLETED: [],
  NO_SHOW: [],
};
