import { prisma } from "@/lib/db";
import { conflict } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { getAuthUser, requireUser } from "@/server/auth/session";
import { profileSchema } from "@/server/validation";

/** GET /api/auth/me — current session user. */
export const GET = withApi(async (req) => {
  const user = await getAuthUser(req);
  return ok({ user });
});

/** PATCH /api/auth/me — update own profile (name, email, phone). */
export const PATCH = withApi(async (req) => {
  const user = await requireUser(req);
  const input = await parseBody(req, profileSchema);

  if (input.email && input.email !== user.email) {
    const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
    if (existing) throw conflict("EMAIL_TAKEN", "Ya existe una cuenta con ese correo electrónico.");
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: input.name ?? undefined,
      email: input.email ?? undefined,
      phone: input.phone === undefined ? undefined : input.phone || null,
    },
    select: { id: true, email: true, name: true, phone: true, role: true },
  });
  return ok({ user: updated });
});
