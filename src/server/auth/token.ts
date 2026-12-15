/**
 * JWT session tokens (HS256 via jose).
 *
 * Kept free of Prisma / next imports so it can also run in edge middleware.
 */
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";
import type { Role } from "@/lib/constants";

export const SESSION_COOKIE = "bf_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionClaims {
  sub: string;
  role: Role;
  name: string;
}

const secret = () => new TextEncoder().encode(env.authSecret);

export async function signSessionToken(claims: SessionClaims): Promise<string> {
  return new SignJWT({ role: claims.role, name: claims.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret());
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || (payload.role !== "CLIENT" && payload.role !== "ADMIN")) return null;
    return { sub: payload.sub, role: payload.role, name: typeof payload.name === "string" ? payload.name : "" };
  } catch {
    return null;
  }
}
