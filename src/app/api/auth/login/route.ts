import { NextResponse } from "next/server";
import type { Role } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/server/validation";
import { unauthorized } from "@/server/http/errors";
import { withApi, parseBody, ok } from "@/server/http/api";
import { verifyPassword } from "@/server/auth/password";
import { startSession } from "@/server/auth/session";
import { clientIp, enforceRateLimit } from "@/server/http/rate-limit";

/** POST /api/auth/login — session cookie (JWT, httpOnly). */
export const POST = withApi(async (req) => {
  enforceRateLimit(`login:${clientIp(req)}`, 10, 5 * 60_000);
  const input = await parseBody(req, loginSchema);

  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.isActive || !(await verifyPassword(input.password, user.passwordHash))) {
    throw unauthorized("Correo o contraseña incorrectos.");
  }

  const res = ok({ user: { id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role } });
  await startSession(res as NextResponse, { id: user.id, role: user.role as Role, name: user.name });
  return res;
});
