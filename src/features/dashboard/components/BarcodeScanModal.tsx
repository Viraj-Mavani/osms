'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ScanBarcode, CheckCircle2, XCircle, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useBarcode } from '@/hooks/useBarcode'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

type Match = {
  id: string
  sku: string
  brand: string | null
  model_name: string | null
  stock_qty: number
  selling_price: number
} | null

export default function BarcodeScanModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [match, setMatch] = useState<Match>(null)
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(false)

  // Reset state when closing — handled inline rather than via an effect.
  const close = () => {
    setCode('')
    setMatch(null)
    setNotFound(false)
    onClose()
  }

  const lookup = async (codeToLookup: string) => {
    if (!codeToLookup) return
    setLoading(true)
    setMatch(null)
    setNotFound(false)
    const supabase = createClient()
    const { data } = await supabase
      .from('inventory')
      .select('id, sku, brand, model_name, stock_qty, selling_price')
      .or(`barcode.eq.${codeToLookup},sku.eq.${codeToLookup}`)
      .limit(1)
      .maybeSingle()
    setLoading(false)
    if (data) {
      setMatch(data)
    } else {
      setNotFound(true)
    }
  }

  useBarcode({
    paused: !open,
    onScan: (scanned) => {
      setCode(scanned)
      void lookup(scanned)
    },
  })

  // Escape closes
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
      />

      {/* Dialog */}
      <div className="glass animate-fade-up relative w-full max-w-md rounded-2xl p-6">
        <button
          type="button"
          onClick={close}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ScanBarcode className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
              Scan or enter a code
            </h3>
            <p className="text-xs text-muted-foreground">
              Point your scanner anywhere on the page — we&rsquo;ll catch it.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void lookup(code.trim())
          }}
          className="flex gap-2"
        >
          <Input
            data-barcode-target
            autoFocus
            placeholder="SKU or barcode…"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="font-mono"
          />
          <Button type="submit" disabled={loading || !code.trim()}>
            {loading ? 'Looking…' : 'Lookup'}
          </Button>
        </form>

        <div className="mt-4">
          {notFound && (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div className="text-xs">
                <p className="font-medium text-destructive">No matching item</p>
                <p className="mt-0.5 text-destructive/80">
                  Nothing in inventory matches <span className="font-mono">{code}</span>.
                </p>
              </div>
            </div>
          )}

          {match && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {match.brand ?? '—'} <span className="text-muted-foreground">{match.model_name}</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{match.sku}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Stock: <span className="font-medium text-foreground">{match.stock_qty}</span> · Price:{' '}
                    <span className="font-medium text-foreground">
                      ₹ {match.selling_price.toLocaleString('en-IN')}
                    </span>
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  href={`/tenant/inventory/${match.id}/edit`}
                  onClick={close}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                >
                  Edit item
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    close()
                    router.push('/tenant/orders/new')
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                >
                  Add to new order
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
