import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export const metadata = { title: 'Super Admin — OSMS' }

export default async function SuperAdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  if (profile?.role !== 'superadmin') {
    redirect('/tenant')
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Super Admin
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform-level administration.
        </p>
      </div>

      <div className="glass card-lift rounded-2xl p-8">
        <h2 className="text-base font-medium text-foreground">Tenant management coming soon</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Onboard/offboard stores, manage subscription tiers, and view global platform
          revenue from this panel.
        </p>
      </div>
    </div>
  )
}
