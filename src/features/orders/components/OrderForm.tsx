'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ScanBarcode, Trash2, Plus, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useBarcode } from '@/hooks/useBarcode'

type Patient = { id: string; name: string; phone: string }
type InventoryItem = {
  id: string
  sku: string
  barcode: string | null
  brand: string | null
  model_name: string | null
  selling_price: number
  stock_qty: number
}

type LineItem = {
  inventoryId: string
  label: string
  unitPrice: number
  quantity: number
  maxStock: number
}

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function OrderForm({
  tenantId,
  patients,
  inventory,
}: {
  tenantId: string
  patients: Patient[]
  inventory: InventoryItem[]
}) {
  const router = useRouter()

  // Patient selection
  const [patientQuery, setPatientQuery] = useState('')
  const [patient, setPatient] = useState<Patient | null>(null)

  // Eye-record state bundled so it can be reset atomically inside the fetch.
  const [rxState, setRxState] = useState<{
    records: { id: string; created_at: string }[]
    selectedId: string
  }>({ records: [], selectedId: '' })
  const { records: availableRecords, selectedId: eyeRecordId } = rxState
  const setEyeRecordId = (id: string) =>
    setRxState((prev) => ({ ...prev, selectedId: id }))

  // Items
  const [itemQuery, setItemQuery] = useState('')
  const [items, setItems] = useState<LineItem[]>([])
  const [scanFlash, setScanFlash] = useState<string | null>(null)

  // Payment
  const [advancePaid, setAdvancePaid] = useState('0')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // ---- Patient search ----
  const filteredPatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase()
    if (!q) return patients.slice(0, 8)
    return patients
      .filter((p) => p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q))
      .slice(0, 8)
  }, [patientQuery, patients])

  // ---- Eye records (fetched when patient changes) ----
  useEffect(() => {
    let cancelled = false
    const patientId = patient?.id ?? null
    if (!patientId) {
      // Resetting via the setter callback keeps it out of the effect body.
      Promise.resolve().then(() => {
        if (!cancelled) setRxState({ records: [], selectedId: '' })
      })
      return () => { cancelled = true }
    }
    const supabase = createClient()
    supabase
      .from('eye_records')
      .select('id, created_at')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (cancelled) return
        const records = data ?? []
        setRxState({ records, selectedId: records[0]?.id ?? '' })
      })
    return () => { cancelled = true }
  }, [patient])

  // ---- Inventory search ----
  const filteredInventory = useMemo(() => {
    const q = itemQuery.trim().toLowerCase()
    if (!q) return [] as InventoryItem[]
    return inventory
      .filter((i) =>
        [i.brand, i.model_name, i.sku, i.barcode].some((v) => v?.toLowerCase().includes(q)),
      )
      .slice(0, 6)
  }, [itemQuery, inventory])

  const addInventoryItem = (inv: InventoryItem, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.inventoryId === inv.id)
      if (existing) {
        return prev.map((p) =>
          p.inventoryId === inv.id
            ? { ...p, quantity: Math.min(p.maxStock, p.quantity + qty) }
            : p,
        )
      }
      return [
        ...prev,
        {
          inventoryId: inv.id,
          label: `${inv.brand ?? '—'}${inv.model_name ? ' · ' + inv.model_name : ''}`,
          unitPrice: inv.selling_price,
          quantity: Math.min(inv.stock_qty, qty),
          maxStock: inv.stock_qty,
        },
      ]
    })
  }

  // ---- Barcode scanner integration ----
  useBarcode({
    onScan: (code) => {
      const match = inventory.find((i) => i.barcode === code || i.sku === code)
      if (match) {
        addInventoryItem(match, 1)
        setScanFlash(`Added ${match.brand ?? 'item'} ${match.model_name ?? ''}`.trim())
        setTimeout(() => setScanFlash(null), 1800)
      } else {
        setScanFlash(`No item matches "${code}"`)
        setTimeout(() => setScanFlash(null), 2200)
      }
    },
  })

  // ---- Totals ----
  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items],
  )
  const advance = Number(advancePaid) || 0
  const balance = Math.max(total - advance, 0)

  // ---- Submit ----
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!patient) return setError('Please select a patient.')
    if (items.length === 0) return setError('Add at least one line item.')
    if (advance > total) return setError('Advance cannot exceed the total amount.')

    setLoading(true)
    const supabase = createClient()

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        tenant_id: tenantId,
        patient_id: patient.id,
        eye_record_id: eyeRecordId || null,
        status: 'pending',
        total_amount: total,
        advance_paid: advance,
      })
      .select('id')
      .single()

    if (orderErr || !order) {
      setError(orderErr?.message ?? 'Could not create order')
      setLoading(false)
      return
    }

    const { error: itemsErr } = await supabase.from('order_items').insert(
      items.map((i) => ({
        order_id: order.id,
        inventory_id: i.inventoryId,
        quantity: i.quantity,
        unit_price: i.unitPrice,
      })),
    )

    if (itemsErr) {
      setError(`Order created but items failed: ${itemsErr.message}`)
      setLoading(false)
      return
    }

    router.push(`/tenant/orders/${order.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      {/* Left column */}
      <div className="space-y-5">
        {error && (
          <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Patient picker */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Patient
          </h2>
          {patient ? (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-accent p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium text-foreground">{patient.name}</p>
                  <p className="text-xs text-muted-foreground">{patient.phone}</p>
                </div>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setPatient(null)}>
                Change
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name or phone…"
                  value={patientQuery}
                  onChange={(e) => setPatientQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
              {filteredPatients.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-border">
                  {filteredPatients.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPatient(p)
                        setPatientQuery('')
                      }}
                      className="flex w-full items-center justify-between border-b border-border px-3 py-2 text-left text-sm last:border-0 hover:bg-accent"
                    >
                      <span className="font-medium text-foreground">{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.phone}</span>
                    </button>
                  ))}
                </div>
              )}
              {patients.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No patients yet. Create one in the Patients module first.
                </p>
              )}
            </div>
          )}

          {patient && availableRecords.length > 0 && (
            <div className="mt-3 flex flex-col gap-1.5">
              <Label htmlFor="eyeRecord">Linked eye record</Label>
              <select
                id="eyeRecord"
                value={eyeRecordId}
                onChange={(e) => setEyeRecordId(e.target.value)}
                className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">(none)</option>
                {availableRecords.map((r, idx) => (
                  <option key={r.id} value={r.id}>
                    {idx === 0 ? 'Latest — ' : ''}{new Date(r.created_at).toLocaleDateString('en-IN')}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        {/* Items */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Line items
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-medium text-accent-foreground">
              <ScanBarcode className="h-3 w-3" />
              Scanner ready
            </span>
          </div>

          {scanFlash && (
            <p className="mb-3 rounded-md bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
              {scanFlash}
            </p>
          )}

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Type to search inventory, or scan a barcode…"
              value={itemQuery}
              onChange={(e) => setItemQuery(e.target.value)}
              className="pl-8"
            />
          </div>

          {filteredInventory.length > 0 && (
            <div className="mb-3 overflow-hidden rounded-xl border border-border">
              {filteredInventory.map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => {
                    addInventoryItem(inv)
                    setItemQuery('')
                  }}
                  className="flex w-full items-center justify-between border-b border-border px-3 py-2 text-left text-sm last:border-0 hover:bg-accent"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {inv.brand ?? '—'}{' '}
                      <span className="text-muted-foreground">{inv.model_name}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {inv.sku} · stock {inv.stock_qty}
                    </p>
                  </div>
                  <span className="font-mono text-xs">{formatCurrency(inv.selling_price)}</span>
                </button>
              ))}
            </div>
          )}

          {items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
              No items yet. Search above or scan a barcode to add.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border">
              {items.map((item) => (
                <div
                  key={item.inventoryId}
                  className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(item.unitPrice)} × {item.quantity} ={' '}
                      <span className="font-medium">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={item.maxStock}
                      value={item.quantity}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((p) =>
                            p.inventoryId === item.inventoryId
                              ? { ...p, quantity: Math.min(Math.max(1, Number(e.target.value)), p.maxStock) }
                              : p,
                          ),
                        )
                      }
                      className="h-7 w-16 text-center"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((p) => p.inventoryId !== item.inventoryId))
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Right column — summary */}
      <aside>
        <div className="glass card-lift sticky top-8 rounded-2xl p-5">
          <h2 className="font-display mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Summary
          </h2>

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Items</dt>
              <dd className="font-medium text-foreground">
                {items.reduce((a, i) => a + i.quantity, 0)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-mono font-medium text-foreground">{formatCurrency(total)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-col gap-1.5 border-t border-border pt-4">
            <Label htmlFor="advance">Advance paid (₹)</Label>
            <Input
              id="advance"
              type="number"
              step="0.01"
              min={0}
              max={total}
              value={advancePaid}
              onChange={(e) => setAdvancePaid(e.target.value)}
            />
          </div>

          <div className="mt-4 rounded-xl bg-accent p-3">
            <p className="text-[10px] uppercase tracking-wider text-accent-foreground/70">
              Balance due
            </p>
            <p className="font-display text-2xl font-semibold tracking-tight text-foreground">
              {formatCurrency(balance)}
            </p>
          </div>

          <Button
            type="submit"
            disabled={loading || !patient || items.length === 0}
            className="mt-4 w-full gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            {loading ? 'Creating order…' : 'Create order'}
          </Button>
        </div>
      </aside>
    </form>
  )
}
