'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

type EyeField = {
  key: 'sph' | 'cyl' | 'axis' | 'add' | 'va' | 'spl' | 'dv' | 'nv'
  label: string
  type: 'num' | 'str'
  step?: string
  min?: number
  max?: number
  hint?: string
}

const FIELDS: EyeField[] = [
  { key: 'sph', label: 'SPH', type: 'num', step: '0.25', hint: 'e.g. -1.50' },
  { key: 'cyl', label: 'CYL', type: 'num', step: '0.25', hint: 'e.g. -0.75' },
  { key: 'axis', label: 'Axis', type: 'num', min: 0, max: 180, hint: '0–180°' },
  { key: 'add', label: 'ADD', type: 'num', step: '0.25', hint: 'e.g. +2.00' },
  { key: 'va', label: 'VA', type: 'str', hint: 'e.g. 6/6' },
  { key: 'spl', label: 'Spl', type: 'num', step: '0.25' },
  { key: 'dv', label: 'D.V.', type: 'num', step: '0.25' },
  { key: 'nv', label: 'N.V.', type: 'num', step: '0.25' },
]

type EyeValues = Record<EyeField['key'], string>

const emptyEye = (): EyeValues => ({
  sph: '', cyl: '', axis: '', add: '', va: '', spl: '', dv: '', nv: '',
})

function toDb(values: EyeValues) {
  const result: Record<string, number | string | null> = {}
  for (const f of FIELDS) {
    const raw = values[f.key]
    if (raw === '') {
      result[f.key] = null
    } else if (f.type === 'num') {
      const num = Number(raw)
      result[f.key] = Number.isFinite(num) ? num : null
    } else {
      result[f.key] = raw
    }
  }
  return result
}

export default function EyeRecordForm({
  tenantId,
  patientId,
  recordedBy,
}: {
  tenantId: string
  patientId: string
  recordedBy: string
}) {
  const router = useRouter()
  const [od, setOd] = useState<EyeValues>(emptyEye)
  const [os, setOs] = useState<EyeValues>(emptyEye)
  const [pd, setPd] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const odDb = toDb(od)
    const osDb = toDb(os)
    const payload = {
      tenant_id: tenantId,
      patient_id: patientId,
      recorded_by: recordedBy,
      pd: pd ? Number(pd) : null,
      notes: notes || null,
      ...Object.fromEntries(Object.entries(odDb).map(([k, v]) => [`od_${k}`, v])),
      ...Object.fromEntries(Object.entries(osDb).map(([k, v]) => [`os_${k}`, v])),
    }

    const supabase = createClient()
    const { error: insertError } = await supabase.from('eye_records').insert(payload)

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push(`/tenant/patients/${patientId}`)
    router.refresh()
  }

  const renderEyeCol = (
    label: string,
    values: EyeValues,
    setValues: (v: EyeValues) => void,
  ) => (
    <div className="flex-1">
      <h3 className="font-display mb-3 text-sm font-semibold tracking-tight text-foreground">
        {label}
      </h3>
      <div className="space-y-3">
        {FIELDS.map((f) => (
          <div key={f.key} className="flex flex-col gap-1">
            <Label htmlFor={`${label}-${f.key}`} className="text-xs">
              {f.label}
            </Label>
            <Input
              id={`${label}-${f.key}`}
              type={f.type === 'num' ? 'number' : 'text'}
              step={f.step}
              min={f.min}
              max={f.max}
              placeholder={f.hint}
              value={values[f.key]}
              onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-6 md:flex-row">
        {renderEyeCol('OD (Right)', od, setOd)}
        <div className="hidden w-px bg-border md:block" />
        {renderEyeCol('OS (Left)', os, setOs)}
      </div>

      <div className="border-t border-border pt-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pd">PD (mm)</Label>
            <Input
              id="pd"
              type="number"
              min={0}
              max={100}
              placeholder="62"
              value={pd}
              onChange={(e) => setPd(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          rows={3}
          placeholder="Any optometrist remarks…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving…' : 'Save eye record'}
        </Button>
      </div>
    </form>
  )
}
