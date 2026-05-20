import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const PHONE_RE = /^[+0-9 ()-]{4,}$/

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim() ?? ''
  if (!q) {
    return NextResponse.json({ patients: [], inventory: [], orders: [] })
  }

  const supabase = await createClient()

  // RLS scopes everything to the authenticated user's tenant automatically.
  const isPhoneLike = PHONE_RE.test(q) && /\d{4,}/.test(q)

  const patientsP = isPhoneLike
    ? supabase
        .from('patients')
        .select('id, name, phone')
        .ilike('phone', `%${q}%`)
        .limit(8)
    : supabase
        .from('patients')
        .select('id, name, phone')
        .or(`name.ilike.%${q}%,phone.ilike.%${q}%`)
        .limit(8)

  const inventoryP = supabase
    .from('inventory')
    .select('id, sku, barcode, brand, model_name, stock_qty')
    .or(`brand.ilike.%${q}%,model_name.ilike.%${q}%,sku.ilike.%${q}%,barcode.ilike.%${q}%`)
    .limit(8)

  const ordersP = supabase
    .from('orders')
    .select(`
      id, total_amount, balance_due, status, created_at,
      patients ( name )
    `)
    .order('created_at', { ascending: false })
    .limit(20)

  const [patientsRes, inventoryRes, ordersRes] = await Promise.all([
    patientsP,
    inventoryP,
    ordersP,
  ])

  // Filter orders client-side by patient name (cheap given limit 20).
  const lowerQ = q.toLowerCase()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orders = ((ordersRes.data ?? []) as any[])
    .filter((o) => o.patients?.name?.toLowerCase().includes(lowerQ))
    .slice(0, 6)
    .map((o) => ({
      id: o.id,
      status: o.status,
      total_amount: Number(o.total_amount),
      balance_due: Number(o.balance_due),
      created_at: o.created_at,
      patient_name: o.patients?.name ?? null,
    }))

  return NextResponse.json({
    patients: patientsRes.data ?? [],
    inventory: inventoryRes.data ?? [],
    orders,
  })
}
