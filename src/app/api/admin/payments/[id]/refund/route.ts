import { withApi, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { refundByAdmin } from "@/server/services/payment.service";

/** POST /api/admin/payments/:id/refund — refund a completed payment. */
export const POST = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const result = await refundByAdmin(id);
  return ok(result);
});
