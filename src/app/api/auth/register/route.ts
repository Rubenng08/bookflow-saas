import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/server/validation";
import { conflict } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { hashPassword } from "@/server/auth/password";
import { startSession } from "@/server/auth/session";
import { clientIp, enforceRateLimit } from "@/server/http/rate-limit";

/** POST /api/auth/register — client self-registration. */
export const POST = withApi(async (req) => {
  enforceRateLimit(`register:${clientIp(req)}`, 10, 10 * 60_000);
  const input = await parseBody(req, registerSchema);

  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) throw conflict("EMAIL_TAKEN", "Ya existe una cuenta con ese correo electrónico.");

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      phone: input.phone || null,
      passwordHash: await hashPassword(input.password),
      role: "CLIENT",
    },
    select: { id: true, email: true, name: true, phone: true, role: true },
  });

  const res = ok({ user }, { status: 201 });
  await startSession(res as NextResponse, { id: user.id, role: "CLIENT", name: user.name });
  return res;
});
