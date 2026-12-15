/**
 * Minimal .env loader (no dependency on dotenv).
 *
 * Why: when @prisma/client auto-loads .env on its own, relative SQLite paths
 * resolve against the generated client directory instead of the schema
 * directory. Setting DATABASE_URL into process.env *before* the client is
 * instantiated makes Prisma resolve `file:./dev.db` relative to
 * prisma/schema.prisma (-> prisma/dev.db), which is what we want.
 *
 * Used by scripts that run outside Next.js (seed, tools). Inside Next.js the
 * framework loads .env into process.env itself before any user code runs.
 */
import { existsSync, readFileSync } from "node:fs";

export function loadEnvFile(path = ".env"): void {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    // Strip matching surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}
