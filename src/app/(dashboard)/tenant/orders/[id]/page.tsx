import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ChevronLeft, Eye, MapPin, Phone, Calendar } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import PrintButton from '@/features/orders/components/PrintButton'

export const metadata = { title: 'Order Receipt — OSMS' }

type Props = { params: Promise<{ id: string }> }

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function n(v: number | null) {
  return v === null || v === undefined ? '—' : v.toString()
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  ready_for_pickup: 'default',
  delivered: 'outline',
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  ready_for_pickup: 'Ready for Pickup',
  delivered: 'Delivered',
}

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select(`
      id, status, total_amount, advance_paid, balance_due, created_at,
      tenant_id, patient_id, eye_record_id,
      patients ( id, name, phone, age, gender ),
      eye_records (
        id, created_at,
        od_sph, od_cyl, od_axis, od_add, od_va,
        os_sph, os_cyl, os_axis, os_add, os_va,
        pd
      ),
      order_items (
        id, quantity, unit_price,
        inventory ( id, sku, brand, model_name )
      )
    `)
    .eq('id', id)
    .single()

  if (!order) notFound()

  const { data: tenant } = await supabase
    .from('tenants')
    .select('store_name, tax_id, address, logo_url')
    .eq('id', order.tenant_id)
    .single()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const patient = order.patients as any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rx = order.eye_records as any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = (order.order_items ?? []) as any[]

  return (
    <div className="bg-background">
      {/* On-screen header (hidden in print) */}
      <div className="print:hidden p-8 md:p-10 pb-0">
        <Link
          href="/tenant/orders"
          className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to orders
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              Order receipt
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              #{order.id.slice(0, 8).toUpperCase()} · {formatDate(order.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={STATUS_VARIANT[order.status] ?? 'secondary'} className="capitalize">
              {STATUS_LABEL[order.status]}
            </Badge>
            <PrintButton />
          </div>
        </div>
      </div>

      {/* Receipt — visible both on screen and in print */}
      <div className="mx-auto max-w-3xl px-8 py-8 md:p-10 print:max-w-full print:p-0">
        <div className="rounded-2xl border border-border bg-card p-8 print:border-0 print:p-6 print:shadow-none">
          {/* Store header */}
          <header className="mb-6 flex items-start justify-between gap-6 border-b border-border pb-6">
            <div className="flex items-start gap-4">
              {tenant?.logo_url ? (
                <Image
                  src={tenant.logo_url}
                  alt={tenant.store_name}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-xl object-cover ring-1 ring-border"
                  unoptimized
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Eye className="h-6 w-6" />
                </span>
              )}
              <div>
                <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                  {tenant?.store_name ?? 'Optical Store'}
                </h2>
                {tenant?.address && (
                  <p className="mt-0.5 inline-flex items-start gap-1 text-xs text-muted-foreground">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                    {tenant.address}
                  </p>
                )}
                {tenant?.tax_id && (
                  <p className="text-xs text-muted-foreground">GSTIN: {tenant.tax_id}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Receipt</p>
              <p className="font-mono text-sm font-medium text-foreground">
                #{order.id.slice(0, 8).toUpperCase()}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {formatDate(order.created_at)}
              </p>
            </div>
          </header>

          {/* Patient + Rx */}
          <section className="mb-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Patient</p>
              <p className="mt-1 font-display text-base font-semibold tracking-tight text-foreground">
                {patient?.name}
              </p>
              <div className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                {patient?.phone && (
                  <p className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {patient.phone}
                  </p>
                )}
                {patient?.age && <p>{patient.age} years · {patient?.gender ?? '—'}</p>}
              </div>
            </div>

            {rx && (
              <div className="rounded-xl border border-border bg-background/50 p-4">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Prescription
                </p>
                <table className="mt-2 w-full text-xs">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      <th className="text-left font-medium"></th>
                      <th className="px-1 text-left font-medium">SPH</th>
                      <th className="px-1 text-left font-medium">CYL</th>
                      <th className="px-1 text-left font-medium">Axis</th>
                      <th className="px-1 text-left font-medium">ADD</th>
                      <th className="px-1 text-left font-medium">VA</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="pr-2 font-semibold text-muted-foreground">OD</td>
                      <td className="px-1 font-mono">{n(rx.od_sph)}</td>
                      <td className="px-1 font-mono">{n(rx.od_cyl)}</td>
                      <td className="px-1 font-mono">{n(rx.od_axis)}</td>
                      <td className="px-1 font-mono">{n(rx.od_add)}</td>
                      <td className="px-1 font-mono">{rx.od_va ?? '—'}</td>
                    </tr>
                    <tr>
                      <td className="pr-2 font-semibold text-muted-foreground">OS</td>
                      <td className="px-1 font-mono">{n(rx.os_sph)}</td>
                      <td className="px-1 font-mono">{n(rx.os_cyl)}</td>
                      <td className="px-1 font-mono">{n(rx.os_axis)}</td>
                      <td className="px-1 font-mono">{n(rx.os_add)}</td>
                      <td className="px-1 font-mono">{rx.os_va ?? '—'}</td>
                    </tr>
                  </tbody>
                </table>
                {rx.pd !== null && (
                  <p className="mt-2 text-xs">
                    <span className="text-muted-foreground">PD:</span>{' '}
                    <span className="font-mono">{rx.pd} mm</span>
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Items table */}
          <section className="mb-6">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">Items</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2 text-left font-medium">Item</th>
                  <th className="py-2 text-left font-medium">SKU</th>
                  <th className="py-2 text-right font-medium">Qty</th>
                  <th className="py-2 text-right font-medium">Unit</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-b border-border last:border-0">
                    <td className="py-2.5 text-foreground">
                      {it.inventory?.brand ?? '—'}{' '}
                      <span className="text-muted-foreground">{it.inventory?.model_name}</span>
                    </td>
                    <td className="py-2.5 font-mono text-xs text-muted-foreground">
                      {it.inventory?.sku ?? '—'}
                    </td>
                    <td className="py-2.5 text-right">{it.quantity}</td>
                    <td className="py-2.5 text-right font-mono">{formatCurrency(it.unit_price)}</td>
                    <td className="py-2.5 text-right font-mono text-foreground">
                      {formatCurrency(it.unit_price * it.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Totals */}
          <section className="ml-auto max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-mono">{formatCurrency(order.total_amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Advance paid</span>
              <span className="font-mono">{formatCurrency(order.advance_paid)}</span>
            </div>
            <div className="my-2 border-t border-border" />
            <div className="flex justify-between font-medium">
              <span className="font-display text-base">Balance due</span>
              <span className={`font-display text-base ${order.balance_due > 0 ? 'text-destructive' : 'text-foreground'}`}>
                {formatCurrency(order.balance_due)}
              </span>
            </div>
          </section>

          {/* Footer note */}
          <footer className="mt-8 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            Thank you for shopping with {tenant?.store_name ?? 'us'}. Please retain this receipt for any future visits.
          </footer>
        </div>
      </div>
    </div>
  )
}
