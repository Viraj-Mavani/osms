// Seed two dummy tenants + store admin users into local Supabase.
// Run with: node scripts/seed-users.mjs
//
// Requires local Supabase to be running (`npx supabase start`).
// The service role key below is the *local-only* default — never use in production.

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'http://127.0.0.1:54321'
const SUPABASE_SERVICE_KEY = 'sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const TENANTS = [
  {
    email: 'owner1@osms.dev',
    password: 'Demo1234!',
    fullName: 'Aarav Patel',
    storeName: 'Lumière Optical',
    taxId: '27ABCDE1234F1Z5',
    address: '14 Linking Road, Bandra West, Mumbai 400050',
  },
  {
    email: 'owner2@osms.dev',
    password: 'Demo1234!',
    fullName: 'Priya Sharma',
    storeName: 'Clearview Eyewear',
    taxId: '29FGHIJ5678K2Y6',
    address: '88 MG Road, Indiranagar, Bengaluru 560038',
  },
]

async function seedTenant(t) {
  console.log(`→ Seeding ${t.storeName} (${t.email})`)

  // 1. Create or fetch the auth user (email-confirmed, full_name in user_metadata).
  let userId
  const { data: created, error: createErr } = await supabase.auth.admin.createUser({
    email: t.email,
    password: t.password,
    email_confirm: true,
    user_metadata: { full_name: t.fullName },
  })

  if (createErr) {
    if (createErr.message.includes('already')) {
      const { data: list } = await supabase.auth.admin.listUsers()
      const existing = list.users.find((u) => u.email === t.email)
      if (!existing) throw createErr
      userId = existing.id
      console.log(`  · user already exists, reusing ${userId}`)
    } else {
      throw createErr
    }
  } else {
    userId = created.user.id
    console.log(`  · created auth user ${userId}`)
  }

  // 2. Create the tenant row.
  const { data: tenantRow, error: tenantErr } = await supabase
    .from('tenants')
    .insert({
      store_name: t.storeName,
      tax_id: t.taxId,
      address: t.address,
    })
    .select('id')
    .single()

  if (tenantErr) throw tenantErr
  console.log(`  · created tenant ${tenantRow.id}`)

  // 3. Link profile (created by trigger) to the tenant and elevate to store_admin.
  //    The handle_new_user trigger may have inserted an empty full_name — refresh it too.
  const { error: profileErr } = await supabase
    .from('profiles')
    .update({
      tenant_id: tenantRow.id,
      role: 'store_admin',
      full_name: t.fullName,
    })
    .eq('id', userId)

  if (profileErr) throw profileErr
  console.log(`  · linked profile to tenant, role = store_admin`)
}

async function main() {
  for (const t of TENANTS) {
    try {
      await seedTenant(t)
    } catch (e) {
      console.error(`  ✗ Failed: ${e.message}`)
    }
  }
  console.log('\n✓ Seed complete.')
  console.log('\nLog in with:')
  for (const t of TENANTS) {
    console.log(`  ${t.email}  /  ${t.password}   → ${t.storeName}`)
  }
}

main()
