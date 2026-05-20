'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  BarChart3,
  LogOut,
  ShieldCheck,
  Store,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { GlobalSearchTrigger } from '@/components/GlobalSearch'
import type { Profile, Tenant } from '@/types/database'

type NavLink = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const TENANT_LINKS: NavLink[] = [
  { href: '/tenant', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tenant/patients', label: 'Patients', icon: Users },
  { href: '/tenant/inventory', label: 'Inventory', icon: Package },
  { href: '/tenant/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/tenant/analytics', label: 'Analytics', icon: BarChart3 },
]

const SUPERADMIN_LINKS: NavLink[] = [
  { href: '/superadmin', label: 'Platform', icon: ShieldCheck },
]

export default function Sidebar({
  profile,
  tenant,
}: {
  profile: Pick<Profile, 'id' | 'full_name' | 'role'>
  tenant: Pick<Tenant, 'store_name' | 'logo_url'> | null
}) {
  const pathname = usePathname()
  const router = useRouter()

  const links = profile.role === 'superadmin' ? SUPERADMIN_LINKS : TENANT_LINKS

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      {/* Store header */}
      <div className="flex items-center gap-3 px-5 py-5">
        {tenant?.logo_url ? (
          <Image
            src={tenant.logo_url}
            alt={tenant.store_name}
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg object-cover ring-1 ring-sidebar-border"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Store className="h-4 w-4" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-display truncate text-sm font-semibold tracking-tight">
            {tenant?.store_name ?? (profile.role === 'superadmin' ? 'OSMS Platform' : 'Your Store')}
          </p>
          <p className="text-xs text-muted-foreground capitalize">
            {profile.role.replace('_', ' ')}
          </p>
        </div>
      </div>

      {/* Search trigger (skipped for superadmin since they don't have tenant data to search) */}
      {profile.role !== 'superadmin' && (
        <div className="px-3 pb-3">
          <GlobalSearchTrigger />
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 space-y-0.5 px-3">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === '/tenant' || href === '/superadmin'
            ? pathname === href
            : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{profile.full_name || 'User'}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
