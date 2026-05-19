import Link from 'next/link'
import { Eye, Sparkles, Lock, Zap } from 'lucide-react'
import SignupForm from '@/features/auth/components/SignupForm'

export const metadata = { title: 'Create Account — OSMS' }

const HIGHLIGHTS = [
  { icon: Sparkles, label: 'Premium POS designed for optical retail' },
  { icon: Lock, label: 'Bank-grade tenant isolation by default' },
  { icon: Zap, label: 'Barcode scanning, kanban orders, ready in minutes' },
]

export default function SignupPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-spotlight px-4 py-10">
      <div className="bg-orbs pointer-events-none absolute inset-0 -z-10 overflow-hidden" />

      <header className="mx-auto w-full max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Eye className="h-3.5 w-3.5" />
          </span>
          <span className="font-display text-base font-semibold tracking-tight">OSMS</span>
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center py-10">
        <div className="grid w-full gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left: marketing pitch */}
          <div className="animate-fade-up hidden flex-col justify-center lg:flex">
            <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              For independent optical stores
            </span>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground">
              Run your entire store from one elegant workspace.
            </h1>
            <p className="mt-4 text-base text-muted-foreground">
              Patient records, prescriptions, inventory, orders, and analytics — built for opticians,
              priced for independents.
            </p>

            <ul className="mt-8 space-y-4">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-start gap-3 text-sm text-foreground/85">
                  <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: form */}
          <div className="animate-fade-up flex items-center">
            <div className="w-full">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  Create your account
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Set up your store in under a minute. No credit card required.
                </p>
              </div>

              <div className="glass rounded-2xl p-7">
                <SignupForm />
              </div>

              <p className="mt-5 text-center text-xs text-muted-foreground">
                By signing up you agree to our terms and privacy policy.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
