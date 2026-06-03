import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { getCurrentProfile } from '@/lib/auth'
import PatientForm from '@/features/patients/components/PatientForm'

export const metadata = { title: 'New Patient — OSMS' }

export default async function NewPatientPage() {
  // Cached: shared with the layout/sidebar render this request.
  const profile = await getCurrentProfile()
  if (!profile?.tenant_id) redirect('/onboarding')

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 max-w-2xl">
        <Link
          href="/tenant/patients"
          className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to patients
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
          New patient
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Capture the basic profile. You can add eye records and orders afterward.
        </p>
      </div>

      <div className="glass max-w-2xl rounded-2xl p-7">
        <PatientForm tenantId={profile.tenant_id} />
      </div>
    </div>
  )
}
