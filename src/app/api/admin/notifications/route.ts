import { prisma } from "@/lib/db";
import { withApi, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";

/** GET /api/admin/notifications — delivery log (latest 60). */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { booking: { select: { reference: true } } },
  });
  return ok({ notifications });
});
