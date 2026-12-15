/** Shared zod schemas for API validation. */
import { z } from "zod";
import { BOOKING_STATUSES, PAYMENT_POLICIES, ROLES } from "@/lib/constants";

const time24 = /^([01]\d|2[0-3]):[0-5]\d$/;
const dateISO = /^\d{4}-\d{2}-\d{2}$/;
const isoDateTime = z.string().datetime({ offset: true }).or(z.string().datetime());

export const emailSchema = z.string().trim().toLowerCase().email("Correo electrónico no válido.");
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s().-]{6,20}$/, "Teléfono no válido.");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Indica tu nombre.").max(80),
  email: emailSchema,
  phone: phoneSchema.optional().or(z.literal("")),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(100),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Indica la contraseña."),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: emailSchema.optional(),
  phone: phoneSchema.nullable().or(z.literal("")),
});

/* ---------- bookings ---------- */

export const createBookingSchema = z.object({
  serviceId: z.string().min(1),
  startsAt: isoDateTime,
  staffId: z.string().min(1).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export const rescheduleBookingSchema = z.object({
  startsAt: isoDateTime,
  staffId: z.string().min(1).optional(),
});

export const availabilityQuerySchema = z.object({
  serviceId: z.string().min(1),
  date: z.string().regex(dateISO, "Formato de fecha inválido (YYYY-MM-DD)."),
  staffId: z.string().min(1).optional(),
});

/* ---------- payments ---------- */

export const mockCompleteSchema = z.object({
  paymentId: z.string().min(1),
  outcome: z.enum(["success", "fail"]),
});

/* ---------- admin ---------- */

export const serviceInputSchema = z
  .object({
    name: z.string().trim().min(2, "Nombre del servicio requerido.").max(100),
    description: z.string().trim().max(500).optional().or(z.literal("")),
    durationMinutes: z.number().int().min(5).max(480),
    bufferMinutes: z.number().int().min(0).max(120),
    priceCents: z.number().int().min(0),
    paymentPolicy: z.enum(PAYMENT_POLICIES),
    depositCents: z.number().int().min(0).nullable().optional(),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((s) => s.paymentPolicy !== "DEPOSIT" || (s.depositCents ?? 0) > 0, {
    message: "Indica el importe de la señal.",
    path: ["depositCents"],
  })
  .refine((s) => s.paymentPolicy !== "DEPOSIT" || (s.depositCents ?? 0) <= s.priceCents, {
    message: "La señal no puede superar el precio del servicio.",
    path: ["depositCents"],
  });

export const staffInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  title: z.string().trim().max(80).optional().or(z.literal("")),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  isActive: z.boolean().optional(),
});

export const schedulePutSchema = z.object({
  staffId: z.string().min(1),
  slots: z
    .array(
      z
        .object({
          dayOfWeek: z.number().int().min(0).max(6),
          startTime: z.string().regex(time24),
          endTime: z.string().regex(time24),
        })
        .refine((s) => s.startTime < s.endTime, { message: "La hora de inicio debe ser anterior a la de fin." }),
    )
    .max(40),
});

export const timeOffSchema = z
  .object({
    staffId: z.string().min(1).nullable().optional(),
    date: z.string().regex(dateISO),
    startTime: z.string().regex(time24),
    endTime: z.string().regex(time24),
    reason: z.string().trim().min(2).max(120),
  })
  .refine((t) => t.startTime < t.endTime, { message: "La hora de inicio debe ser anterior a la de fin." });

export const settingsPatchSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  slotStepMinutes: z.number().int().min(5).max(60).optional(),
  minBookingNoticeMinutes: z.number().int().min(0).max(1440).optional(),
  cancellationNoticeMinutes: z.number().int().min(0).max(20160).optional(),
  reminderHoursBefore: z.number().int().min(1).max(168).optional(),
  autoConfirmBookings: z.boolean().optional(),
});

export const adminBookingPatchSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  internalNotes: z.string().max(1000).nullable().optional(),
});

export const clientPatchSchema = z.object({
  internalNotes: z.string().max(2000).nullable().optional(),
});

export const roleSchema = z.enum(ROLES);
