import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SidebarWrapper from '@/components/SidebarWrapper'
import SidebarSkeleton from '@/components/SidebarSkeleton'
import GlobalSearch from '@/components/GlobalSearch'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex h-screen bg-background">
      <Suspense fallback={<SidebarSkeleton />}>
        <SidebarWrapper userId={user.id} />
      </Suspense>
      <main className="flex-1 overflow-y-auto">{children}</main>
      <GlobalSearch />
    </div>
  )
}
