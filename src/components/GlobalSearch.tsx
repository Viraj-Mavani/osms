'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  User,
  Package,
  ShoppingCart,
} from 'lucide-react'
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command'
import { useBarcode } from '@/hooks/useBarcode'

type PatientHit = { id: string; name: string; phone: string }
type InventoryHit = {
  id: string
  sku: string
  barcode: string | null
  brand: string | null
  model_name: string | null
  stock_qty: number
}
type OrderHit = {
  id: string
  status: string
  total_amount: number
  balance_due: number
  created_at: string
  patient_name: string | null
}

type Results = {
  patients: PatientHit[]
  inventory: InventoryHit[]
  orders: OrderHit[]
}

const EMPTY: Results = { patients: [], inventory: [], orders: [] }

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export default function GlobalSearch() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Results>(EMPTY)
  const [loading, setLoading] = useState(false)

  // Ctrl+K / ⌘K toggles the palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

// Debounced search — state changes happen inside async callbacks/timers
  // (not synchronously in the effect body) to avoid render-cascading.
  useEffect(() => {
    if (!open) return
    const q = query.trim()
    if (!q) {
      const id = setTimeout(() => setResults(EMPTY), 0)
      return () => clearTimeout(id)
    }
    const controller = new AbortController()
    const loadTimer = setTimeout(() => setLoading(true), 0)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        })
        if (res.ok) {
          const data = (await res.json()) as Results
          setResults(data)
        }
      } catch {
        // Aborted or network error — ignore.
      } finally {
        setLoading(false)
      }
    }, 200)
    return () => {
      controller.abort()
      clearTimeout(timer)
      clearTimeout(loadTimer)
    }
  }, [query, open])

  // Active only while the palette is open — does not open it on scan.
  useBarcode({
    paused: !open,
    onScan: (code) => setQuery(code),
  })

  const handleOpenChange = (value: boolean) => {
    setOpen(value)
    if (!value) {
      setQuery('')
      setResults(EMPTY)
    }
  }

  const go = (href: string) => {
    handleOpenChange(false)
    router.push(href)
  }

  const hasResults =
    results.patients.length + results.inventory.length + results.orders.length > 0

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange} commandProps={{ shouldFilter: false }}>
      <CommandInput
        placeholder="Search patients, inventory, orders…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {!hasResults && (
          <CommandEmpty>
            {loading
              ? 'Searching…'
              : query
                ? 'No results — try a different name, phone, or SKU.'
                : 'Type to search across your store.'}
          </CommandEmpty>
        )}

        {results.patients.length > 0 && (
          <CommandGroup heading="Patients">
            {results.patients.map((p) => (
              <CommandItem
                key={p.id}
                value={`patient-${p.id}`}
                onSelect={() => go(`/tenant/patients/${p.id}`)}
              >
                <User className="text-muted-foreground" />
                <div className="flex flex-1 items-center justify-between gap-3">
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className="text-xs text-muted-foreground">{p.phone}</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {results.inventory.length > 0 && (
          <>
            {results.patients.length > 0 && <CommandSeparator />}
            <CommandGroup heading="Inventory">
              {results.inventory.map((i) => (
                <CommandItem
                  key={i.id}
                  value={`inv-${i.id}`}
                  onSelect={() => go(`/tenant/inventory/${i.id}/edit`)}
                >
                  <Package className="text-muted-foreground" />
                  <div className="flex flex-1 items-center justify-between gap-3">
                    <span>
                      <span className="font-medium text-foreground">
                        {i.brand ?? '—'}
                      </span>{' '}
                      <span className="text-muted-foreground">{i.model_name}</span>
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {i.sku} · stock {i.stock_qty}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {results.orders.length > 0 && (
          <>
            {(results.patients.length > 0 || results.inventory.length > 0) && (
              <CommandSeparator />
            )}
            <CommandGroup heading="Orders">
              {results.orders.map((o) => (
                <CommandItem
                  key={o.id}
                  value={`order-${o.id}`}
                  onSelect={() => go(`/tenant/orders/${o.id}`)}
                >
                  <ShoppingCart className="text-muted-foreground" />
                  <div className="flex flex-1 items-center justify-between gap-3">
                    <span className="font-medium text-foreground">
                      {o.patient_name ?? '—'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatCurrency(o.total_amount)}
                      {o.balance_due > 0 && (
                        <span className="text-destructive">
                          {' '}· {formatCurrency(o.balance_due)} due
                        </span>
                      )}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}

/** Sidebar trigger button — opens the palette via a custom event. */
export function GlobalSearchTrigger() {
  return (
    <button
      type="button"
      onClick={() => {
        // Dispatch a fake Ctrl+K event so the listener picks it up.
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
      }}
      className="flex w-full items-center gap-2 rounded-lg border border-sidebar-border bg-card/40 px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    >
      <Search className="h-3.5 w-3.5" />
      <span className="flex-1 text-left">Search…</span>
      <span className="hidden items-center gap-0.5 sm:flex">
        <kbd className="flex h-5 items-center justify-center rounded border border-sidebar-border bg-background px-1.5 font-mono text-[10px] leading-none text-muted-foreground">
          Ctrl
        </kbd>
        <kbd className="flex h-5 items-center justify-center rounded border border-sidebar-border bg-background px-1.5 font-mono text-[10px] leading-none text-muted-foreground">
          K
        </kbd>
      </span>
    </button>
  )
}
