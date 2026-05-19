import Link from 'next/link'
import {
  Eye,
  ArrowRight,
  Sparkles,
  ScanBarcode,
  Users,
  Package,
  ClipboardList,
  BarChart3,
  Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

const FEATURES = [
  {
    icon: Users,
    title: 'Patient & Rx records',
    body: 'Capture full optometry data — OD/OS, SPH, CYL, axis, ADD, PD — alongside lifetime patient history.',
  },
  {
    icon: Package,
    title: 'Smart inventory',
    body: 'Auto-generated SKUs and thermal-printer-ready barcodes for every frame and lens batch.',
  },
  {
    icon: ScanBarcode,
    title: 'Barcode POS',
    body: 'Scan to add. USB or Bluetooth scanners are fully supported across every screen.',
  },
  {
    icon: ClipboardList,
    title: 'Kanban orders',
    body: 'Track every estimate from pending → ready → delivered with payments and advances built in.',
  },
  {
    icon: BarChart3,
    title: 'Financial analytics',
    body: 'Revenue, COGS, gross profit, pending dues, best-selling brands. All in real time.',
  },
  {
    icon: Shield,
    title: 'Bank-grade isolation',
    body: 'Row-level security ensures Store A can never see Store B — guaranteed by PostgreSQL itself.',
  },
]

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-spotlight">
      <div className="bg-orbs pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40rem] overflow-hidden" />

      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="inline-flex items-center gap-2 text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Eye className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">OSMS</span>
        </Link>
        <nav className="hidden gap-8 text-sm text-foreground/75 md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="#security" className="hover:text-foreground">Security</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden text-sm font-medium text-foreground/80 hover:text-foreground sm:inline"
          >
            Sign in
          </Link>
          <Link href="/signup">
            <Button className="gap-1.5">
              Get started
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center px-6 pb-16 pt-16 text-center md:pt-24">
        <span className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
          <Sparkles className="h-3 w-3 text-primary" />
          The premium SaaS built for modern optical retail
        </span>

        <h1 className="animate-fade-up font-display text-5xl font-semibold tracking-tight text-foreground md:text-6xl">
          The optical store,
          <br />
          <span className="bg-gradient-to-r from-primary to-[oklch(0.55_0.14_200)] bg-clip-text text-transparent">
            beautifully managed.
          </span>
        </h1>
        <p className="animate-fade-up mt-6 max-w-xl text-base text-muted-foreground md:text-lg">
          Patient records, prescriptions, inventory, kanban orders, and live analytics — all in one
          elegant workspace. Built for independent opticians.
        </p>

        <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/signup">
            <Button size="lg" className="gap-1.5 px-5">
              Start free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="px-5">
              Sign in
            </Button>
          </Link>
        </div>

        {/* Mock dashboard preview card */}
        <div className="animate-fade-up mt-20 w-full max-w-4xl">
          <div className="glass card-lift rounded-2xl p-2">
            <div className="overflow-hidden rounded-xl bg-card ring-1 ring-border">
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                </div>
                <p className="ml-3 text-xs text-muted-foreground">osms.app/tenant</p>
              </div>
              <div className="grid gap-4 p-6 md:grid-cols-3">
                {[
                  { label: "Today's sales", value: '₹ 42,890' },
                  { label: 'Pending orders', value: '12' },
                  { label: 'Low stock', value: '3' },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl border border-border bg-background p-4 text-left">
                    <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
                    <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section id="features" className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Everything an optical store needs
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
            From the first eye exam to the final receipt — a single workspace that respects your time
            and your customers&rsquo; trust.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="card-lift rounded-2xl border border-border bg-card p-6"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-24">
        <div className="glass rounded-3xl p-10 text-center md:p-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Ready to modernize your store?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground md:text-base">
            Get started in minutes. No credit card, no setup fees, no nonsense.
          </p>
          <Link href="/signup" className="mt-8 inline-block">
            <Button size="lg" className="gap-1.5 px-6">
              Create your store
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/70 bg-card/30 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-muted-foreground md:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-primary text-primary-foreground">
              <Eye className="h-3 w-3" />
            </span>
            <span className="font-display font-medium tracking-tight">OSMS</span>
            <span>· The premium optical SaaS.</span>
          </div>
          <span>&copy; {new Date().getFullYear()} OSMS. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
