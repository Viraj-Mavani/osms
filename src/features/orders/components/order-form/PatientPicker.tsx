'use client'

import { useState } from 'react'
import { Search, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { EyeRecordOption, Patient } from './types'

/**
 * Owns the patient search box locally so typing in it only re-renders this
 * section — the line items table and summary stay untouched.
 */
export default function PatientPicker({
  patients,
  patient,
  onSelect,
  onClear,
  availableRecords,
  eyeRecordId,
  onEyeRecordChange,
}: {
  patients: Patient[]
  patient: Patient | null
  onSelect: (p: Patient) => void
  onClear: () => void
  availableRecords: EyeRecordOption[]
  eyeRecordId: string
  onEyeRecordChange: (id: string) => void
}) {
  const [patientQuery, setPatientQuery] = useState('')

  const q = patientQuery.trim().toLowerCase()
  const filteredPatients = !q
    ? patients.slice(0, 8)
    : patients
        .filter((p) => p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q))
        .slice(0, 8)

  return (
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
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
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
                    onSelect(p)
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
            onChange={(e) => onEyeRecordChange(e.target.value)}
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
  )
}
