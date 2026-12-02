'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Mode = 'signin' | 'signup'

const copy: Record<Mode, { title: string; description: string; submit: string }> = {
  signin: {
    title: 'Welcome back',
    description: 'Sign in to view your orders and saved pieces.',
    submit: 'Sign in',
  },
  signup: {
    title: 'Join the house',
    description: 'Create an account for early access to new arrivals.',
    submit: 'Create account',
  },
}

export function AuthCard() {
  const [mode, setMode] = useState<Mode>('signin')

  return (
    <Card className="w-full max-w-md gap-8 px-2 py-10">
      <CardHeader className="items-center gap-2 text-center">
        <p className="font-serif text-4xl font-medium">Yasify</p>
        <CardTitle className="font-serif text-2xl font-normal italic">
          {copy[mode].title}
        </CardTitle>
        <CardDescription>{copy[mode].description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as Mode)}
          className="gap-8"
        >
          <TabsList className="h-10 w-full">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Sign up</TabsTrigger>
          </TabsList>
          <TabsContent value="signin">
            <AuthForm mode="signin" />
          </TabsContent>
          <TabsContent value="signup">
            <AuthForm mode="signup" />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function AuthForm({ mode }: { mode: Mode }) {
  const isSignUp = mode === 'signup'
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    setLoading(true)
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)

    if (error) {
      toast.error(error.message)
      return
    }

    if (isSignUp && !data.session) {
      toast.success('Account created. Confirm your email, then sign in.')
      return
    }

    toast.success(isSignUp ? 'Welcome to Yasify' : 'Welcome back')
    router.push('/')
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${mode}-email`}>Email</FieldLabel>
          <Input
            id={`${mode}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            className="h-11 bg-background"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${mode}-password`}>Password</FieldLabel>
          <Input
            id={`${mode}-password`}
            name="password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            minLength={8}
            required
            aria-describedby={isSignUp ? 'signup-password-hint' : undefined}
            className="h-11 bg-background"
          />
          {isSignUp ? (
            <FieldDescription id="signup-password-hint">
              At least 8 characters.
            </FieldDescription>
          ) : null}
        </Field>
        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="h-12 w-full text-sm tracking-[0.12em] uppercase"
        >
          {loading ? 'Please wait…' : copy[mode].submit}
        </Button>
      </FieldGroup>
    </form>
  )
}
