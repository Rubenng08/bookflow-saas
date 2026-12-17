import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { signSessionToken, verifySessionToken } from "@/server/auth/token";

describe("authentication primitives", () => {
  it("hashes passwords with bcrypt and never stores plaintext", async () => {
    const hash = await hashPassword("SuperSecret#9");
    expect(hash).not.toBe("SuperSecret#9");
    expect(hash.startsWith("$2")).toBe(true);
    expect(await verifyPassword("SuperSecret#9", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("signs and verifies session tokens (JWT HS256)", async () => {
    const token = await signSessionToken({ sub: "user_1", role: "ADMIN", name: "Admin" });
    const claims = await verifySessionToken(token);
    expect(claims).toEqual({ sub: "user_1", role: "ADMIN", name: "Admin" });
  });

  it("rejects tampered tokens", async () => {
    const token = await signSessionToken({ sub: "user_1", role: "CLIENT", name: "C" });
    const tampered = token.slice(0, -4) + (token.endsWith("aaaa") ? "bbbb" : "aaaa");
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("rejects tokens signed with a different secret", async () => {
    // env.authSecret is snapshotted at startup (by design), so we forge a
    // token with an explicit foreign secret instead of mutating process.env.
    const { SignJWT } = await import("jose");
    const foreign = await new SignJWT({ role: "CLIENT", name: "c" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("u")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("another-secret-entirely"));
    expect(await verifySessionToken(foreign)).toBeNull();
  });
});
