import { prisma } from "@/lib/db";
import { withApi, ok } from "@/server/http/api";

/** GET /api/staff — public list of active professionals. */
export const GET = withApi(async () => {
  const staff = await prisma.staff.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, title: true, color: true },
  });
  return ok({ staff });
});
