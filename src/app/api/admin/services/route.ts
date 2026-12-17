import { prisma } from "@/lib/db";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { serviceInputSchema } from "@/server/validation";

const serviceSelect = {
  id: true,
  name: true,
  description: true,
  durationMinutes: true,
  bufferMinutes: true,
  priceCents: true,
  paymentPolicy: true,
  depositCents: true,
  color: true,
  isActive: true,
} as const;

/** GET /api/admin/services — full catalogue, including deactivated ones. */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const services = await prisma.service.findMany({ orderBy: { name: "asc" }, select: serviceSelect });
  return ok({ services });
});

/** POST /api/admin/services — create a service. */
export const POST = withApi(async (req) => {
  await requireAdmin(req);
  const input = await parseBody(req, serviceInputSchema);
  const service = await prisma.service.create({
    data: {
      name: input.name,
      description: input.description || null,
      durationMinutes: input.durationMinutes,
      bufferMinutes: input.bufferMinutes,
      priceCents: input.priceCents,
      paymentPolicy: input.paymentPolicy,
      depositCents: input.paymentPolicy === "DEPOSIT" ? input.depositCents : null,
      color: input.color ?? "#0d9488",
      isActive: input.isActive ?? true,
    },
    select: serviceSelect,
  });
  return ok({ service }, { status: 201 });
});
