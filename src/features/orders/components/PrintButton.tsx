'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PrintButton() {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => window.print()}
      className="gap-1.5"
    >
      <Printer className="h-3.5 w-3.5" />
      Print receipt
    </Button>
  )
}
