import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth'
import OrderForm from '@/features/orders/components/OrderForm'

export const metadata = { title: 'New Order — OSMS' }

export default async function NewOrderPage() {
  // Cached: the tenant_id was already resolved by the layout/sidebar this request.
  const profile = await getCurrentProfile()
  if (!profile?.tenant_id) redirect('/onboarding')

  const supabase = await createClient()
  const [patientsRes, inventoryRes] = await Promise.all([
    supabase
      .from('patients')
      .select('id, name, phone')
      .order('created_at', { ascending: false })
      .limit(500),
    supabase
      .from('inventory')
      .select('id, sku, barcode, brand, model_name, selling_price, stock_qty')
      .gt('stock_qty', 0)
      .order('created_at', { ascending: false })
      .limit(1000),
  ])

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 max-w-5xl">
        <Link
          href="/tenant/orders"
          className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to orders
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
          New order
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Pick a patient, scan or search inventory, and capture the advance.
          Balance is calculated automatically.
        </p>
      </div>

      <div className="max-w-5xl">
        <OrderForm
          tenantId={profile.tenant_id}
          patients={patientsRes.data ?? []}
          inventory={inventoryRes.data ?? []}
        />
      </div>
    </div>
  )
}
