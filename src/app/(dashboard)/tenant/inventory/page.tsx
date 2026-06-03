import Link from 'next/link'
import { Plus, Package } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import InventoryList from '@/features/inventory/components/InventoryList'
import InventoryFilters from '@/features/inventory/components/InventoryFilters'
import type { InventoryItemType } from '@/types/database'

export const metadata = { title: 'Inventory — OSMS' }


type Props = {
  searchParams: Promise<{ q?: string; type?: string; stock?: string }>
}

export default async function InventoryPage({ searchParams }: Props) {
  const sp = await searchParams
  const q = sp.q?.trim() ?? ''
  const type = (sp.type ?? '') as '' | InventoryItemType
  const stockFilter = sp.stock ?? '' // '', 'low', 'out'

  const supabase = await createClient()
  let query = supabase
    .from('inventory')
    .select('id, sku, barcode, item_type, brand, model_name, cost_price, selling_price, stock_qty, min_alert_qty, created_at')
    .order('created_at', { ascending: false })

  if (q) query = query.or(`brand.ilike.%${q}%,model_name.ilike.%${q}%,sku.ilike.%${q}%,barcode.ilike.%${q}%`)
  if (type) query = query.eq('item_type', type)
  if (stockFilter === 'out') query = query.eq('stock_qty', 0)
  // The "low" view never includes out-of-stock items, so exclude them at the DB
  // level. This trims the payload and keeps the 200-row window filled with real
  // low-stock candidates. The `stock_qty <= min_alert_qty` half is a column-to-
  // column comparison PostgREST can't express, so it stays in memory below.
  if (stockFilter === 'low') query = query.gt('stock_qty', 0)
  query = query.limit(200)

  const { data: items } = await query
  const filtered = stockFilter === 'low' && items
    ? items.filter((i) => i.stock_qty <= i.min_alert_qty)
    : items ?? []

  return (
    <div className="p-8 md:p-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
            Inventory
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Frames, lenses, and accessories. Auto-generated SKUs & barcodes for the thermal printer.
          </p>
        </div>
        <Link href="/tenant/inventory/new">
          <Button className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New item
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <InventoryFilters initialQ={q} initialType={type} initialStock={stockFilter} />

      {filtered.length > 0 ? (
        <InventoryList items={filtered} />
      ) : (
        <div className="glass card-lift rounded-2xl p-10 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Package className="h-5 w-5" />
          </span>
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
            {q || type || stockFilter ? 'No items match these filters' : 'No inventory yet'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {q || type || stockFilter
              ? 'Try clearing some filters.'
              : 'Add your first frame, lens, or accessory to start tracking stock.'}
          </p>
          {!q && !type && !stockFilter && (
            <Link href="/tenant/inventory/new" className="mt-5 inline-block">
              <Button className="gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Add your first item
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
