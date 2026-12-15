/**
 * Session helpers for server components and route handlers.
 * Edge middleware uses token.ts directly (no Prisma there).
 */
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import type { Role } from "@/lib/constants";
import { forbidden, unauthorized } from "@/server/http/errors";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSessionToken, verifySessionToken } from "./token";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone: string | null;
}

/** Reads the session cookie from a request (route handlers) or cookies() (pages). */
export async function getAuthUser(req?: NextRequest): Promise<AuthUser | null> {
  const token = req?.cookies.get(SESSION_COOKIE)?.value ?? (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const claims = await verifySessionToken(token);
  if (!claims) return null;
  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, email: true, name: true, role: true, phone: true, isActive: true },
  });
  if (!user || !user.isActive) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role as Role, phone: user.phone };
}

export async function requireUser(req?: NextRequest): Promise<AuthUser> {
  const user = await getAuthUser(req);
  if (!user) throw unauthorized();
  return user;
}

export async function requireAdmin(req?: NextRequest): Promise<AuthUser> {
  const user = await requireUser(req);
  if (user.role !== "ADMIN") throw forbidden("Esta sección es solo para administración.");
  return user;
}

/** Resources of other users must not be enumerable -> 403/404 instead of leaking. */
export function assertOwnership(ownerId: string, user: AuthUser): void {
  if (user.role !== "ADMIN" && ownerId !== user.id) {
    throw forbidden("No puedes acceder a este recurso.");
  }
}

export function assertRole(role: Role, expected: Role): void {
  if (role !== expected) throw forbidden();
}

export async function startSession(res: NextResponse, user: { id: string; role: Role; name: string }): Promise<void> {
  const token = await signSessionToken({ sub: user.id, role: user.role, name: user.name });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function endSession(res: NextResponse): Promise<void> {
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}
