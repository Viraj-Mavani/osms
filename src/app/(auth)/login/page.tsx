import Link from 'next/link'
import { Eye } from 'lucide-react'
import LoginForm from '@/features/auth/components/LoginForm'

export const metadata = { title: 'Sign In — OSMS' }

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-spotlight px-4 py-10">
      <div className="bg-orbs pointer-events-none absolute inset-0 -z-10 overflow-hidden" />

      <header className="mx-auto w-full max-w-sm">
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

      <main className="flex flex-1 items-center justify-center">
        <div className="animate-fade-up w-full max-w-sm">
          <div className="mb-6 text-center">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to your optical store workspace.
            </p>
          </div>

          <div className="glass rounded-2xl p-7">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Trusted by independent optical retailers.
          </p>
        </div>
      </main>
    </div>
  )
}
