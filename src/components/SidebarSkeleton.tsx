export default function SidebarSkeleton() {
  return (
    <aside className="flex h-screen w-60 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="h-9 w-9 animate-pulse rounded-lg bg-sidebar-accent" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-28 animate-pulse rounded bg-sidebar-accent" />
          <div className="h-3 w-16 animate-pulse rounded bg-sidebar-accent" />
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="h-4 w-4 animate-pulse rounded bg-sidebar-accent" />
            <div className="h-3.5 w-20 animate-pulse rounded bg-sidebar-accent" />
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="h-3.5 w-24 animate-pulse rounded bg-sidebar-accent" />
          <div className="h-8 w-8 animate-pulse rounded-md bg-sidebar-accent" />
        </div>
      </div>
    </aside>
  )
}
