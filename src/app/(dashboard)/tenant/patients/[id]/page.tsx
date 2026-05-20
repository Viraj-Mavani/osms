import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ChevronLeft,
  Phone,
  User,
  Calendar,
  ShoppingCart,
  Eye,
  Plus,
  ClipboardList,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import EyeRecordCard from '@/features/patients/components/EyeRecordCard'

type Props = { params: Promise<{ id: string }> }

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  ready_for_pickup: 'default',
  delivered: 'outline',
}

export default async function PatientProfilePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: patient } = await supabase
    .from('patients')
    .select('id, name, phone, age, gender, created_at')
    .eq('id', id)
    .single()

  if (!patient) notFound()

  const [eyeRecordsRes, ordersRes] = await Promise.all([
    supabase
      .from('eye_records')
      .select('id, od_sph, od_cyl, od_axis, od_add, od_va, od_spl, od_dv, od_nv, os_sph, os_cyl, os_axis, os_add, os_va, os_spl, os_dv, os_nv, pd, notes, created_at')
      .eq('patient_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('id, status, total_amount, advance_paid, balance_due, created_at')
      .eq('patient_id', id)
      .order('created_at', { ascending: false }),
  ])

  const eyeRecords = eyeRecordsRes.data ?? []
  const orders = ordersRes.data ?? []

  // Merge into a single timeline (sorted desc by created_at)
  type TimelineItem =
    | { kind: 'rx'; created_at: string; data: (typeof eyeRecords)[number] }
    | { kind: 'order'; created_at: string; data: (typeof orders)[number] }

  const timeline: TimelineItem[] = [
    ...eyeRecords.map((r) => ({ kind: 'rx' as const, created_at: r.created_at, data: r })),
    ...orders.map((o) => ({ kind: 'order' as const, created_at: o.created_at, data: o })),
  ].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))

  return (
    <div className="p-8 md:p-10">
      <Link
        href="/tenant/patients"
        className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3 w-3" />
        Back to patients
      </Link>

      {/* Patient header card */}
      <div className="glass card-lift mb-8 flex flex-col gap-5 rounded-2xl p-7 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-5">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <User className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              {patient.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {patient.phone}
              </span>
              {patient.age && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {patient.age} yrs
                </span>
              )}
              {patient.gender && (
                <span className="capitalize">{patient.gender}</span>
              )}
              <span className="text-xs">Added {formatDate(patient.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/tenant/patients/${patient.id}/records/new`}>
            <Button className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              New eye record
            </Button>
          </Link>
        </div>
      </div>

      {/* Timeline */}
      <h2 className="font-display mb-4 text-lg font-semibold tracking-tight text-foreground">
        History
      </h2>

      {timeline.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <ClipboardList className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-foreground">No history yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add an eye record to begin this patient&rsquo;s timeline.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {timeline.map((item) => {
            if (item.kind === 'rx') {
              return <EyeRecordCard key={`rx-${item.data.id}`} record={item.data} />
            }
            return (
              <div
                key={`o-${item.data.id}`}
                className="card-lift rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <ShoppingCart className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-medium text-foreground">
                        Order {formatCurrency(item.data.total_amount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Advance {formatCurrency(item.data.advance_paid)} · Balance{' '}
                        {formatCurrency(item.data.balance_due)} · {formatDate(item.data.created_at)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={STATUS_VARIANT[item.data.status] ?? 'secondary'} className="capitalize">
                    {item.data.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
