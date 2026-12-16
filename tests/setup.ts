/**
 * Vitest bootstrap: FORCE a dedicated SQLite test database.
 *
 * We always override DATABASE_URL (never `??=`) so running `npx vitest run`
 * directly can never wipe the development database when the shell happens to
 * export a platform DATABASE_URL. Override with BOOKFLOW_TEST_DATABASE_URL
 * if you need a custom location.
 */
process.env.DATABASE_URL = process.env.BOOKFLOW_TEST_DATABASE_URL ?? "file:./test.db";
process.env.AUTH_SECRET ??= "test-auth-secret";
process.env.PAYMENTS_MODE ??= "test";
process.env.PAYMENTS_WEBHOOK_SECRET ??= "whsec_test";
process.env.NOTIFICATIONS_MODE ??= "test";
if (!process.env.NODE_ENV) {
  // NODE_ENV is a read-only property on SomeNodeEnv typings; assign via cast.
  (process.env as Record<string, string | undefined>).NODE_ENV = "test";
}