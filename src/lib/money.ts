/** Money helpers. Amounts are always integer cents. */

export function formatCents(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/** Parses user input like "45" or "45,50" (euros) into cents. */
export function parseEurosToCents(input: string): number | null {
  const cleaned = input.replace(",", ".").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}
