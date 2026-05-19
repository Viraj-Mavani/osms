import { Eye } from 'lucide-react'

type EyeRecord = {
  id: string
  od_sph: number | null
  od_cyl: number | null
  od_axis: number | null
  od_add: number | null
  od_va: string | null
  od_spl: number | null
  od_dv: number | null
  od_nv: number | null
  os_sph: number | null
  os_cyl: number | null
  os_axis: number | null
  os_add: number | null
  os_va: string | null
  os_spl: number | null
  os_dv: number | null
  os_nv: number | null
  pd: number | null
  notes: string | null
  created_at: string
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function n(value: number | null) {
  return value === null || value === undefined ? '—' : value.toString()
}

function s(value: string | null) {
  return value === null || value === undefined || value === '' ? '—' : value
}

const COLS: Array<{ key: keyof EyeRecord | string; label: string; type: 'num' | 'str' }> = [
  { key: 'sph', label: 'SPH', type: 'num' },
  { key: 'cyl', label: 'CYL', type: 'num' },
  { key: 'axis', label: 'Axis', type: 'num' },
  { key: 'add', label: 'ADD', type: 'num' },
  { key: 'va', label: 'VA', type: 'str' },
  { key: 'spl', label: 'Spl', type: 'num' },
  { key: 'dv', label: 'D.V.', type: 'num' },
  { key: 'nv', label: 'N.V.', type: 'num' },
]

export default function EyeRecordCard({ record }: { record: EyeRecord }) {
  const od = (k: string) => (k === 'va'
    ? s(record[`od_${k}` as keyof EyeRecord] as string | null)
    : n(record[`od_${k}` as keyof EyeRecord] as number | null))
  const os = (k: string) => (k === 'va'
    ? s(record[`os_${k}` as keyof EyeRecord] as string | null)
    : n(record[`os_${k}` as keyof EyeRecord] as number | null))

  return (
    <div className="card-lift rounded-2xl border border-border bg-card p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Eye className="h-4 w-4" />
          </span>
          <div>
            <p className="font-medium text-foreground">Eye record</p>
            <p className="text-xs text-muted-foreground">{formatDate(record.created_at)}</p>
          </div>
        </div>
        {record.pd !== null && (
          <div className="rounded-lg border border-border bg-background px-3 py-1.5 text-right">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">PD</p>
            <p className="font-display text-sm font-semibold tracking-tight text-foreground">
              {record.pd} mm
            </p>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wider text-muted-foreground">
              <th className="w-12 py-2 text-left font-medium"></th>
              {COLS.map((c) => (
                <th key={c.key as string} className="px-2 py-2 text-left font-medium">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border">
              <td className="py-2 pr-2 text-xs font-semibold text-muted-foreground">OD</td>
              {COLS.map((c) => (
                <td key={c.key as string} className="px-2 py-2 font-mono text-foreground">
                  {od(c.key as string)}
                </td>
              ))}
            </tr>
            <tr className="border-t border-border">
              <td className="py-2 pr-2 text-xs font-semibold text-muted-foreground">OS</td>
              {COLS.map((c) => (
                <td key={c.key as string} className="px-2 py-2 font-mono text-foreground">
                  {os(c.key as string)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {record.notes && (
        <p className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Notes: </span>
          {record.notes}
        </p>
      )}
    </div>
  )
}
