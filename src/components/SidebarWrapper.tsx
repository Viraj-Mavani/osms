import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'

export default async function SidebarWrapper({ userId }: { userId: string }) {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, tenant_id')
    .eq('id', userId)
    .single()

  if (!profile) redirect('/login')
  if (profile.role !== 'superadmin' && !profile.tenant_id) redirect('/onboarding')

  let tenant: { store_name: string; logo_url: string | null } | null = null
  if (profile.tenant_id) {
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
