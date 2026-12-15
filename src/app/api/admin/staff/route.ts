import { prisma } from "@/lib/db";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";
import { staffInputSchema } from "@/server/validation";

const staffSelect = { id: true, name: true, title: true, color: true, isActive: true, createdAt: true } as const;

/** GET /api/admin/staff — all professionals (including inactive). */
export const GET = withApi(async (req) => {
  await requireAdmin(req);
  const staff = await prisma.staff.findMany({ orderBy: { createdAt: "asc" }, select: staffSelect });
  return ok({ staff });
});

/** POST /api/admin/staff — add a professional. */
export const POST = withApi(async (req) => {
  await requireAdmin(req);
  const input = await parseBody(req, staffInputSchema);
  const staff = await prisma.staff.create({
    data: {
      name: input.name,
      title: input.title || null,
      color: input.color ?? "#0d9488",
      isActive: input.isActive ?? true,
    },
    select: staffSelect,
  });
  return ok({ staff }, { status: 201 });
});
