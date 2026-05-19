import SignupForm from '@/features/auth/components/SignupForm'

export const metadata = { title: 'Create Account — OSMS' }

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight text-zinc-900">
          Create your store account
        </h1>
        <SignupForm />
      </div>
    </div>
  )
}
