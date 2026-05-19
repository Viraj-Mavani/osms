import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'POS Dashboard — OSMS' }

export default async function TenantDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-8">
      <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900">POS Dashboard</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Welcome, <span className="font-medium text-zinc-700">{profile?.full_name}</span>.
        </p>
        {!profile?.tenant_id && (
          <div className="mt-6 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-700">
            Your store is not configured yet. Tenant onboarding coming next.
          </div>
        )}
      </div>
    </main>
  )
}
