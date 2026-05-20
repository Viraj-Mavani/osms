export default function OrdersLoading() {
  return (
    <div className="p-8 md:p-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          <div className="h-8 w-24 animate-pulse rounded bg-muted" />
          <div className="h-4 w-80 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-9 w-32 animate-pulse rounded-lg bg-muted" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {([2, 1, 2] as const).map((cardCount, colIdx) => (
          <div key={colIdx} className="flex flex-col rounded-2xl border border-border bg-card/60 p-3">
            <div className="mb-3 flex items-center justify-between px-2 pt-1">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 animate-pulse rounded-lg bg-muted" />
                <div className="space-y-1">
                  <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
                </div>
              </div>
              <div className="h-5 w-6 animate-pulse rounded-full bg-muted" />
            </div>

            <div className="flex flex-col gap-2.5">
              {Array.from({ length: cardCount }).map((_, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-border bg-card p-4">
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <div key={j} className="space-y-1">
                        <div className="h-2.5 w-10 animate-pulse rounded bg-muted" />
                        <div className="h-3.5 w-16 animate-pulse rounded bg-muted" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
