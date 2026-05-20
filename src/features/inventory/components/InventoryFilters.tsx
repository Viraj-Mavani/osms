'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useBarcode } from '@/hooks/useBarcode'
import type { InventoryItemType } from '@/types/database'

const TYPE_OPTIONS: { value: '' | InventoryItemType; label: string }[] = [
  { value: '', label: 'All types' },
  { value: 'frame', label: 'Frames' },
  { value: 'lens', label: 'Lenses' },
  { value: 'contact_lens', label: 'Contact lenses' },
  { value: 'accessory', label: 'Accessories' },
]

function buildUrl(q: string, type: string, stock: string) {
  const p = new URLSearchParams()
  if (q) p.set('q', q)
  if (type) p.set('type', type)
  if (stock) p.set('stock', stock)
  const qs = p.toString()
  return `/tenant/inventory${qs ? `?${qs}` : ''}`
}

export default function InventoryFilters({
  initialQ,
  initialType,
  initialStock,
}: {
  initialQ: string
  initialType: string
  initialStock: string
}) {
  const router = useRouter()
  const [q, setQ] = useState(initialQ)
  const [type, setType] = useState(initialType)
  const [stock, setStock] = useState(initialStock)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const navigate = (newQ: string, newType: string, newStock: string) => {
    router.push(buildUrl(newQ, newType, newStock))
  }

  const handleQueryChange = (value: string) => {
    setQ(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => navigate(value, type, stock), 250)
  }

  const handleTypeChange = (value: string) => {
    clearTimeout(debounceRef.current)
    setType(value)
    navigate(q, value, stock)
  }

  const handleStockChange = (value: string) => {
    clearTimeout(debounceRef.current)
    setStock(value)
    navigate(q, type, value)
  }

  const handleClear = () => {
    clearTimeout(debounceRef.current)
    setQ('')
    setType('')
    setStock('')
    navigate('', '', '')
  }

  useBarcode({
    onScan: (code) => {
      clearTimeout(debounceRef.current)
      setQ(code)
      navigate(code, type, stock)
    },
  })

  const hasFilters = q || type || stock

  return (
    <div className="mb-5 flex flex-wrap gap-2">
      <div className="relative min-w-[16rem] flex-1">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Brand, model, SKU, or barcode…"
          className="pl-8"
        />
      </div>
      <select
        value={type}
        onChange={(e) => handleTypeChange(e.target.value)}
        className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {TYPE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <select
        value={stock}
        onChange={(e) => handleStockChange(e.target.value)}
        className="h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <option value="">Any stock</option>
        <option value="low">Low stock</option>
        <option value="out">Out of stock</option>
      </select>
      {hasFilters && (
        <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="gap-1.5">
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  )
}
