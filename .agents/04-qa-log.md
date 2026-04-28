# QA Log — APP Propiedad Horizontal

> Purpose: Running record of what must be tested after each code iteration.
> Format:  Sprint > Iteration > test cases.
> Owner:   QA agent reads this file before writing any test plan.

---

## Sprint 0 — Foundation

### Iteration 1 · 2026-03-31
**Scope:** Turborepo scaffold, Prisma schema, Supabase RLS, Next.js middleware, Zod validators, CI pipeline.

#### Monorepo & Build
- [ ] `pnpm install` completes with zero errors on a clean checkout.
- [ ] `pnpm run type-check` exits 0 (no TypeScript errors).
- [ ] `pnpm --filter @repo/db exec prisma validate` exits 0 with real DB env vars.
- [ ] `pnpm run lint` exits 0.

#### Prisma Schema
- [ ] Running `prisma migrate dev` against a real Supabase project applies all migrations without errors.
- [ ] Each table exists with the correct columns and constraints: `users`, `conjuntos`, `conjunto_modules`, `units`, `unit_residents`.
- [ ] `@@unique([conjuntoId, unitNumber])` on `units` — assert duplicate unit number in same conjunto is rejected.
- [ ] `@@unique([userId, unitId])` on `unit_residents` — assert duplicate resident-unit pair is rejected.
- [ ] `onDelete: Cascade` on `Unit → Conjunto`: deleting a conjunto must cascade-delete its units and unit_residents.

#### Supabase Auth Trigger
- [ ] Sign up a new Supabase user via the anon client → assert a row appears in `public.users` with matching `supabase_auth_id`.
- [ ] Sign up the same email twice (conflict) → assert the trigger handles `ON CONFLICT DO NOTHING` and does not throw.
- [ ] `name` defaults to the email prefix when `raw_user_meta_data.name` is absent.

#### RLS — Tenant Isolation (critical path)
- [ ] **Cross-tenant SELECT blocked:** User A (conjunto 1) cannot read `units` rows belonging to conjunto 2 via the anon client.
- [ ] **Cross-tenant INSERT blocked:** User A cannot insert a unit into conjunto 2.
- [ ] **Admin-only writes:** A resident (non-admin) cannot INSERT, UPDATE, or DELETE rows in `units` or `unit_residents`.
- [ ] **Module visibility:** A user can SELECT `conjunto_modules` only for conjuntos they belong to.
- [ ] **Module toggle — admin only:** A resident cannot INSERT or DELETE rows in `conjunto_modules`.
- [ ] `users` INSERT via anon client is blocked (trigger-only policy returns false).
- [ ] `users` UPDATE: a user can update only their own row; attempts to update another user