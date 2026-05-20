import Link from 'next/link'
import { Plus, Search, Package } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import InventoryList from '@/features/inventory/components/InventoryList'
import type { InventoryItemType } from '@/types/database'

export const metadata = { title: 'Inventory — OSMS' }

const TYPE_OPTIONS: { value: '' | InventoryItemType; label: string }[] = [
  { value: '', label: 'All types' },
  { value: 'frame', label: 'Frames' },
  { value: 'lens', label: 'Lenses' },
  { value: 'contact_lens', label: 'Contact lenses' },
  { value: 'accessory', label: 'Accessories' },
]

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
  query = query.limit(200)

  const { data: items } = await query
  const filtered = stockFilter === 'low' && items
    ? items.filter((i) => i.stock_qty <= i.min_alert_qty && i.stock_qty > 0)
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
      <form action="/tenant/inventory" method="GET" className="mb-5 flex flex-wrap gap-2">
        <div className="relative min-w-[16rem] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Brand, model, SKU, or barcode…"
            className="pl-8"
          />
        </div>
        <select
          name="type"
          defaultValue={type}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select
          name="stock"
          defaultValue={stockFilter}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Any stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
        <Button type="submit" variant="outline">Filter</Button>
        {(q || type || stockFilter) && (
          <Link href="/tenant/inventory">
            <Button type="button" variant="ghost">Clear</Button>
          </Link>
        )}
      </form>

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
