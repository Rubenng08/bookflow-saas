import { withApi, ok } from "@/server/http/api";
import { requireUser } from "@/server/auth/session";
import { initiateCheckout } from "@/server/services/payment.service";

/** POST /api/bookings/:id/pay — starts the checkout for the deposit / full payment. */
export const POST = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  const result = await initiateCheckout(user, id);
  return ok(result);
});
