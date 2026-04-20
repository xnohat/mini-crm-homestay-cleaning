# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Next.js dev (Turbopack) at http://localhost:3000
npm run build         # Production build
npm run db:start      # Boot self-hosted Supabase (Postgres :54322, REST :54321, Studio :54323)
npm run db:reset      # Wipe DB, re-run migrations + seed (destroys all data)
npm run db:stop       # Stop containers, keep volume
npm run db:studio     # Open Supabase Studio
npm run db:types      # Regenerate lib/supabase/types.ts from live DB schema
```

No test runner, linter, or type-check script is configured. Run `npx tsc --noEmit` for a type check.

**Prerequisites:** Docker Desktop must be running before `db:start`. First boot pulls ~2-5 min of images. The DB container is named `supabase_db_mini-crm-homestay` (use this for `docker exec ... psql`).

## Architecture

### Two UI surfaces in one Next.js app

The app serves two very different clients under the same `app/` router, separated by route groups:

- **Owner Dashboard** — desktop, pink sidebar, routes under `app/(owner)/`: `dashboard`, `rooms`, `bookings`, `tasks`, `staff`, `payroll`. Layout is `app/(owner)/layout.tsx`.
- **Cleaner PWA** — mobile-first, routes under `app/cleaner/`. Split into `cleaner/login/` (public) and `cleaner/(app)/` (requires cookie). The nested `(app)` route group exists specifically to isolate the auth check — an earlier version that put the check in the top `cleaner/layout.tsx` caused redirect loops on the login page.

### Auth model (deliberately asymmetric for MVP)

- **Owner routes have NO auth.** `DEMO_OWNER_ID` and `DEMO_PROPERTY_ID` are hardcoded in `lib/constants.ts` and every owner server component / API route filters by these. Do not introduce owner-side auth guards without coordinating — many queries assume single-tenant.
- **Cleaner routes use cookie-only auth.** Login sets an httpOnly cookie `cleaner_uid` (see `CLEANER_COOKIE` in `lib/cleaner-session.ts`). Server code gets the session via `await getCleanerSession()`, which also validates `is_active=true` and `role='cleaner'`. There is no OTP/password — phone match is enough. This is MVP-only.

### Supabase access

- Always use `supabaseAdmin()` from `lib/supabase/server.ts` in server components and route handlers. It uses the service-role key because **RLS is effectively disabled in the MVP**. The browser client in `lib/supabase/client.ts` exists but is barely used — prefer going through Next.js route handlers instead of direct-from-browser Supabase calls.
- Self-hosted Supabase, not Supabase Cloud. Config lives in `supabase/config.toml`. Secrets in `.env.local` (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY). The local anon/service keys in `.env.local.example` are the standard demo keys and safe to commit.

### Business rules

Business rules are identified as BR-01 … BR-07 throughout code and docs. Keep this naming when adding code — `PRD.md` and `README.md` reference them.

- **BR-01 (auto-create cleaning task on checkout)** is a **Postgres trigger** (`fn_auto_create_cleaning_task` in `supabase/migrations/0001_init.sql`), not TypeScript. Changing BR-01 means editing the migration.
- **BR-02 (auto-assign)** — `lib/business/auto-assign.ts`. Round-robin by today's minutes worked. Filters `is_active=true` and `role='cleaner'`.
- **BR-03 (QR + geofence check-in)** — `lib/business/validate-checkin.ts`, consumed by `app/api/tasks/[id]/check-in/route.ts`. If a property has null lat/lng, the geofence check is skipped (treated as "not configured").
- **BR-05 (wage computation)** — `lib/business/compute-wage.ts`. Weekend/holiday multipliers come from `staff_profiles`; bonuses (heavy dirt, night shift) and penalties (late delivery) are hardcoded constants at the top of the file.

### Non-retroactive wage rate

When owner edits a cleaner's `hourly_rate` or multipliers, **only tasks approved from that point onward** use the new rate. Historical `wage_entries` preserve the `base_rate` snapshot captured at approval time. The `EditModal` in `app/(owner)/staff/_components/staff-row-actions.tsx` shows this disclaimer — preserve the principle if refactoring payroll code.

### API route conventions

- Route handlers live under `app/api/**/route.ts`. Input validation uses `zod` schemas declared at module scope; errors return `{ error: string }` with Vietnamese message and appropriate HTTP status (400 validation, 404 not-found, 409 conflict, 500 DB error).
- When a multi-step write fails mid-way (e.g., `POST /api/staff` inserts `app_users` then `staff_profiles`), manually roll back the earlier insert — there is no transactional helper. See `app/api/staff/route.ts` for the pattern.

### Locale & formatting

- UI copy is **Vietnamese-first**. Currency is VND via `fmtVnd` in `lib/utils/format.ts`. Dates use `date-fns` with the `vi` locale. Do not switch to English error messages.
- Timezone: server-side date math treats timestamps as UTC from Postgres; day-of-week logic in `compute-wage.ts` uses local `getDay()` — be aware when touching wage logic.
