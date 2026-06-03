import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth'
import InventoryForm from '@/features/inventory/components/InventoryForm'

export const metadata = { title: 'Edit Inventory Item — OSMS' }

type Props = { params: Promise<{ id: string }> }

export default async function EditInventoryPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  // Profile guard (cached) and item fetch run in parallel — no waterfall.
  const [profile, itemRes] = await Promise.all([
    getCurrentProfile(),
    supabase
      .from('inventory')
      .select('id, sku, barcode, item_type, brand, model_name, cost_price, selling_price, stock_qty, min_alert_qty')
      .eq('id', id)
      .single(),
  ])

  if (!profile?.tenant_id) redirect('/onboarding')

  const item = itemRes.data
  if (!item) notFound()

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 max-w-3xl">
        <Link
          href="/tenant/inventory"
          className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to inventory
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
          Edit item
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {item.brand} {item.model_name && `· ${item.model_name}`} · SKU {item.sku}
        </p>
      </div>

      <div className="glass max-w-3xl rounded-2xl p-7">
        <InventoryForm tenantId={profile.tenant_id} mode="edit" initial={item} />
      </div>
    </div>
  )
}
