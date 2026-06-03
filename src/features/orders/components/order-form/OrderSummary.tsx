'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCurrency } from './types'

/**
 * Sticky summary panel. Owns nothing but the advance input is controlled by the
 * parent (the submit handler needs its value). The submit button stays
 * `type="submit"` so the parent <form> handles creation.
 */
export default function OrderSummary({
  itemCount,
  total,
  balance,
  advancePaid,
  onAdvanceChange,
  canSubmit,
  loading,
}: {
  itemCount: number
  total: number
  balance: number
  advancePaid: string
  onAdvanceChange: (value: string) => void
  canSubmit: boolean
  loading: boolean
}) {
  return (
    <aside>
      <div className="glass card-lift sticky top-8 rounded-2xl p-5">
        <h2 className="font-display mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Summary
        </h2>

        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Items</dt>
            <dd className="font-medium text-foreground">{itemCount}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Total</dt>
            <dd className="font-mono font-medium text-foreground">{formatCurrency(total)}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-col gap-1.5 border-t border-border pt-4">
          <Label htmlFor="advance">Advance paid (₹)</Label>
          <Input
            id="advance"
            type="number"
            step="0.01"
            min={0}
            max={total}
            value={advancePaid}
            onChange={(e) => onAdvanceChange(e.target.value)}
          />
        </div>

        <div className="mt-4 rounded-xl bg-accent p-3">
          <p className="text-[10px] uppercase tracking-wider text-accent-foreground/70">
            Balance due
          </p>
          <p className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {formatCurrency(balance)}
          </p>
        </div>

        <Button type="submit" disabled={!canSubmit} className="mt-4 w-full gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          {loading ? 'Creating order…' : 'Create order'}
        </Button>
      </div>
    </aside>
  )
}
