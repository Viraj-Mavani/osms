'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function PatientSearch({ initialQ }: { initialQ: string }) {
  const router = useRouter()
  const [q, setQ] = useState(initialQ)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const navigate = (value: string) => {
    router.push(value ? `/tenant/patients?q=${encodeURIComponent(value)}` : '/tenant/patients')
  }

  const handleChange = (value: string) => {
    setQ(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => navigate(value), 250)
  }

  const handleClear = () => {
    clearTimeout(debounceRef.current)
    setQ('')
    navigate('')
  }

  return (
    <div className="mb-5 flex max-w-md gap-2">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search by name or phone…"
          className="pl-8"
          autoFocus={false}
        />
      </div>
      {q && (
        <Button type="button" variant="outline" size="sm" onClick={handleClear} className="gap-1.5">
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  )
}
