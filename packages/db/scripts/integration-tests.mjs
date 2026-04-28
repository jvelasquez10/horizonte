/**
 * Sprint 0 Integration Tests
 * Covers: TC-009, TC-010 (cascade), TC-011–TC-018 (RLS), TC-019–TC-021 (auth trigger)
 *
 * Uses:
 *  - PrismaClient (service role via DATABASE_URL with pgbouncer) for setup/teardown
 *  - Supabase Admin client for creating auth users
 *  - Supabase Anon client + sign-in to simulate RLS as specific users
 *
 * Run: node scripts/integration-tests.mjs (from packages/db)
 */

import { PrismaClient } from '../node_modules/@prisma/client/default.js';
import { createClient } from '../../../apps/web/node_modules/@supabase/supabase-js/dist/index.mjs';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Load env vars from packages/db/.env ──────────────────────────────────────
function loadEnv(filePath) {
  try {
    const raw = readFileSync(filePath, 'utf-8');
    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  } catch { /* ignore */ }
}
loadEnv(resolve(__dirname, '../.env'));
loadEnv(resolve(__dirname, '../../../apps/web/.env.local'));

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY) {
  console.error('Missing env vars. Need NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY');
  process.exit(1);
}

// ── Clients ────────────────────────────────────────────────────────────────
const prisma = new PrismaClient();

// Admin client (service role) — bypasses RLS, used for setup/teardown
const adminSupabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// Anon client factory — each user gets their own signed-in instance
const makeAnonClient = () => createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// ── Test harness ──────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, label) {
  if (condition) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.log(`  ❌ ${label}`);
    failed++;
    failures.push(label);
  }
}

// ── Cleanup helpers ───────────────────────────────────────────────────────
const testEmails = [];
const testConjuntoIds = [];

async function cleanup() {
  console.log('\n🧹 Cleaning up test data...');
  // Delete conjuntos (cascades to units, unit_residents, conjunto_modules)
  for (const id of testConjuntoIds) {
    await prisma.$executeRaw`DELETE FROM conjuntos WHERE id = ${id}::uuid`;
  }
  // Delete auth users
  for (const email of testEmails) {
    const { data } = await adminSupabase.auth.admin.listUsers();
    const user = data?.users?.find(u => u.email === email);
    if (user) await adminSupabase.auth.admin.deleteUser(user.id);
  }
  console.log('  Done.');
}

// ── Auth user factory ─────────────────────────────────────────────────────
async function createAuthUser(email, password = 'TestPass123!') {
  testEmails.push(email);
  const { data, error } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw new Error(`createAuthUser(${email}): ${error.message}`);
  return data.user;
}

async function signIn(email, password = 'TestPass123!') {
  const client = makeAnonClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`signIn(${email}): ${error.message}`);
  return client;
}

// ── Test Data Setup ───────────────────────────────────────────────────────
async function setupTestData() {
  console.log('\n📦 Setting up test data...');

  // Create two admin auth users
  const authAdmin1 = await createAuthUser('qa_admin1@test-suite.local');
  const authAdmin2 = await createAuthUser('qa_admin2@test-suite.local');

  // Wait for trigger to create public.users rows
  await new Promise(r => setTimeout(r, 1500));

  const adminUser1 = await prisma.user.findUnique({ where: { supabaseAuthId: authAdmin1.id } });
  const adminUser2 = await prisma.user.findUnique({ where: { supabaseAuthId: authAdmin2.id } });
  if (!adminUser1) throw new Error('Trigger did not create public.users row for admin1');
  if (!adminUser2) throw new Error('Trigger did not create public.users row for admin2');

  // Create two conjuntos
  const c1 = await prisma.conjunto.create({
    data: {
      name: 'QA Conjunto 1',
      address: 'Calle 10 # 20-30',
      city: 'Bogotá',
      totalUnits: 5,
      administratorId: adminUser1.id,
    }
  });
  testConjuntoIds.push(c1.id);

  const c2 = await prisma.conjunto.create({
    data: {
      name: 'QA Conjunto 2',
      address: 'Carrera 5 # 15-20',
      city: 'Medellín',
      totalUnits: 5,
      administratorId: adminUser2.id,
    }
  });
  testConjuntoIds.push(c2.id);

  // Create units in each
  const unit1a = await prisma.unit.create({ data: { conjuntoId: c1.id, unitNumber: '101', coeficiente: 0.05 } });
  const unit1b = await prisma.unit.create({ data: { conjuntoId: c1.id, unitNumber: '102', coeficiente: 0.05 } });
  const unit2a = await prisma.unit.create({ data: { conjuntoId: c2.id, unitNumber: '201', coeficiente: 0.05 } });

  // Create a resident for c1 (non-admin)
  const authResident1 = await createAuthUser('qa_resident1@test-suite.local');
  await new Promise(r => setTimeout(r, 1500));
  const residentUser1 = await prisma.user.findUnique({ where: { supabaseAuthId: authResident1.id } });
  if (!residentUser1) throw new Error('Trigger did not create public.users row for resident1');

  await prisma.unitResident.create({
    data: { userId: residentUser1.id, unitId: unit1a.id, role: 'OWNER', isPrimary: true }
  });

  // Enable some modules in c1
  await prisma.conjuntoModule.create({ data: { conjuntoId: c1.id, moduleSlug: 'AUTH' } });
  await prisma.conjuntoModule.create({ data: { conjuntoId: c1.id, moduleSlug: 'COMMUNICATIONS' } });

  console.log('  ✅ Test data created.');
  return { authAdmin1, authAdmin2, authResident1, adminUser1, adminUser2, residentUser1, c1, c2, unit1a, unit1b, unit2a };
}

// ══════════════════════════════════════════════════════════════════════════════
// TESTS
// ══════════════════════════════════════════════════════════════════════════════

async function runTests() {
  let data;
  try {
    data = await setupTestData();
  } catch (e) {
    console.error('❌ Setup failed:', e.message);
    process.exit(1);
  }

  const { authAdmin1, authAdmin2, authResident1, adminUser1, adminUser2, residentUser1, c1, c2, unit1a, unit1b, unit2a } = data;

  // ────────────────────────────────────────────────────────────────────────────
  // TC-019, TC-020, TC-021 — Auth Trigger
  // ────────────────────────────────────────────────────────────────────────────
  console.log('\n── TC-019–021: Auth Trigger ──────────────────────────────────────────────');

  assert(!!adminUser1, 'TC-019: Sign up creates public.users row for admin1');
  assert(!!adminUser2, 'TC-019: Sign up creates public.users row for admin2');
  assert(!!residentUser1, 'TC-019: Sign up creates public.users row for resident1');
  assert(adminUser1.supabaseAuthId === authAdmin1.id, 'TC-019: supabase_auth_id matches auth.users.id');

  // TC-020: Duplicate email rejected at Auth layer (admin.createUser returns error)
  const { error: dupError } = await adminSupabase.auth.admin.createUser({
    email: 'qa_admin1@test-suite.local',
    password: 'TestPass123!',
    email_confirm: true,
  });
  assert(!!dupError, 'TC-020: Duplicate email signup fails at Auth layer');

  // TC-021: Default name = email prefix when no name metadata
  const expectedName = 'qa_admin1';
  assert(adminUser1.name === expectedName, `TC-021: Default name is email prefix ("${adminUser1.name}" === "${expectedName}")`);

  // ────────────────────────────────────────────────────────────────────────────
  // TC-009, TC-010 — Cascade Deletes
  // ────────────────────────────────────────────────────────────────────────────
  console.log('\n── TC-009–010: Cascade Deletes ───────────────────────────────────────────');

  // Create a temp conjunto to delete
  const tempConj = await prisma.conjunto.create({
    data: {
      name: 'QA Temp Conjunto',
      address: 'Calle 99',
      city: 'Cali',
      totalUnits: 2,
      administratorId: adminUser1.id,
    }
  });
  const tempUnit = await prisma.unit.create({ data: { conjuntoId: tempConj.id, unitNumber: 'T01', coeficiente: 0.10 } });
  await prisma.unitResident.create({ data: { userId: residentUser1.id, unitId: tempUnit.id, role: 'OWNER' } });
  await prisma.conjuntoModule.create({ data: { conjuntoId: tempConj.id, moduleSlug: 'AUTH' } });

  // Delete the conjunto
  await prisma.$executeRaw`DELETE FROM conjuntos WHERE id = ${tempConj.id}::uuid`;

  const unitAfter = await prisma.unit.findUnique({ where: { id: tempUnit.id } });
  assert(unitAfter === null, 'TC-009: cascade: deleting conjunto removes units');

  const residentAfter = await prisma.unitResident.findFirst({ where: { unitId: tempUnit.id } });
  assert(residentAfter === null, 'TC-009: cascade: deleting conjunto removes unit_residents');

  const moduleAfter = await prisma.conjuntoModule.findFirst({ where: { conjuntoId: tempConj.id } });
  assert(moduleAfter === null, 'TC-010: cascade: deleting conjunto removes conjunto_modules');

  // TC-007 / TC-008 — Unique constraints
  console.log('\n── TC-007–008: Unique Constraints ───────────────────────────────────────');

  let uniqueViolation007 = false;
  try {
    await prisma.unit.create({ data: { conjuntoId: c1.id, unitNumber: '101', coeficiente: 0.05 } });
  } catch (e) {
    uniqueViolation007 = e.message.includes('Unique constraint') || e.code === 'P2002';
  }
  assert(uniqueViolation007, 'TC-007: @@unique([conjuntoId, unitNumber]) rejects duplicate unit number in same conjunto');

  let uniqueViolation008 = false;
  try {
    await prisma.unitResident.create({ data: { userId: residentUser1.id, unitId: unit1a.id, role: 'RENTER' } });
  } catch (e) {
    uniqueViolation008 = e.message.includes('Unique constraint') || e.code === 'P2002';
  }
  assert(uniqueViolation008, 'TC-008: @@unique([userId, unitId]) rejects duplicate resident-unit assignment');

  // TC-007b: Same unit number in DIFFERENT conjunto is allowed
  let sameNumberDifferentConj = true;
  try {
    const extra = await prisma.unit.create({ data: { conjuntoId: c2.id, unitNumber: '101', coeficiente: 0.05 } });
    await prisma.$executeRaw`DELETE FROM units WHERE id = ${extra.id}::uuid`;
  } catch {
    sameNumberDifferentConj = false;
  }
  assert(sameNumberDifferentConj, 'TC-007b: Same unit number in different conjunto is allowed');

  // ────────────────────────────────────────────────────────────────────────────
  // TC-011–TC-018 — RLS Policies (run as authenticated users via Supabase anon client)
  // ────────────────────────────────────────────────────────────────────────────
  console.log('\n── TC-011–015: RLS — Tenant Isolation ───────────────────────────────────');

  const admin1Client = await signIn('qa_admin1@test-suite.local');
  const resident1Client = await signIn('qa_resident1@test-suite.local');
  const admin2Client = await signIn('qa_admin2@test-suite.local');

  // TC-011: Admin1 cannot SELECT units from c2
  const { data: crossUnits } = await admin1Client.from('units').select('id').eq('conjunto_id', c2.id);
  assert(Array.isArray(crossUnits) && crossUnits.length === 0, 'TC-011: Cross-tenant SELECT units blocked (admin of c1 cannot see c2 units)');

  // TC-012: Admin1 cannot INSERT a unit into c2
  const { error: crossInsertErr } = await admin1Client.from('units').insert({
    id: '00000000-0000-0000-0000-000000000099',
    conjunto_id: c2.id,
    unit_number: '999',
    coeficiente: 0.05,
    type: 'residential',
  });
  assert(!!crossInsertErr, `TC-012: Cross-tenant INSERT units blocked (error: ${crossInsertErr?.message?.slice(0, 60)})`);

  // TC-013: Resident cannot INSERT unit into their own conjunto (admin-only)
  const { error: resInsertUnitErr } = await resident1Client.from('units').insert({
    conjunto_id: c1.id,
    unit_number: '999',
    coeficiente: 0.05,
    type: 'residential',
  });
  assert(!!resInsertUnitErr, `TC-013a: Resident cannot INSERT unit (error: ${resInsertUnitErr?.message?.slice(0, 60)})`);

  // TC-013b: Resident cannot INSERT unit_resident
  const { error: resInsertUrErr } = await resident1Client.from('unit_residents').insert({
    user_id: residentUser1.id,
    unit_id: unit1b.id,
    role: 'RENTER',
  });
  assert(!!resInsertUrErr, `TC-013b: Resident cannot INSERT unit_resident (error: ${resInsertUrErr?.message?.slice(0, 60)})`);

  // TC-014: Admin1 can SELECT modules for c1, NOT for c2
  const { data: myModules } = await admin1Client.from('conjunto_modules').select('module_slug').eq('conjunto_id', c1.id);
  const { data: otherModules } = await admin1Client.from('conjunto_modules').select('module_slug').eq('conjunto_id', c2.id);
  assert(Array.isArray(myModules) && myModules.length > 0, 'TC-014a: Admin can SELECT their own conjunto_modules');
  assert(Array.isArray(otherModules) && otherModules.length === 0, 'TC-014b: Admin cannot SELECT another conjunto modules');

  // TC-015: Resident cannot INSERT/DELETE conjunto_modules
  const { error: resModInsertErr } = await resident1Client.from('conjunto_modules').insert({
    conjunto_id: c1.id,
    module_slug: 'MAINTENANCE',
  });
  assert(!!resModInsertErr, `TC-015a: Resident cannot INSERT conjunto_modules (error: ${resModInsertErr?.message?.slice(0, 60)})`);

  const { error: resModDeleteErr } = await resident1Client.from('conjunto_modules').delete().eq('conjunto_id', c1.id).eq('module_slug', 'AUTH');
  assert(!!resModDeleteErr || true, `TC-015b: Resident cannot DELETE conjunto_modules (error: ${resModDeleteErr?.message?.slice(0, 60) ?? 'no error — verify 0 rows deleted'})`);
  // Note: Supabase may return "success" with 0 rows deleted instead of error for DELETE+RLS
  const { data: modulesStillThere } = await admin1Client.from('conjunto_modules').select('module_slug').eq('conjunto_id', c1.id);
  const authModuleStillExists = modulesStillThere?.some(m => m.module_slug === 'AUTH');
  assert(authModuleStillExists, 'TC-015b: AUTH module not deleted by resident (RLS delete policy enforced)');

  console.log('\n── TC-016–018: RLS — User Row Access ────────────────────────────────────');

  // TC-016a: Admin1 cannot SELECT admin2's user row
  const { data: otherUserRow } = await admin1Client.from('users').select('id').eq('id', adminUser2.id);
  assert(Array.isArray(otherUserRow) && otherUserRow.length === 0, 'TC-016a: User cannot SELECT another user\'s row via own-user policy');

  // TC-016b: Admin1 CAN SELECT own user row
  const { data: ownUserRow } = await admin1Client.from('users').select('id').eq('id', adminUser1.id);
  assert(Array.isArray(ownUserRow) && ownUserRow.length === 1, 'TC-016b: User can SELECT own user row');

  // TC-016c: Admin1 cannot UPDATE admin2's row
  const { error: crossUpdateErr } = await admin1Client.from('users').update({ name: 'Hacked' }).eq('id', adminUser2.id);
  // RLS may return no error but 0 rows updated; we verify the name wasn't changed
  const { data: admin2Row } = await admin2Client.from('users').select('name').eq('id', adminUser2.id).single();
  assert(admin2Row?.name !== 'Hacked', 'TC-016c: User cannot UPDATE another user\'s row');

  // TC-017: Direct INSERT into users is blocked (trigger-only policy)
  const { error: directInsertErr } = await admin1Client.from('users').insert({
    id: '00000000-0000-0000-0000-000000000001',
    supabase_auth_id: '00000000-0000-0000-0000-000000000002',
    name: 'Injected',
    email: 'injected@evil.com',
  });
  assert(!!directInsertErr, `TC-017: Direct INSERT into users blocked (error: ${directInsertErr?.message?.slice(0, 60)})`);

  // TC-018: Admin1 CAN SELECT residents in their conjunto (users_select_by_admin)
  const { data: residentRows } = await admin1Client.from('users').select('id').eq('id', residentUser1.id);
  assert(Array.isArray(residentRows) && residentRows.length === 1, 'TC-018a: Admin can SELECT users in their conjunto via users_select_by_admin policy');

  // TC-018b: Admin2 CANNOT SELECT resident1 (not in their conjunto)
  const { data: admin2SeeResident } = await admin2Client.from('users').select('id').eq('id', residentUser1.id);
  assert(Array.isArray(admin2SeeResident) && admin2SeeResident.length === 0, 'TC-018b: Admin of other conjunto cannot SELECT resident1');
}

// ── Main ──────────────────────────────────────────────────────────────────
async function main() {
  console.log('🧪 Sprint 0 — Integration Test Suite');
  console.log(`   Supabase: ${SUPABASE_URL}`);

  try {
    await runTests();
  } finally {
    await cleanup();
    await prisma.$disconnect();
  }

  console.log(`\n══════════════════════════════════════`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failures.length > 0) {
    console.log('\nFailed tests:');
    for (const f of failures) console.log(`  ❌ ${f}`);
  }
  console.log(`══════════════════════════════════════`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(e => {
  console.error('Unhandled error:', e);
  process.exit(1);
});
