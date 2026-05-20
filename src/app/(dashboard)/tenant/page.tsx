import {
  DollarSign,
  Clock3,
  Package2,
  AlertTriangle,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { nowMs, startOfTodayIso, daysAgoIso } from '@/lib/time'
import MetricCard from '@/features/dashboard/components/MetricCard'
import AlertList from '@/features/dashboard/components/AlertList'
import QuickActions from '@/features/dashboard/components/QuickActions'

export const metadata = { title: 'POS Dashboard — OSMS' }

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export default async function TenantDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, tenant_id, role')
    .eq('id', user!.id)
    .single()

  const firstName = profile?.full_name?.split(' ')[0]
  const todayIso = startOfTodayIso()

  // Date references — wrapped helpers so React Compiler treats them as pure.
  const now = nowMs()
  const threeDaysAgoIso = daysAgoIso(3)

  // Parallel queries — RLS keeps everything scoped to the tenant automatically.
  const [
    todaySalesRes,
    pendingRes,
    readyRes,
    inventoryRes,
    overdueRes,
    subRes,
  ] = await Promise.all([
    // Today's delivered sales
    supabase
      .from('orders')
      .select('total_amount')
      .eq('status', 'delivered')
      .gte('updated_at', todayIso),
    // Pending orders count
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    // Ready-for-pickup count
    supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'ready_for_pickup'),
    // All inventory items (for low-stock filtering in memory)
    supabase
      .from('inventory')
      .select('id, brand, model_name, stock_qty, min_alert_qty')
      .order('stock_qty', { ascending: true })
      .limit(50),
    // Overdue ready-for-pickup orders (updated_at older than 3 days)
    supabase
      .from('orders')
      .select(`
        id, total_amount, updated_at,
        patients ( name )
      `)
      .eq('status', 'ready_for_pickup')
      .lt('updated_at', threeDaysAgoIso)
      .limit(8),
    // Subscription state
    profile?.tenant_id
      ? supabase
          .from('subscriptions')
          .select('status')
          .eq('tenant_id', profile.tenant_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  const todaySales = (todaySalesRes.data ?? []).reduce(
    (sum, r) => sum + Number(r.total_amount),
    0,
  )
  const pendingCount = pendingRes.count ?? 0
  const readyCount = readyRes.count ?? 0

  const allInventory = inventoryRes.data ?? []
  const lowStock = allInventory
    .filter((i) => i.stock_qty <= i.min_alert_qty)
    .slice(0, 5)
  const lowStockCount = allInventory.filter((i) => i.stock_qty <= i.min_alert_qty).length

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const overduePickups = ((overdueRes.data ?? []) as any[]).map((o) => ({
    id: o.id,
    patient_name: o.patients?.name ?? null,
    total_amount: Number(o.total_amount),
    updated_at: o.updated_at,
    days: Math.floor((now - new Date(o.updated_at).getTime()) / (24 * 60 * 60 * 1000)),
  }))

  const subscriptionPastDue = subRes && 'data' in subRes && subRes.data?.status === 'past_due'

  return (
    <div className="p-8 md:p-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Dashboard
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
          {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Here&rsquo;s how your store is doing today.
        </p>
      </div>

      {/* Metrics */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Today's sales"
          value={formatCurrency(todaySales)}
          hint="Delivered orders"
          icon={DollarSign}
          tone="primary"
        />
        <MetricCard
          label="Pending orders"
          value={pendingCount}
          hint="In the lab"
          icon={Clock3}
          href="/tenant/orders"
        />
        <MetricCard
          label="Ready for pickup"
          value={readyCount}
          hint="Awaiting customer"
          icon={Package2}
          href="/tenant/orders"
          tone={readyCount > 0 ? 'primary' : 'default'}
        />
        <MetricCard
          label="Low stock"
          value={lowStockCount}
          hint={lowStockCount > 0 ? 'Needs attention' : 'All good'}
          icon={AlertTriangle}
          href="/tenant/inventory?stock=low"
          tone={lowStockCount > 0 ? 'amber' : 'default'}
        />
      </div>

      {/* Two-column: quick actions + alerts */}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section>
          <h2 className="font-display mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Quick actions
          </h2>
          <QuickActions />
        </section>

        <section>
          <h2 className="font-display mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Alerts
          </h2>
          <AlertList
            lowStock={lowStock}
            overduePickups={overduePickups}
            subscriptionPastDue={!!subscriptionPastDue}
          />
        </section>
      </div>
    </div>
  )
}
