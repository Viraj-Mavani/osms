'use client'

import { useState } from 'react'
import Link from 'next/link'
import { UserPlus, FilePlus, ScanBarcode } from 'lucide-react'
import BarcodeScanModal from '@/features/dashboard/components/BarcodeScanModal'

export default function QuickActions() {
  const [scanOpen, setScanOpen] = useState(false)

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/tenant/patients/new"
          className="card-lift group flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <UserPlus className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">New patient</p>
            <p className="text-xs text-muted-foreground">Capture profile</p>
          </div>
        </Link>

        <Link
          href="/tenant/orders/new"
          className="card-lift group flex items-center gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <FilePlus className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">New order</p>
            <p className="text-xs text-muted-foreground">Estimate & sell</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setScanOpen(true)}
          className="card-lift group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ScanBarcode className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">Scan barcode</p>
            <p className="text-xs text-muted-foreground">Lookup item</p>
          </div>
        </button>
      </div>

      <BarcodeScanModal open={scanOpen} onClose={() => setScanOpen(false)} />
    </>
  )
}
