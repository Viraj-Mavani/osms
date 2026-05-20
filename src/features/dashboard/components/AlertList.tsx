import Link from 'next/link'
import { AlertTriangle, Clock3, CreditCard, ArrowRight, ShieldCheck } from 'lucide-react'

type LowStockItem = {
  id: string
  brand: string | null
  model_name: string | null
  stock_qty: number
  min_alert_qty: number
}

type OverdueOrder = {
  id: string
  patient_name: string | null
  total_amount: number
  updated_at: string
  days: number
}

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export default function AlertList({
  lowStock,
  overduePickups,
  subscriptionPastDue,
}: {
  lowStock: LowStockItem[]
  overduePickups: OverdueOrder[]
  subscriptionPastDue: boolean
}) {
  const hasAlerts = lowStock.length > 0 || overduePickups.length > 0 || subscriptionPastDue

  if (!hasAlerts) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
        <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <p className="font-display text-sm font-semibold tracking-tight text-foreground">
          All clear
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          No low-stock items, overdue pickups, or billing issues.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {subscriptionPastDue && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <CreditCard className="h-4 w-4" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">Subscription past due</p>
            <p className="mt-0.5 text-xs text-destructive/80">
              Update your payment to keep premium features active.
            </p>
          </div>
        </div>
      )}

      {lowStock.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.05] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <p className="text-sm font-medium text-foreground">
                {lowStock.length} low-stock {lowStock.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            <Link
              href="/tenant/inventory?stock=low"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-1.5">
            {lowStock.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-xs"
              >
                <Link
                  href={`/tenant/inventory/${it.id}/edit`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {it.brand ?? '—'} {it.model_name ?? ''}
                </Link>
                <span className="font-mono text-amber-700">
                  {it.stock_qty} left · alert at {it.min_alert_qty}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {overduePickups.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Clock3 className="h-4 w-4" />
              </span>
              <p className="text-sm font-medium text-foreground">
                {overduePickups.length} overdue {overduePickups.length === 1 ? 'pickup' : 'pickups'}
              </p>
            </div>
            <Link
              href="/tenant/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary"
            >
              View kanban
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-1.5">
            {overduePickups.map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-xs"
              >
                <Link
                  href={`/tenant/orders/${o.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {o.patient_name ?? '—'} · {formatCurrency(o.total_amount)}
                </Link>
                <span className="font-mono text-muted-foreground">
                  {o.days} {o.days === 1 ? 'day' : 'days'} ready
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
