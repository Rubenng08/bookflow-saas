import { prisma } from "@/lib/db";
import { notFound } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireUser } from "@/server/auth/session";
import { mockCompleteSchema } from "@/server/validation";
import { mockComplete } from "@/server/services/payment.service";

/**
 * POST /api/payments/mock/complete — TEST mode only.
 *
 * The mock checkout page (/pay/[paymentId]) calls this endpoint, which builds
 * a signed webhook event internally and pushes it through the exact same
 * pipeline as a real provider webhook (signature + dedupe + idempotent state
 * changes + notifications).
 */
export const POST = withApi(async (req) => {
  const user = await requireUser(req);
  const input = await parseBody(req, mockCompleteSchema);

  // Ownership: only the booking owner (or an admin) can complete a payment.
  const payment = await prisma.payment.findUnique({
    where: { id: input.paymentId },
    include: { booking: { select: { clientId: true } } },
  });
  if (!payment) throw notFound("Pago no encontrado.");
  if (user.role !== "ADMIN" && payment.booking.clientId !== user.id) {
    throw notFound("Pago no encontrado.");
  }

  const { duplicate, result } = await mockComplete(input.paymentId, input.outcome);
  return ok({ received: true, duplicate, result });
});
