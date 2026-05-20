import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'default' | 'primary' | 'amber' | 'destructive'

const TONE_STYLES: Record<Tone, { icon: string; ring: string }> = {
  default: { icon: 'bg-accent text-accent-foreground', ring: '' },
  primary: { icon: 'bg-primary/10 text-primary', ring: 'ring-primary/15' },
  amber:   { icon: 'bg-amber-500/10 text-amber-600', ring: 'ring-amber-500/15' },
  destructive: { icon: 'bg-destructive/10 text-destructive', ring: 'ring-destructive/15' },
}

export default function MetricCard({
  label,
  value,
  hint,
  href,
  icon: Icon,
  tone = 'default',
}: {
  label: string
  value: string | number
  hint?: string
  href?: string
  icon: React.ComponentType<{ className?: string }>
  tone?: Tone
}) {
  const styles = TONE_STYLES[tone]
  const Wrapper: React.ElementType = href ? Link : 'div'
  const wrapperProps = href ? { href } : {}

  return (
    <Wrapper
      {...wrapperProps}
      className={cn(
        'card-lift relative block rounded-2xl border border-border bg-card p-5 ring-1',
        styles.ring || 'ring-transparent',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', styles.icon)}>
          <Icon className="h-5 w-5" />
        </span>
        {href && (
          <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        )}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="font-display mt-1 text-3xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Wrapper>
  )
}
