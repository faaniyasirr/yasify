import type { Metadata } from 'next'
import { AuthCard } from '@/components/auth/auth-card'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in or create your Yasify account.',
}

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center px-4 py-16 md:py-24">
      <h1 className="sr-only">Sign in or sign up</h1>
      <AuthCard />
    </div>
  )
}
