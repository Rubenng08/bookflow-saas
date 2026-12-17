import { z } from "zod";
import { prisma } from "@/lib/db";
import { notFound } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { requireAdmin } from "@/server/auth/session";

const staffPatchSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  title: z.string().trim().max(80).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  isActive: z.boolean().optional(),
});

/** PATCH /api/admin/staff/:id — edit / (de)activate a professional. */
export const PATCH = withApi<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireAdmin(req);
  const { id } = await ctx.params;
  const input = await parseBody(req, staffPatchSchema);

  const existing = await prisma.staff.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Profesional no encontrado.");

  const staff = await prisma.staff.update({
    where: { id },
    data: {
      name: input.name ?? undefined,
      title: input.title === undefined ? undefined : input.title || null,
      color: input.color ?? undefined,
      isActive: input.isActive ?? undefined,
    },
  });
  return ok({ staff });
});
