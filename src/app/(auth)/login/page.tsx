import LoginForm from '@/features/auth/components/LoginForm'

export const metadata = { title: 'Sign In — OSMS' }

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight text-zinc-900">
          Sign in to OSMS
        </h1>
        <LoginForm />
      </div>
    </div>
  )
}
