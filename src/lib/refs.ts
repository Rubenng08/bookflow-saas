import { randomBytes } from "node:crypto";

/** Unambiguous alphabet (no I, L, O, 0, 1). */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Human-friendly booking reference, e.g. "BF-7X2K9Q". */
export function generateReference(prefix = "BF"): string {
  const bytes = randomBytes(6);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `${prefix}-${out}`;
}
