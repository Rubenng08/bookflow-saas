import { prisma } from "@/lib/db";
import { withApi, ok } from "@/server/http/api";
import { getAuthUser } from "@/server/auth/session";

/** GET /api/services — public catalogue (active only; admins see all with ?all=1). */
export const GET = withApi(async (req) => {
  const url = new URL(req.url);
  const wantsAll = url.searchParams.get("all") === "1";
  const user = await getAuthUser(req);
  const isAdmin = user?.role === "ADMIN";

  const services = await prisma.service.findMany({
    where: wantsAll && isAdmin ? {} : { isActive: true },
    orderBy: { name: "asc" },
    select: {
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
    },
  });
  return ok({ services });
});
