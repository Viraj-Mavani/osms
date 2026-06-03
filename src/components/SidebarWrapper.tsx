import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'

export default async function SidebarWrapper() {
  // Shared with the page render via React.cache — no extra round-trip here.
  const profile = await getCurrentProfile()

  if (!profile) redirect('/login')
  if (profile.role !== 'superadmin' && !profile.tenant_id) redirect('/onboarding')

  let tenant: { store_name: string; logo_url: string | null } | null = null
  if (profile.tenant_id) {
    const supabase = await createClient()
    const { data } = await supabase
      .from('tenants')
      .select('store_name, logo_url')
      .eq('id', profile.tenant_id)
      .single()
    tenant = data
  }

  return (
    <Sidebar
      profile={{ id: profile.id, full_name: profile.full_name, role: profile.role }}
      tenant={tenant}
    />
  )
}
