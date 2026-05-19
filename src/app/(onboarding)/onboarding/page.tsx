import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Eye } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import OnboardingForm from '@/features/auth/components/OnboardingForm'

export const metadata = { title: 'Set up your store — OSMS' }

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id, full_name')
    .eq('id', user.id)
    .single()

  if (profile?.tenant_id) {
    redirect('/tenant')
  }

  const firstName = profile?.full_name?.split(' ')[0]

  return (
    <div className="relative flex min-h-screen flex-col bg-spotlight px-4 py-10">
      <div className="bg-orbs pointer-events-none absolute inset-0 -z-10 overflow-hidden" />

      <header className="mx-auto w-full max-w-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Eye className="h-3.5 w-3.5" />
          </span>
          <span className="font-display text-base font-semibold tracking-tight">OSMS</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center">
        <div className="animate-fade-up w-full max-w-lg">
          <div className="mb-8 text-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Final step
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              {firstName ? `Let's set up your store, ${firstName}` : 'Set up your store'}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              These details appear on your receipts and inside your workspace.
              You can edit them any time later.
            </p>
          </div>

          <div className="glass rounded-2xl p-7">
            <OnboardingForm userId={user.id} />
          </div>
        </div>
      </main>
    </div>
  )
}
