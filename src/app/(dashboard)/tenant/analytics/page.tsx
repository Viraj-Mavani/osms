import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { nowMs } from '@/lib/time'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import RevenueReport from '@/features/billing/components/RevenueReport'
import Ledger from '@/features/billing/components/Ledger'
import PendingDues from '@/features/billing/components/PendingDues'

export const metadata = { title: 'Analytics — OSMS' }

type Props = { searchParams: Promise<{ from?: string; to?: string }> }

function parseDateOrNull(s: string | undefined) {
  if (!s) return null
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

export default async function AnalyticsPage({ searchParams }: Props) {
  const sp = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  // Store admins only — staff is redirected back to dashboard.
  if (profile?.role !== 'store_admin' && profile?.role !== 'superadmin') {
    redirect('/tenant')
  }

  // Date range (default: last 30 days). nowMs() is wrapped in a helper so the
  // React Compiler doesn't flag it as impure-during-render.
  const now = nowMs()
  const to = parseDateOrNull(sp.to) ?? new Date(now)
  const from = parseDateOrNull(sp.from) ?? new Date(now - 30 * 24 * 60 * 60 * 1000)
  const fromIso = from.toISOString()
  const toIso = new Date(to.getTime() + 24 * 60 * 60 * 1000 - 1).toISOString()

  // Format YYYY-MM-DD for the date inputs
  const fmt = (d: Date) => d.toISOString().slice(0, 10)

  // Pull data in parallel
  const [ordersRes, deliveredRes, duesRes] = await Promise.all([
    // All orders in date range — for ledger
    supabase
      .from('orders')
      .select(`
        id, status, total_amount, advance_paid, balance_due, created_at,
        patients ( name )
      `)
      .gte('created_at', fromIso)
      .lte('created_at', toIso)
      .order('created_at', { ascending: false })
      .limit(200),
    // Delivered orders in date range — for revenue + COGS
    supabase
      .from('orders')
      .select(`
        id, total_amount,
        order_items ( quantity, unit_price, inventory ( cost_price, brand ) )
      `)
      .eq('status', 'delivered')
      .gte('updated_at', fromIso)
      .lte('updated_at', toIso),
    // All outstanding balances (tenant-wide, all dates)
    supabase
      .from('orders')
      .select(`
        id, total_amount, advance_paid, balance_due, created_at,
        patients ( name, phone )
      `)
      .gt('balance_due', 0)
      .order('balance_due', { ascending: false })
      .limit(100),
  ])

  // --- Revenue / COGS / Profit ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const delivered = (deliveredRes.data ?? []) as any[]
  const revenue = delivered.reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0)
  const cogs = delivered.reduce((sum, o) => {
    const items = (o.order_items ?? []) as Array<{
      quantity: number
      inventory: { cost_price: number; brand: string | null } | null
    }>
    return sum + items.reduce((s, i) => s + (i.inventory?.cost_price ?? 0) * (i.quantity ?? 0), 0)
  }, 0)
  const profit = revenue - cogs
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0

  // --- Top brands by revenue ---
  const brandMap = new Map<string, { quantity: number; revenue: number }>()
  for (const o of delivered) {
    const items = (o.order_items ?? []) as Array<{
      quantity: number
      unit_price: number
      inventory: { brand: string | null } | null
    }>
    for (const it of items) {
      const brand = it.inventory?.brand?.trim() || '—'
      const entry = brandMap.get(brand) ?? { quantity: 0, revenue: 0 }
      entry.quantity += it.quantity ?? 0
      entry.revenue += (it.unit_price ?? 0) * (it.quantity ?? 0)
      brandMap.set(brand, entry)
    }
  }
  const topBrands = [...brandMap.entries()]
    .map(([brand, v]) => ({ brand, ...v }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10)

  // --- Ledger ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ledgerRows = ((ordersRes.data ?? []) as any[]).map((o) => ({
    id: o.id,
    status: o.status,
    total_amount: Number(o.total_amount),
    advance_paid: Number(o.advance_paid),
    balance_due: Number(o.balance_due),
    created_at: o.created_at,
    patient_name: o.patients?.name ?? null,
  }))

  // --- Pending dues ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dueRows = ((duesRes.data ?? []) as any[]).map((o) => ({
    id: o.id,
    total_amount: Number(o.total_amount),
    advance_paid: Number(o.advance_paid),
    balance_due: Number(o.balance_due),
    created_at: o.created_at,
    patient_name: o.patients?.name ?? null,
    patient_phone: o.patients?.phone ?? null,
  }))

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Store admin
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
            Analytics
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Revenue, COGS, gross profit, and outstanding balances.
          </p>
        </div>

        {/* Date range filter */}
        <form action="/tenant/analytics" method="GET" className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="from" className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              From
            </label>
            <input
              id="from"
              name="from"
              type="date"
              defaultValue={fmt(from)}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="to" className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              To
            </label>
            <input
              id="to"
              name="to"
              type="date"
              defaultValue={fmt(to)}
              className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
          <button
            type="submit"
            className="h-8 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            Apply
          </button>
        </form>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ledger">Ledger</TabsTrigger>
          <TabsTrigger value="dues">Pending dues</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5">
          <RevenueReport
            stats={{
              revenue,
              cogs,
              profit,
              margin,
              ordersCount: delivered.length,
            }}
            topBrands={topBrands}
          />
        </TabsContent>

        <TabsContent value="ledger" className="mt-5">
          <Ledger orders={ledgerRows} />
        </TabsContent>

        <TabsContent value="dues" className="mt-5">
          <PendingDues dues={dueRows} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
