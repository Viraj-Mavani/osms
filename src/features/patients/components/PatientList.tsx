import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type PatientRow = {
  id: string
  name: string
  phone: string
  age: number | null
  gender: string | null
  created_at: string
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function PatientList({ patients }: { patients: PatientRow[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="py-3.5 text-xs uppercase tracking-wider text-muted-foreground">
              Name
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Phone
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Age
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Gender
            </TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">
              Added
            </TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((p) => (
            <TableRow key={p.id} className="group">
              <TableCell>
                <Link
                  href={`/tenant/patients/${p.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {p.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">{p.phone}</TableCell>
              <TableCell className="text-muted-foreground">{p.age ?? '—'}</TableCell>
              <TableCell className="capitalize text-muted-foreground">
                {p.gender ?? '—'}
              </TableCell>
              <TableCell className="text-muted-foreground">{formatDate(p.created_at)}</TableCell>
              <TableCell>
                <Link
                  href={`/tenant/patients/${p.id}`}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-accent hover:text-accent-foreground"
                  aria-label="Open patient"
                >
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
