// Prepares the local database before `next dev`:
//  1. prisma db push (idempotent, syncs schema — the CLI loads .env itself)
//  2. prisma/seed.ts (self-loads .env, exits immediately if already seeded)
import { execSync } from "node:child_process";

try {
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
} finally {
  // nothing to clean up
}
