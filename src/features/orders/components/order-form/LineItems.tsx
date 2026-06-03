'use client'

import { Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { formatCurrency, type LineItem } from './types'

/**
 * Pure-presentational list of chosen items. Re-renders only when `items`
 * actually change — isolated from the patient and inventory search boxes.
 */
export default function LineItems({
  items,
  onQtyChange,
  onRemove,
}: {
  items: LineItem[]
  onQtyChange: (inventoryId: string, qty: number) => void
  onRemove: (inventoryId: string) => void
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
        No items yet. Search above or scan a barcode to add.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      {items.map((item) => (
        <div
          key={item.inventoryId}
          className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-0"
        >
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{item.label}</p>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(item.unitPrice)} × {item.quantity} ={' '}
              <span className="font-medium">
                {formatCurrency(item.unitPrice * item.quantity)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={item.maxStock}
              value={item.quantity}
              onChange={(e) => onQtyChange(item.inventoryId, Number(e.target.value))}
              className="h-7 w-16 text-center"
            />
            <button
              type="button"
              onClick={() => onRemove(item.inventoryId)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label="Remove"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
