'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useBarcode } from '@/hooks/useBarcode'
import { formatCurrency, type InventoryItem } from './types'

/**
 * Owns the inventory search box, scan-feedback flash, and the barcode listener
 * locally. Typing or scanning here never re-renders the line items table or
 * the order summary — only matched additions flow up through `onAdd`.
 */
export default function ItemSearch({
  inventory,
  onAdd,
}: {
  inventory: InventoryItem[]
  onAdd: (inv: InventoryItem, qty?: number) => void
}) {
  const [itemQuery, setItemQuery] = useState('')
  const [scanFlash, setScanFlash] = useState<string | null>(null)

  const q = itemQuery.trim().toLowerCase()
  const filteredInventory = !q
    ? ([] as InventoryItem[])
    : inventory
        .filter((i) =>
          [i.brand, i.model_name, i.sku, i.barcode].some((v) => v?.toLowerCase().includes(q)),
        )
        .slice(0, 6)

  useBarcode({
    onScan: (code) => {
      const match = inventory.find((i) => i.barcode === code || i.sku === code)
      if (match) {
        onAdd(match, 1)
        setScanFlash(`Added ${match.brand ?? 'item'} ${match.model_name ?? ''}`.trim())
        setTimeout(() => setScanFlash(null), 1800)
      } else {
        setScanFlash(`No item matches "${code}"`)
        setTimeout(() => setScanFlash(null), 2200)
      }
    },
  })

  return (
    <>
      {scanFlash && (
        <p className="mb-3 rounded-md bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
          {scanFlash}
        </p>
      )}

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Type to search inventory, or scan a barcode…"
          value={itemQuery}
          onChange={(e) => setItemQuery(e.target.value)}
          className="pl-8"
        />
      </div>

      {filteredInventory.length > 0 && (
        <div className="mb-3 overflow-hidden rounded-xl border border-border">
          {filteredInventory.map((inv) => (
            <button
              key={inv.id}
              type="button"
              onClick={() => {
                onAdd(inv)
                setItemQuery('')
              }}
              className="flex w-full items-center justify-between border-b border-border px-3 py-2 text-left text-sm last:border-0 hover:bg-accent"
            >
              <div>
                <p className="font-medium text-foreground">
                  {inv.brand ?? '—'}{' '}
                  <span className="text-muted-foreground">{inv.model_name}</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {inv.sku} · stock {inv.stock_qty}
                </p>
              </div>
              <span className="font-mono text-xs">{formatCurrency(inv.selling_price)}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
