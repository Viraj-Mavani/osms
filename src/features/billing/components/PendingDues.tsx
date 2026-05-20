import Link from 'next/link'
import { Phone, AlertCircle, CheckCircle2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type DueRow = {
  id: string
  total_amount: number
  advance_paid: number
  balance_due: number
  created_at: string
  patient_name: string | null
  patient_phone: string | null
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

export default function PendingDues({ dues }: { dues: DueRow[] }) {
  const total = dues.reduce((sum, d) => sum + d.balance_due, 0)

  if (dues.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
        <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" />
        </span>
        <p className="font-display text-sm font-semibold tracking-tight text-foreground">
          No pending dues
        </p>
        <p className="mt-1 text-xs text-muted-foreground">All customers are fully paid up.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card-lift rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <AlertCircle className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-destructive/80">
              Total outstanding
            </p>
            <p className="font-display text-2xl font-semibold tracking-tight text-destructive">
              {formatCurrency(total)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Across {dues.length} {dues.length === 1 ? 'order' : 'orders'}, sorted by largest balance first.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="py-3.5 text-xs uppercase tracking-wider text-muted-foreground">
                Patient
              </TableHead>
              <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
                Phone
              </TableHead>
              <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
                Order date
              </TableHead>
              <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
                Total
              </TableHead>
              <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
                Paid
              </TableHead>
              <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground">
                Balance
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dues.map((d) => (
              <TableRow key={d.id}>
                <TableCell>
                  <Link
                    href={`/tenant/orders/${d.id}`}
                    className="font-medium text-foreground hover:text-primary"
                  >
                    {d.patient_name ?? '—'}
                  </Link>
                </TableCell>
                <TableCell>
                  {d.patient_phone ? (
                    <a
                      href={`tel:${d.patient_phone}`}
                      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                    >
                      <Phone className="h-3 w-3" />
                      {d.patient_phone}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{formatDate(d.created_at)}</TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {formatCurrency(d.total_amount)}
                </TableCell>
                <TableCell className="text-right font-mono text-muted-foreground">
                  {formatCurrency(d.advance_paid)}
                </TableCell>
                <TableCell className="text-right font-mono font-medium text-destructive">
                  {formatCurrency(d.balance_due)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
