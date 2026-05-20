import Link from 'next/link'
import { Receipt } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type LedgerRow = {
  id: string
  status: 'pending' | 'ready_for_pickup' | 'delivered'
  total_amount: number
  advance_paid: number
  balance_due: number
  created_at: string
  patient_name: string | null
}

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  ready_for_pickup: 'default',
  delivered: 'outline',
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  ready_for_pickup: 'Ready',
  delivered: 'Delivered',
}

export default function Ledger({ orders }: { orders: LedgerRow[] }) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
        <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Receipt className="h-5 w-5" />
        </span>
        <p className="font-display text-sm font-semibold tracking-tight text-foreground">
          No transactions yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Once you start creating orders, every transaction will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="py-3.5 text-xs uppercase tracking-wider text-muted-foreground">
              Date
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Patient
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
              Total
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
              Advance
            </TableHead>
            <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
              Balance
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((o) => (
            <TableRow key={o.id}>
              <TableCell className="text-muted-foreground">{formatDate(o.created_at)}</TableCell>
              <TableCell>
                <Link
                  href={`/tenant/orders/${o.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {o.patient_name ?? '—'}
                </Link>
              </TableCell>
              <TableCell className="text-right font-mono text-foreground">
                {formatCurrency(o.total_amount)}
              </TableCell>
              <TableCell className="text-right font-mono text-muted-foreground">
                {formatCurrency(o.advance_paid)}
              </TableCell>
              <TableCell
                className={`text-right font-mono ${o.balance_due > 0 ? 'text-destructive' : 'text-muted-foreground'}`}
              >
                {formatCurrency(o.balance_due)}
              </TableCell>
              <TableCell>
                <Badge variant={STATUS_VARIANT[o.status] ?? 'secondary'} className="text-xs">
                  {STATUS_LABEL[o.status]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
