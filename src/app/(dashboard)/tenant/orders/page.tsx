import Link from 'next/link'
import { Plus, ShoppingCart } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import OrderKanban from '@/features/orders/components/OrderKanban'

export const metadata = { title: 'Orders — OSMS' }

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

export default async function OrdersPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      id, status, total_amount, advance_paid, balance_due, created_at,
      patients ( id, name, phone ),
      order_items ( id )
    `)
    .order('created_at', { ascending: false })
    .limit(200)

  const list = ((orders ?? []) as unknown) as OrderRow[]
  const isEmpty = list.length === 0

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
            Orders
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Track every estimate from the lab through delivery in real time.
          </p>
        </div>
        <Link href="/tenant/orders/new">
          <Button className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New order
          </Button>
        </Link>
      </div>

      {isEmpty ? (
        <div className="glass card-lift rounded-2xl p-10 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <ShoppingCart className="h-5 w-5" />
          </span>
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
            No orders yet
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create an estimate for a patient to start the lifecycle.
          </p>
          <Link href="/tenant/orders/new" className="mt-5 inline-block">
            <Button className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              New order
            </Button>
          </Link>
        </div>
      ) : (
        <OrderKanban orders={list} />
      )}
    </div>
  )
}
