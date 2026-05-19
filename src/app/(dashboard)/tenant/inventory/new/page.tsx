import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import InventoryForm from '@/features/inventory/components/InventoryForm'

export const metadata = { title: 'New Inventory Item — OSMS' }

export default async function NewInventoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user!.id)
    .single()

  if (!profile?.tenant_id) redirect('/onboarding')

  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 max-w-3xl">
        <Link
          href="/tenant/inventory"
          className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to inventory
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
          New inventory item
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          SKU and barcode are auto-generated. Adjust them later if needed.
        </p>
      </div>

      <div className="glass max-w-3xl rounded-2xl p-7">
        <InventoryForm tenantId={profile.tenant_id} mode="create" />
      </div>
    </div>
  )
}
