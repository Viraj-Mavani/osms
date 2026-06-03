import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth'
import EyeRecordForm from '@/features/patients/components/EyeRecordForm'

export const metadata = { title: 'New Eye Record — OSMS' }

type Props = { params: Promise<{ id: string }> }

export default async function NewEyeRecordPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  // Profile guard (cached) and patient fetch run in parallel — no waterfall.
  const [profile, patientRes] = await Promise.all([
    getCurrentProfile(),
    supabase.from('patients').select('id, name').eq('id', id).single(),
  ])

  if (!profile?.tenant_id) redirect('/onboarding')

  const patient = patientRes.data
  if (!patient) notFound()

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 max-w-3xl">
        <Link
          href={`/tenant/patients/${patient.id}`}
          className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to {patient.name}
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
          New eye record
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Capture the prescription for both eyes. Leave fields blank if not measured.
        </p>
      </div>

      <div className="glass max-w-3xl rounded-2xl p-7">
        <EyeRecordForm
          tenantId={profile.tenant_id}
          patientId={patient.id}
          recordedBy={profile.id}
        />
      </div>
    </div>
  )
}
