export type Patient = { id: string; name: string; phone: string }

export type InventoryItem = {
  id: string
  sku: string
  barcode: string | null
  brand: string | null
  model_name: string | null
  selling_price: number
  stock_qty: number
}

export type LineItem = {
  inventoryId: string
  label: string
  unitPrice: number
  quantity: number
  maxStock: number
}

export type EyeRecordOption = { id: string; created_at: string }

export function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
