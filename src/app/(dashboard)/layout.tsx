import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import SidebarWrapper from '@/components/SidebarWrapper'
import SidebarSkeleton from '@/components/SidebarSkeleton'
import GlobalSearch from '@/components/GlobalSearch'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()

  if (!user) redirect('/login')

  return (
    <div className="flex h-screen bg-background">
      <Suspense fallback={<SidebarSkeleton />}>
        <SidebarWrapper />
      </Suspense>
      <main className="flex-1 overflow-y-auto">{children}</main>
      <GlobalSearch />
    </div>
  )
}
