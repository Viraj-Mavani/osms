'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ScanBarcode } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import PatientPicker from './order-form/PatientPicker'
import ItemSearch from './order-form/ItemSearch'
import LineItems from './order-form/LineItems'
import OrderSummary from './order-form/OrderSummary'
import type { InventoryItem, LineItem, Patient } from './order-form/types'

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
  const [items, setItems] = useState<LineItem[]>([])

  // Payment
  const [advancePaid, setAdvancePaid] = useState('0')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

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

  const handleQtyChange = (inventoryId: string, qty: number) => {
    setItems((prev) =>
      prev.map((p) =>
        p.inventoryId === inventoryId
          ? { ...p, quantity: Math.min(Math.max(1, qty), p.maxStock) }
          : p,
      ),
    )
  }

  const handleRemove = (inventoryId: string) => {
    setItems((prev) => prev.filter((p) => p.inventoryId !== inventoryId))
  }

  // ---- Totals ----
  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const itemCount = items.reduce((a, i) => a + i.quantity, 0)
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

        <PatientPicker
          patients={patients}
          patient={patient}
          onSelect={setPatient}
          onClear={() => setPatient(null)}
          availableRecords={availableRecords}
          eyeRecordId={eyeRecordId}
          onEyeRecordChange={setEyeRecordId}
        />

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

          <ItemSearch inventory={inventory} onAdd={addInventoryItem} />

          <LineItems items={items} onQtyChange={handleQtyChange} onRemove={handleRemove} />
        </section>
      </div>

      {/* Right column — summary */}
      <OrderSummary
        itemCount={itemCount}
        total={total}
        balance={balance}
        advancePaid={advancePaid}
        onAdvanceChange={setAdvancePaid}
        canSubmit={!loading && !!patient && items.length > 0}
        loading={loading}
      />
    </form>
  )
}
