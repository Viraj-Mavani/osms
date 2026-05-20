import { TrendingUp, Receipt, Package, Sparkles } from 'lucide-react'

type Stats = {
  revenue: number
  cogs: number
  profit: number
  margin: number
  ordersCount: number
}

type BrandTotal = {
  brand: string
  quantity: number
  revenue: number
}

type StatTone = 'default' | 'primary' | 'success'

function formatCurrency(n: number) {
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'default',
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  hint?: string
  tone?: StatTone
}) {
  return (
    <div className="card-lift rounded-2xl border border-border bg-card p-5">
      <span
        className={
          'flex h-10 w-10 items-center justify-center rounded-xl ' +
          (tone === 'primary'
            ? 'bg-primary/10 text-primary'
            : tone === 'success'
            ? 'bg-emerald-500/10 text-emerald-600'
            : 'bg-accent text-accent-foreground')
        }
      >
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export default function RevenueReport({
  stats,
  topBrands,
}: {
  stats: Stats
  topBrands: BrandTotal[]
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label="Revenue"
          value={formatCurrency(stats.revenue)}
          hint={`${stats.ordersCount} delivered ${stats.ordersCount === 1 ? 'order' : 'orders'}`}
          tone="primary"
        />
        <StatCard
          icon={Package}
          label="COGS"
          value={formatCurrency(stats.cogs)}
          hint="Cost of goods sold"
        />
        <StatCard
          icon={Receipt}
          label="Gross profit"
          value={formatCurrency(stats.profit)}
          hint={`${stats.margin.toFixed(1)}% margin`}
          tone="success"
        />
        <StatCard
          icon={Sparkles}
          label="Avg order value"
          value={
            stats.ordersCount > 0
              ? formatCurrency(stats.revenue / stats.ordersCount)
              : formatCurrency(0)
          }
        />
      </div>

      {/* Top brands */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="font-display mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Best-selling brands
        </h3>
        {topBrands.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-muted-foreground">
            No sales data yet.
          </p>
        ) : (
          <div className="space-y-3">
            {topBrands.map((b, idx) => {
              const max = topBrands[0]?.revenue ?? 1
              const widthPct = Math.max(4, (b.revenue / max) * 100)
              return (
                <div key={b.brand} className="flex items-center gap-4">
                  <span className="w-5 text-xs font-mono text-muted-foreground">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1">
                    <div className="mb-1 flex items-baseline justify-between gap-3">
                      <p className="text-sm font-medium text-foreground">{b.brand}</p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-mono text-foreground">{b.quantity}</span> sold ·{' '}
                        <span className="font-mono text-foreground">
                          {formatCurrency(b.revenue)}
                        </span>
                      </p>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
