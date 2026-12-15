// Prepares the local database before `next dev`:
//  1. prisma db push (idempotent, syncs schema)
//  2. seed if the database is empty (no admin user yet)
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (!admin) {
    console.log("[ensure-db] empty database detected, running seed...");
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  } else {
    console.log("[ensure-db] database ready (seed skipped, already populated)");
  }
} finally {
  await prisma.$disconnect();
}
