import Link from 'next/link'
import { Plus, Search, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import PatientList from '@/features/patients/components/PatientList'

export const metadata = { title: 'Patients — OSMS' }

type Props = { searchParams: Promise<{ q?: string }> }

export default async function PatientsPage({ searchParams }: Props) {
  const { q } = await searchParams
  const search = q?.trim() ?? ''

  const supabase = await createClient()
  let query = supabase
    .from('patients')
    .select('id, name, phone, age, gender, created_at')
    .order('created_at', { ascending: false })
    .limit(150)

  if (search) {
    query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%`)
  }

  const { data: patients } = await query

  return (
    <div className="p-8 md:p-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Workspace
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
            Patients
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage patient profiles, eye records, and order history.
          </p>
        </div>
        <Link href="/tenant/patients/new">
          <Button className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New patient
          </Button>
        </Link>
      </div>

      {/* Search bar */}
      <form action="/tenant/patients" method="GET" className="mb-5 flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={search}
            placeholder="Search by name or phone…"
            className="pl-8"
          />
        </div>
        {search && (
          <Link href="/tenant/patients">
            <Button type="button" variant="outline">
              Clear
            </Button>
          </Link>
        )}
      </form>

      {/* List */}
      {patients && patients.length > 0 ? (
        <PatientList patients={patients} />
      ) : (
        <div className="glass card-lift rounded-2xl p-10 text-center">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Users className="h-5 w-5" />
          </span>
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
            {search ? 'No patients match your search' : 'No patients yet'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {search
              ? 'Try a different name or phone number.'
              : 'Add your first patient to start tracking eye records and orders.'}
          </p>
          {!search && (
            <Link href="/tenant/patients/new" className="mt-5 inline-block">
              <Button className="gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Add your first patient
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
