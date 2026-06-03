import { cache } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import type { UserRole } from '@/types/database'

/**
 * Per-request memoized session profile.
 *
 * Next.js App Router renders the layout, the sidebar, and the page in the same
 * server request. Each previously called `auth.getUser()` and re-queried
 * `profiles` independently, producing 3+ sequential round-trips before any page
 * data was fetched. Wrapping these in React's `cache()` collapses them to a
 * single auth call and a single profile read shared across the whole render.
 */

export type SessionProfile = {
  id: string
  full_name: string
  role: UserRole
  tenant_id: string | null
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
})

export const getCurrentProfile = cache(async (): Promise<SessionProfile | null> => {
  const user = await getCurrentUser()
  if (!user) return null

  const supabase = await createClient()
  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, role, tenant_id')
    .eq('id', user.id)
    .single()

  return data
})
