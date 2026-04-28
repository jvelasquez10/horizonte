import { PrismaClient } from '../node_modules/@prisma/client/default.js';

const prisma = new PrismaClient();

async function main() {
  // Check RLS policies
  const policies = await prisma.$queryRaw`
    SELECT tablename, policyname, cmd, qual IS NOT NULL as has_using
    FROM pg_policies 
    WHERE schemaname = 'public' 
    ORDER BY tablename, policyname
  `;
  console.log('\n=== RLS Policies ===');
  console.log(JSON.stringify(policies, null, 2));

  // Check if trigger exists
  const triggers = await prisma.$queryRaw`
    SELECT trigger_name, event_manipulation, event_object_table
    FROM information_schema.triggers
    WHERE trigger_schema = 'public' OR event_object_schema = 'auth'
    ORDER BY trigger_name
  `;
  console.log('\n=== Triggers ===');
  console.log(JSON.stringify(triggers, null, 2));

  // Check if helper functions exist
  const functions = await prisma.$queryRaw`
    SELECT routine_name
    FROM information_schema.routines
    WHERE routine_schema = 'public'
    AND routine_name IN ('handle_new_auth_user', 'get_user_conjunto_ids', 'is_conjunto_admin')
    ORDER BY routine_name
  `;
  console.log('\n=== Helper Functions ===');
  console.log(JSON.stringify(functions, null, 2));

  // Check RLS is enabled per table
  const rlsEnabled = await prisma.$queryRaw`
    SELECT relname, relrowsecurity
    FROM pg_class
    WHERE relnamespace = 'public'::regnamespace
    AND relkind = 'r'
    ORDER BY relname
  `;
  console.log('\n=== RLS Enabled per Table ===');
  console.log(JSON.stringify(rlsEnabled, null, 2));
}

main()
  .catch(e => { console.error('ERROR:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
