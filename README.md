# BookFlow — SaaS Booking & Client Management Platform

A production-grade booking platform for **local businesses** (physio clinics, personal trainers, beauty studios, barbershops). Clients book real availability online; the owner manages services, staff schedules, appointments, clients, deposits and automatic notifications from a single admin panel.

Built as a portfolio project with the discipline of a real product: strict RBAC, concurrency-safe availability, idempotent payments/webhooks, transactional notifications with retries, tests for the critical logic and one-command seed data.

> **Demo business seeded out of the box:** “Estudio Vitalis”, a physiotherapy & massage studio with 3 professionals and 6 services.

---

## Table of contents

1. [Screens](#screens)
2. [The problem it solves](#the-problem-it-solves)
3. [Architecture & stack](#architecture--stack)
4. [Data model](#data-model)
5. [How double-booking is prevented](#how-double-booking-is-prevented)
6. [Roles & security](#roles--security)
7. [Payments & deposits](#payments--deposits)
8. [Notifications & reminders](#notifications--reminders)
9. [API surface](#api-surface)
10. [Run locally (10 seconds to login)](#run-locally)
11. [Tests](#tests)
12. [Deploy to the cloud](#deploy-to-the-cloud)
13. [Repository structure](#repository-structure)
14. [Environment variables](#environment-variables)

---

## Screens

| | |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Booking wizard](docs/screenshots/booking-wizard.png) |
| Landing page | Public booking wizard |
| ![Admin overview](docs/screenshots/admin-overview.png) | ![Admin appointments](docs/screenshots/admin-appointments.png) |
| Admin dashboard with business metrics | Admin calendar / appointment manager |
| ![Client dashboard](docs/screenshots/client-dashboard.png) | |
| Client area — my bookings, cancel/reschedule/pay | |

## The problem it solves

Local businesses still coordinate appointments over WhatsApp: double bookings, no-shows with no deposit, no client history. BookFlow gives them:

- A **public booking page** where clients pick a service, see real availability and pay a deposit if required.
- A **schedule engine** that respects working hours, per-service buffers and manual blocks — and *never* overlaps.
- An **admin panel** with calendar/list views, client records, business settings and KPIs (daily/weekly bookings, collected revenue, cancellation rate, upcoming reminders).
- **Automatic notifications** (confirmation, cancellation, reschedule, reminders) with a full audit log.

## Architecture & stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js 16 (App Router) + React 19 + Tailwind CSS 4** | Server components for fast public pages, client components for interactive dashboards |
| Backend | **Next.js Route Handlers**, layered: `route → service → prisma` | Business rules live in services (`src/server/services/*`), never in routes; routes only parse/validate/authorize |
| Validation | **Zod** schemas on every mutating endpoint | Malformed input never reaches the DB |
| Auth | **JWT (jose, HS256) in HttpOnly cookies** + middleware RBAC | Stateless, secure, no session table needed |
| Database | **Prisma + SQLite** (dev), schema is portable to **PostgreSQL** for production | Zero-config local dev; see [Deploy](#deploy-to-the-cloud) |
| Payments | **Stripe Checkout** behind a `PAYMENTS_MODE` switch (`simulated` \| `stripe`) | Sandbox-friendly; webhook signature verification + idempotent state updates |
| Notifications | `NOTIFY_MODE` switch (`log` \| `smtp`), reminder worker on `/api/cron/reminders` | Safe test mode (nothing is emailed), audit table, retries |

Layered request flow:

```
HTTP route (auth guard + Zod)
   └─> Service layer (business rules, transactions, conflict detection)
         └─> Prisma (data access, FK constraints, unique locks)
               └─> side effects: Payment / Notification records, webhook events
```

## Data model

10 models (`prisma/schema.prisma`), all with foreign keys and the right indexes:

| Model | Purpose |
|---|---|
| `User` | Auth identity; `role: CLIENT \| ADMIN`, hashed password (bcrypt) |
| `Staff` | Professional/resource that delivers services (with calendar colour) |
| `Service` | Duration, price, per-service **buffer minutes**, deposit policy (`NONE \| DEPOSIT \| FULL`) |
| `ScheduleSlot` | Weekly working hours per staff member (weekday, start, end) |
| `TimeOff` | Manual blocks / holidays per staff member |
| `Booking` | The appointment: staff + service + `startAt`/`endAt` snapshot, status, links to payment & reschedule chain |
| `Payment` | Amount, method, status (`unpaid/pending/paid/refunded`), Stripe session/payment intent ids |
| `Notification` | Outbox: type, channel, subject/body, status, retries, sent timestamp |
| `WebhookEvent` | Received webhook payloads with dedupe key (idempotency) |
| `BusinessSettings` | Business name, timezone (default `Europe/Madrid`), currency, booking lead time, cancellation window |

Booking states: `pending → confirmed → completed`, plus `cancelled` and `no_show`. Transitions are validated in the service layer (see `tests/state-transitions.test.ts`).

## How double-booking is prevented

The critical rule is enforced in **three independent layers**:

1. **Availability engine** (`src/server/services/availability.service.ts`) computes real slots from: staff weekly schedule → minus existing bookings (`pending`/`confirmed` + their buffers) → minus `TimeOff` blocks → minus business lead time. Only slots fitting `duration + buffer` are offered, in the business timezone.
2. **Service-layer transaction** (`src/server/services/bookings.service.ts`): creation runs inside a Prisma interactive transaction that re-reads overlapping bookings **for the specific staff member** with `duration + buffer` semantics and aborts with `409 Conflict` if any active booking intersects. Cancelling a booking frees the slot; reschedules re-run the same check.
3. **Database guard**: the conflict check runs inside a single Prisma transaction with the DB's row isolation, so two concurrent requests race on the same rows — exactly one commits, the loser gets a clear `409` (SQLite serializes writes; on Postgres the same pattern maps to `SELECT … FOR UPDATE` / exclusion constraints). FK integrity and unique constraints protect the related payment/webhook records, and the seed verifies zero overlaps among active bookings. For production PostgreSQL, `prisma/postgresql/constraints.sql` adds an idempotent `EXCLUDE USING gist` constraint that makes overlapping active bookings impossible at the database level.

Verified by tests: `tests/booking-conflicts.test.ts` (parallel `Promise.all` booking of the same slot → one `201`, one `409`).

## Roles & security

| Capability | Client | Admin |
|---|---|---|
| Register / login / own profile | ✅ | ✅ |
| Browse services & staff, see availability | ✅ | ✅ |
| Create / cancel / reschedule **own** bookings | ✅ | ✅ (any booking) |
| Pay deposit | ✅ (own) | ✅ |
| Services, schedule, time-off CRUD | ❌ | ✅ |
| Change booking status (`completed`, `no_show`…), refund deposits | ❌ | ✅ |
| Client records, notes, metrics, notification log, business settings | ❌ | ✅ |

- Passwords hashed with **bcrypt** (never stored plain).
- JWT sessions in **HttpOnly, SameSite=Lax cookies**; token contains user id + role.
- **Middleware** guards `/admin/**` (admin-only) and `/dashboard/**`, `/profile/**` (authenticated); services double-check ownership, so one client can never read or mutate another client's booking (IDOR-safe).
- Central error handling: `400` validation, `401` unauthenticated, `403` wrong role, `404` missing, `409` slot conflict/invalid transition, `429` login rate limit, `500` unexpected.
- Login endpoint is rate-limited; all inputs validated with Zod.

## Payments & deposits

Each service defines a deposit policy:

- `NONE` — pay at the business, booking needs no payment.
- `DEPOSIT` — a fixed deposit (e.g. €15 of €45) must be paid; the booking stays `pending` until the deposit webhook arrives.
- `FULL` — full prepayment required.

Flow (identical in `simulated` and `stripe` modes):

```
POST /api/bookings                → booking (pending) + checkout session
POST /api/bookings/:id/pay        → returns checkout URL
  ├─ simulated: /pay/[paymentId]   → POST /api/payments/mock/complete
  └─ stripe:     Stripe Checkout  → POST /api/payments/webhook (signature verified)
Payment marked paid (idempotent — WebhookEvent table dedupes by event id)
Booking auto-confirmed (if policy satisfied) + confirmation notification queued
POST /api/admin/payments/:id/refund → refunds + frees the slot
```

`PAYMENTS_MODE=simulated` (default) means zero network calls and full testability; switching to `stripe` only requires keys in env.

## Notifications & reminders

- Queued in the `Notification` table on: booking created, deposit paid, booking confirmed/cancelled/rescheduled, reminder due.
- Delivery worker honours `NOTIFY_MODE`: `log` (safe tests — nothing is emailed, status recorded) or `smtp`.
- **Reminder worker**: `POST /api/cron/reminders` (protected by `CRON_SECRET`, also wired as a Vercel cron every 15 min) sends "your appointment is tomorrow" notifications with **deduplication** (one reminder per booking) and retry counters.
- Admins can inspect the full outbox in *Admin → Notifications*.

## API surface

31 REST endpoints under `src/app/api`:

- **Public**: `/health`, `/services`, `/staff`, `/availability?serviceId&date&staffId`
- **Auth**: `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`
- **Client**: `/bookings` (GET mine / POST), `/bookings/[id]`, `.../cancel`, `.../reschedule`, `.../pay`- **Payments**: `/payments/webhook`, `/payments/mock/complete`
- **Jobs**: `/jobs/run`, `/cron/reminders`
- **Admin** (role-guarded): `/admin/metrics`, `/admin/appointments[/id]`, `/admin/services[/id]`, `/admin/staff[/id]`, `/admin/schedule`, `/admin/time-off[/id]`, `/admin/clients[/id]`, `/admin/payments/[id]/refund`, `/admin/settings`, `/admin/notifications`

Full smoke test: `npm run smoke` (34 E2E assertions against a running server).

## Run locally

Prerequisites: Node.js ≥ 20.

```bash
git clone <repo-url> bookflow && cd bookflow
npm install
cp .env.example .env          # defaults work out of the box
npm run db:reset              # create schema + idempotent seed
npm run dev                   # http://localhost:3000
```

**Test credentials (seeded):**

| Role | Email | Password |
|---|---|---|
| Admin (owner) | `admin@vitalis.test` | `Admin#2026` |
| Client | `laura@cliente.test` | `Cliente#2026` |
| Client | `carlos@cliente.test` | `Cliente#2026` |

Seed contents: 3 professionals with weekly schedules, 6 services (30–60 min, €25–€55, mixed deposit policies), 6 users, ~30 bookings spread over the past week / today / next 10 days with every status represented (including a `no_show`, a refund and a reschedule chain), payments in all states, sample notifications. The seed is **idempotent** — re-running skips if the admin exists; `npm run db:reset` forces a rebuild.

Recommended demo flow: log in as admin → check dashboard KPIs → book as `laura@cliente.test` from the landing page (watch the 409 if you grab a taken slot) → pay the simulated deposit → back in admin, move the status and send a reminder.

## Tests

Two complementary suites:

```bash
npm test        # Vitest: critical business logic
npm run smoke   # E2E API smoke test against a running dev server
```

Vitest coverage (38 tests):

- `tests/availability.test.ts` — slot grid, buffers, time-off, lead time, timezone boundaries.
- `tests/booking-conflicts.test.ts` — overlap detection, buffer collisions, **concurrent creation race** (one `201` + one `409`), reschedule conflicts.
- `tests/state-transitions.test.ts` — allowed/forbidden status changes, cancellation windows, permissions.
- `tests/payments.test.ts` — deposit policies, idempotent webhook handling, refunds.
- `tests/rbac.test.ts` — client vs admin access, IDOR protection.

Tests run against an isolated database (`file:./test.db`, force-reset in `npm test`) — never against the demo data.

## Deploy to the cloud

**Vercel + managed Postgres (recommended):**

1. Create a Postgres database (Vercel Postgres / Railway / Neon) and set `DATABASE_URL` to its connection string. Prisma's schema is standard — for Prisma on Vercel add `prisma generate` to the build (already in `npm run build`).
2. Set env vars in the dashboard: `AUTH_SECRET`, `CRON_SECRET`, `APP_URL`, and optionally `PAYMENTS_MODE=stripe` + Stripe keys.
3. Apply the database-level anti-overlap guard: `psql "$DATABASE_URL" -f prisma/postgresql/constraints.sql` — an idempotent `EXCLUDE USING gist` constraint that makes double-booking impossible at the database level (see [How double-booking is prevented](#how-double-booking-is-prevented)).
4. Run the seed once against the production DB (`DATABASE_URL=<prod> npm run db:reset`) or leave it empty and register yourself as the first admin.
5. `vercel.json` already registers the reminders cron (`/api/cron/reminders` every 15 min).
6. **Single-platform alternative:** deploy the whole app to Railway/Render/Fly with `npm run build && npm start`; the `/health` endpoint is your healthcheck.

## Repository structure

```
├─ prisma/
│  ├─ schema.prisma        # 10 models, FKs, indexes
│  ├─ seed.ts              # idempotent demo seed (Estudio Vitalis)
│  └─ postgresql/constraints.sql  # EXCLUDE anti-overlap guard for Postgres deploys
├─ src/
│  ├─ app/
│  │  ├─ page.tsx          # landing (/)
│  │  ├─ book/             # public booking wizard
│  │  ├─ pay/[paymentId]/  # simulated checkout page
│  │  ├─ login, register   # auth pages
│  │  ├─ dashboard/        # client area (my bookings, cancel/reschedule/pay)
│  │  ├─ profile/          # client profile
│  │  ├─ admin/            # dashboard, appointments, services, staff, clients, settings
│  │  └─ api/              # 31 route handlers (thin controllers)
│  ├─ components/          # UI kit + feature components
│  ├─ lib/                 # db client, env loading, time (tz-aware), money, api-client
│  ├─ proxy.ts             # RBAC route guard (Next.js 16 middleware convention)
│  └─ server/
│     ├─ auth/             # password hashing, JWT tokens, session cookies
│     ├─ http/             # error mapping, response helpers, rate limiting
│     ├─ services/         # business layer: availability, bookings, payments, notifications, metrics
│     └─ validation.ts     # Zod schemas
├─ tests/                  # Vitest suites (availability, conflicts, transitions, payments, RBAC)
├─ scripts/                # ensure-db, smoke-test.sh
├─ docs/screenshots/       # product screenshots
├─ .env.example            # fully commented environment template
└─ vercel.json             # reminders cron
```

## Environment variables

See [`.env.example`](.env.example) — every variable is commented. Key ones:

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `file:./db/custom.db` | SQLite file (dev) or Postgres URL (prod) |
| `AUTH_SECRET` | — | JWT signing key (**required** in production) |
| `APP_URL` | `http://localhost:3000` | Base URL for links in emails |
| `PAYMENTS_MODE` | `simulated` | `simulated` \| `stripe` |
| `NOTIFY_MODE` | `log` | `log` \| `smtp` |
| `CRON_SECRET` | — | Protects `/api/cron/reminders` |

---

## License

MIT — see [LICENSE](LICENSE).
