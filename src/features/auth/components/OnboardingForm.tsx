'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function OnboardingForm({ userId }: { userId: string }) {
  const router = useRouter()
  const [storeName, setStoreName] = useState('')
  const [taxId, setTaxId] = useState('')
  const [address, setAddress] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()

    let logoUrl: string | null = null
    if (logoFile) {
      const ext = logoFile.name.split('.').pop()
      const path = `${userId}-${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(path, logoFile, { cacheControl: '3600', upsert: false })

      if (uploadError) {
        setError(`Logo upload failed: ${uploadError.message}`)
        setLoading(false)
        return
      }

      const { data } = supabase.storage.from('logos').getPublicUrl(path)
      logoUrl = data.publicUrl
    }

    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .insert({
        store_name: storeName,
        tax_id: taxId || null,
        address: address || null,
        logo_url: logoUrl,
      })
      .select('id')
      .single()

    if (tenantError || !tenant) {
      setError(tenantError?.message ?? 'Could not create store')
      setLoading(false)
      return
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ tenant_id: tenant.id, role: 'store_admin' })
      .eq('id', userId)

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    router.push('/tenant')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="storeName">Store Name *</Label>
        <Input
          id="storeName"
          type="text"
          required
          autoComplete="organization"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          placeholder="Sahaj Optical"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="taxId">GST / Tax ID</Label>
        <Input
          id="taxId"
          type="text"
          value={taxId}
          onChange={(e) => setTaxId(e.target.value)}
          placeholder="22AAAAA0000A1Z5"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          type="text"
          autoComplete="street-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="123 Main Street, Mumbai"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="logo">Store Logo</Label>
        <Input
          id="logo"
          type="file"
          accept="image/*"
          onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
          className="cursor-pointer pt-1.5 file:mr-2 file:cursor-pointer file:rounded file:bg-muted file:px-2 file:py-0.5 file:text-xs"
        />
        <p className="text-xs text-muted-foreground">
          Used on printed receipts. PNG or JPG, ideally square.
        </p>
      </div>

      <Button type="submit" disabled={loading || !storeName} className="mt-2 w-full">
        {loading ? 'Setting up your store…' : 'Complete setup'}
      </Button>
    </form>
  )
}
