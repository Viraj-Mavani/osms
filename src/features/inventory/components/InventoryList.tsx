import Link from 'next/link'
import { ChevronRight, AlertTriangle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { InventoryItemType } from '@/types/database'

type InventoryRow = {
  id: string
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

const TYPE_LABELS: Record<InventoryItemType, string> = {
  frame: 'Frame',
  lens: 'Lens',
  contact_lens: 'Contact Lens',
  accessory: 'Accessory',
}

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function InventoryList({ items }: { items: InventoryRow[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="py-3.5 text-xs uppercase tracking-wider text-muted-foreground">
              Item
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Type
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              SKU / Barcode
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
              Cost
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
              Sell
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
              Stock
            </TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((i) => {
            const isOut = i.stock_qty === 0
            const isLow = !isOut && i.stock_qty <= i.min_alert_qty
            return (
              <TableRow
                key={i.id}
                className={cn(
                  'group',
                  isOut && 'bg-destructive/[0.04]',
                  isLow && 'bg-amber-500/[0.06]',
                )}
              >
                <TableCell>
                  <Link
                    href={`/tenant/inventory/${i.id}/edit`}
                    className="font-medium text-foreground hover:text-primary"
                  >
                    {i.brand ?? '—'}{' '}
                    <span className="text-muted-foreground">{i.model_name ?? ''}</span>
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {TYPE_LABELS[i.item_type]}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  <div>{i.sku}</div>
                  <div className="text-[10px] opacity-70">{i.barcode}</div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {formatCurrency(i.cost_price)}
                </TableCell>
                <TableCell className="text-right text-foreground">
                  {formatCurrency(i.selling_price)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {isOut && <XCircle className="h-3.5 w-3.5 text-destructive" />}
                    {isLow && <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />}
                    <span
                      className={cn(
                        'font-medium',
                        isOut && 'text-destructive',
                        isLow && 'text-amber-700',
                      )}
                    >
                      {i.stock_qty}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Link
                    href={`/tenant/inventory/${i.id}/edit`}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-accent hover:text-accent-foreground"
                    aria-label="Edit item"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
