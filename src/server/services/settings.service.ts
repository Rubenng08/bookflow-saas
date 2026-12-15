import type { BusinessSettings } from "@prisma/client";
import { prisma } from "@/lib/db";

/**
 * Business settings singleton with a tiny in-process TTL cache to avoid
 * hammering the DB on every request (values rarely change).
 */
let cache: { value: BusinessSettings; at: number } | null = null;
const TTL_MS = 5_000;

export async function getSettings(force = false): Promise<BusinessSettings> {
  if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.value;
  let settings = await prisma.businessSettings.findUnique({ where: { id: "main" } });
  if (!settings) {
    settings = await prisma.businessSettings.create({ data: { id: "main" } });
  }
  cache = { value: settings, at: Date.now() };
  return settings;
}

export async function updateSettings(patch: Partial<Omit<BusinessSettings, "id" | "updatedAt">>): Promise<BusinessSettings> {
  const settings = await prisma.businessSettings.upsert({
    where: { id: "main" },
    update: patch,
    create: { id: "main", ...patch },
  });
  cache = { value: settings, at: Date.now() };
  return settings;
}

export function invalidateSettingsCache(): void {
  cache = null;
}
