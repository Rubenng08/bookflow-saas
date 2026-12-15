/**
 * Environment access with fail-fast in production and safe dev defaults.
 * Pure module: no imports (safe for edge middleware).
 */

const isProduction = process.env.NODE_ENV === "production";

function requiredInProd(name: string, fallback: string): string {
  const value = process.env[name];
  if (value && value.length > 0) return value;
  if (isProduction) throw new Error(`Missing required environment variable: ${name}`);
  return fallback;
}

export type PaymentsMode = "disabled" | "test" | "stripe";
export type NotificationsMode = "test" | "email";

const rawPaymentsMode = process.env.PAYMENTS_MODE;
const paymentsMode: PaymentsMode =
  rawPaymentsMode === "disabled" || rawPaymentsMode === "test" || rawPaymentsMode === "stripe"
    ? rawPaymentsMode
    : "test";

export const env = {
  isProduction,
  /** SQLite in dev, PostgreSQL in the cloud. */
  isSqlite: (process.env.DATABASE_URL ?? "file:./dev.db").startsWith("file:"),
  appUrl: (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  authSecret: requiredInProd("AUTH_SECRET", "dev-insecure-auth-secret"),
  paymentsMode,
  paymentsWebhookSecret: requiredInProd("PAYMENTS_WEBHOOK_SECRET", "whsec_dev"),
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  notificationsMode: (process.env.NOTIFICATIONS_MODE === "email" ? "email" : "test") as NotificationsMode,
  notificationsFrom: process.env.NOTIFICATIONS_FROM_EMAIL ?? "BookFlow <no-reply@localhost>",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  cronSecret: requiredInProd("CRON_SECRET", "dev-cron-secret"),
};
