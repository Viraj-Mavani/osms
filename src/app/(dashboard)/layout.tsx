import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, tenant_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect('/login')
  }

  // Superadmins skip tenant onboarding (they operate platform-wide).
  if (profile.role !== 'superadmin' && !profile.tenant_id) {
    redirect('/onboarding')
  }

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
    <div className="flex h-screen bg-background">
      <Sidebar
        profile={{ id: profile.id, full_name: profile.full_name, role: profile.role }}
        tenant={tenant}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
