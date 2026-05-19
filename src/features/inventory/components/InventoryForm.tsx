'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ScanBarcode, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { generateSku, generateBarcode } from '@/features/inventory/lib/sku'
import type { InventoryItemType } from '@/types/database'

const TYPE_OPTIONS: { value: InventoryItemType; label: string }[] = [
  { value: 'frame', label: 'Frame' },
  { value: 'lens', label: 'Lens' },
  { value: 'contact_lens', label: 'Contact lens' },
  { value: 'accessory', label: 'Accessory' },
]

type InitialValues = {
  id?: string
  sku: string
  barcode: string | null
  item_type: InventoryItemType
  brand: string | null
  model_name: string | null
  cost_price: number
  selling_price: number
  stock_qty: number
  min_alert_qty: number
}

export default function InventoryForm({
  tenantId,
  mode,
  initial,
}: {
  tenantId: string
  mode: 'create' | 'edit'
  initial?: InitialValues
}) {
  const router = useRouter()

  const [itemType, setItemType] = useState<InventoryItemType>(initial?.item_type ?? 'frame')
  const [brand, setBrand] = useState(initial?.brand ?? '')
  const [modelName, setModelName] = useState(initial?.model_name ?? '')
  const [costPrice, setCostPrice] = useState(initial?.cost_price?.toString() ?? '')
  const [sellingPrice, setSellingPrice] = useState(initial?.selling_price?.toString() ?? '')
  const [stockQty, setStockQty] = useState(initial?.stock_qty?.toString() ?? '0')
  const [minAlertQty, setMinAlertQty] = useState(initial?.min_alert_qty?.toString() ?? '5')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // SKU + barcode are auto-generated for new items, read-only for edits.
  const [sku, setSku] = useState(initial?.sku ?? '')
  const [barcode, setBarcode] = useState(initial?.barcode ?? '')

  // Generate on demand for new items
  const ensureCodes = () => {
    if (mode === 'edit') return { sku, barcode }
    const finalSku = sku || generateSku(itemType, brand)
    const finalBarcode = barcode || generateBarcode()
    setSku(finalSku)
    setBarcode(finalBarcode)
    return { sku: finalSku, barcode: finalBarcode }
  }

  const regenerate = () => {
    setSku(generateSku(itemType, brand))
    setBarcode(generateBarcode())
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { sku: finalSku, barcode: finalBarcode } = ensureCodes()

    const payload = {
      item_type: itemType,
      brand: brand.trim() || null,
      model_name: modelName.trim() || null,
      cost_price: Number(costPrice) || 0,
      selling_price: Number(sellingPrice) || 0,
      stock_qty: Number(stockQty) || 0,
      min_alert_qty: Number(minAlertQty) || 0,
    }

    if (mode === 'create') {
      const { error: insertError } = await supabase.from('inventory').insert({
        tenant_id: tenantId,
        sku: finalSku,
        barcode: finalBarcode,
        ...payload,
      })
      if (insertError) {
        setError(
          insertError.code === '23505'
            ? 'An item with this SKU already exists. Try regenerating the SKU.'
            : insertError.message,
        )
        setLoading(false)
        return
      }
    } else if (initial?.id) {
      const { error: updateError } = await supabase
        .from('inventory')
        .update(payload)
        .eq('id', initial.id)
      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    }

    router.push('/tenant/inventory')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {/* Identification */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="itemType">Item type *</Label>
          <select
            id="itemType"
            value={itemType}
            onChange={(e) => setItemType(e.target.value as InventoryItemType)}
            disabled={mode === 'edit'}
            className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="brand">Brand</Label>
          <Input
            id="brand"
            type="text"
            placeholder="Ray-Ban / Oakley / Essilor"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="modelName">Model / variant</Label>
          <Input
            id="modelName"
            type="text"
            placeholder="Aviator Classic"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
          />
        </div>
      </div>

      {/* SKU + Barcode (auto-generated) */}
      <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ScanBarcode className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium text-foreground">SKU & Barcode</p>
          </div>
          {mode === 'create' && (
            <Button type="button" variant="ghost" size="sm" onClick={regenerate} className="gap-1">
              <Sparkles className="h-3 w-3" />
              Regenerate
            </Button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <Label htmlFor="sku" className="text-xs text-muted-foreground">SKU</Label>
            <Input
              id="sku"
              readOnly
              value={sku || '(auto on save)'}
              className="font-mono bg-card/60"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="barcode" className="text-xs text-muted-foreground">Barcode</Label>
            <Input
              id="barcode"
              readOnly
              value={barcode || '(auto on save)'}
              className="font-mono bg-card/60"
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Codes are generated automatically and printable on standard thermal printers.
        </p>
      </div>

      {/* Pricing & stock */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="costPrice">Cost price (₹) *</Label>
          <Input
            id="costPrice"
            type="number"
            step="0.01"
            min={0}
            required
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sellingPrice">Selling price (₹) *</Label>
          <Input
            id="sellingPrice"
            type="number"
            step="0.01"
            min={0}
            required
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="stockQty">Stock quantity</Label>
          <Input
            id="stockQty"
            type="number"
            min={0}
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="minAlertQty">Low-stock threshold</Label>
          <Input
            id="minAlertQty"
            type="number"
            min={0}
            value={minAlertQty}
            onChange={(e) => setMinAlertQty(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/tenant/inventory')}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving…' : mode === 'create' ? 'Create item' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}
