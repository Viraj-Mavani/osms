'use client'

import { useOptimistic, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Package2, Clock3, CheckCircle2, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'

type OrderRow = {
  id: string
  status: 'pending' | 'ready_for_pickup' | 'delivered'
  total_amount: number
  advance_paid: number
  balance_due: number
  created_at: string
  patients: { id: string; name: string; phone: string } | null
  order_items: { id: string }[]
}

const COLUMNS: {
  key: OrderRow['status']
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  next: OrderRow['status'] | null
  nextLabel: string | null
}[] = [
  { key: 'pending', title: 'Pending', description: 'In the lab', icon: Clock3, next: 'ready_for_pickup', nextLabel: 'Mark ready' },
  { key: 'ready_for_pickup', title: 'Ready for Pickup', description: 'Waiting for customer', icon: Package2, next: 'delivered', nextLabel: 'Mark delivered' },
  { key: 'delivered', title: 'Delivered', description: 'Completed', icon: CheckCircle2, next: null, nextLabel: null },
]

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function OrderKanban({ orders }: { orders: OrderRow[] }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // The card moves columns the instant the button is clicked; the DB write and
  // server re-render happen in the background. If the write fails, router.refresh()
  // re-reads the true state and the optimistic move is discarded automatically.
  const [optimisticOrders, moveOrder] = useOptimistic(
    orders,
    (state, update: { id: string; status: OrderRow['status'] }) =>
      state.map((o) => (o.id === update.id ? { ...o, status: update.status } : o)),
  )

  const advance = (orderId: string, nextStatus: OrderRow['status']) => {
    setError(null)
    startTransition(async () => {
      moveOrder({ id: orderId, status: nextStatus })
      const supabase = createClient()
      const { error: updateErr } = await supabase
        .from('orders')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId)
      if (updateErr) setError('Could not update the order. Please try again.')
      router.refresh()
    })
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {error && (
        <div className="md:col-span-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}
      {COLUMNS.map((col) => {
        const colOrders = optimisticOrders.filter((o) => o.status === col.key)
        const Icon = col.icon
        return (
          <div
            key={col.key}
            className="flex flex-col rounded-2xl border border-border bg-card/60 p-3"
          >
            <div className="mb-3 flex items-center justify-between px-2 pt-1">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold tracking-tight text-foreground">
                    {col.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{col.description}</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-xs">
                {colOrders.length}
              </Badge>
            </div>

            <div className="flex flex-col gap-2.5">
              {colOrders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                  Nothing here yet
                </p>
              ) : (
                colOrders.map((order) => (
                  <article
                    key={order.id}
                    className="card-lift rounded-xl border border-border bg-card p-4"
                  >
                    <Link href={`/tenant/orders/${order.id}`} className="block">
                      <p className="truncate text-sm font-medium text-foreground">
                        {order.patients?.name ?? 'Unknown patient'}
                      </p>
                      {order.patients?.phone && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {order.patients.phone}
                        </p>
                      )}

                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Total
                          </p>
                          <p className="font-mono text-foreground">
                            {formatCurrency(order.total_amount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Balance
                          </p>
                          <p className={`font-mono ${order.balance_due > 0 ? 'text-destructive' : 'text-foreground'}`}>
                            {formatCurrency(order.balance_due)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Items
                          </p>
                          <p className="font-mono text-foreground">{order.order_items.length}</p>
                        </div>
                      </div>

                      <p className="mt-2 text-[10px] text-muted-foreground">
                        Placed {formatDate(order.created_at)}
                      </p>
                    </Link>

                    {col.next && (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => advance(order.id, col.next!)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
                      >
                        {col.nextLabel}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
