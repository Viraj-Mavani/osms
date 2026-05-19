import Link from 'next/link'
import { ArrowRight, Users, Package, ShoppingCart } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'

export const metadata = { title: 'POS Dashboard — OSMS' }

const QUICK_LINKS = [
  { href: '/tenant/patients', label: 'Patients', body: 'Manage profiles and Rx history.', icon: Users },
  { href: '/tenant/inventory', label: 'Inventory', body: 'Frames, lenses, accessories.', icon: Package },
  { href: '/tenant/orders', label: 'Orders', body: 'Estimates and delivery queue.', icon: ShoppingCart },
]

export default async function TenantDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user!.id)
    .single()

  const firstName = profile?.full_name?.split(' ')[0]

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Dashboard
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
          {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Today&rsquo;s sales, pending pickups, and low-stock alerts will appear here as soon as you
          start using the modules below.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {QUICK_LINKS.map(({ href, label, body, icon: Icon }) => (
          <Link key={href} href={href} className="block">
            <div className="card-lift group h-full rounded-2xl border border-border bg-card p-6">
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                {label}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
                Open
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="glass card-lift mt-8 rounded-2xl p-8">
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
          Your full POS, taking shape
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          The patient, inventory, and order modules are coming online. Once active, this dashboard
          will show real-time sales, alerts, and quick actions for the front counter.
        </p>
        <div className="mt-5 flex gap-2">
          <Link href="/tenant/patients">
            <Button>
              Start with patients
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
