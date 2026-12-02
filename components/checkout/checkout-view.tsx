'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { CheckIcon, LockIcon } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { EmptyCart } from '@/components/cart/empty-cart'
import { SignInPrompt } from '@/components/cart/sign-in-prompt'
import { OrderSummary } from '@/components/cart/order-summary'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

type FieldName = 'name' | 'address' | 'phone'
type FormErrors = Partial<Record<FieldName, string>>

const PHONE_PATTERN = /^[+()\d\s.-]{7,20}$/

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {}
  const name = String(data.get('name') ?? '').trim()
  const address = String(data.get('address') ?? '').trim()
  const phone = String(data.get('phone') ?? '').trim()

  if (name.length < 2) errors.name = 'Please enter your full name.'
  if (address.length < 8) errors.address = 'Please enter a complete address.'
  if (!PHONE_PATTERN.test(phone)) errors.phone = 'Please enter a valid phone number.'

  return errors
}

export function CheckoutView() {
  const { lines, subtotal, clear, user, ready } = useCart()
  const router = useRouter()
  const [errors, setErrors] = useState<FormErrors>({})
  const [confirmedName, setConfirmedName] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const nextErrors = validate(data)
    setErrors(nextErrors)

    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      event.currentTarget
        .querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)
        ?.focus()
      return
    }

    if (!user) {
      toast.info('Please sign in to place your order')
      router.push('/login')
      return
    }

    setSubmitting(true)
    const { error } = await supabase.rpc('checkout', {
      p_name: String(data.get('name')).trim(),
      p_address: String(data.get('address')).trim(),
      p_phone: String(data.get('phone')).trim(),
      p_payment: 'cod',
    })
    setSubmitting(false)

    if (error) {
      toast.error(error.message)
      return
    }

    setConfirmedName(String(data.get('name')).trim().split(' ')[0])
    await clear()
  }

  if (confirmedName) {
    return (
      <Empty className="border bg-card py-20">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CheckIcon aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="font-serif text-3xl font-medium">
            Thank you, {confirmedName}
          </EmptyTitle>
          <EmptyDescription>
            Your order has been placed. Please keep the total ready in cash
            for delivery. Our atelier will contact you to confirm your address.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            size="lg"
            className="px-6 tracking-wide"
            render={<Link href="/" />}
            nativeButton={false}
          >
            Return to the shop
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  if (ready && !user) {
    return <SignInPrompt />
  }

  if (lines.length === 0) {
    return <EmptyCart />
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14"
    >
      <div className="flex flex-col gap-6">
      <Card className="gap-6">
        <CardHeader>
          <CardTitle className="font-serif text-2xl font-medium">
            Delivery details
          </CardTitle>
          <CardDescription>
            Where should we send your pieces?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <CheckoutField
              name="name"
              label="Full name"
              autoComplete="name"
              placeholder="Ayesha Khan"
              error={errors.name}
            />
            <CheckoutField
              name="address"
              label="Shipping address"
              autoComplete="street-address"
              placeholder="House 12, Street 5, Gulshan, Karachi"
              error={errors.address}
            />
            <CheckoutField
              name="phone"
              label="Phone"
              type="tel"
              autoComplete="tel"
              placeholder="+92 300 1234567"
              error={errors.phone}
              hint="For delivery coordination only."
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <Card className="gap-6">
        <CardHeader>
          <CardTitle className="font-serif text-2xl font-medium">
            Payment
          </CardTitle>
          <CardDescription>How would you like to pay?</CardDescription>
        </CardHeader>
        <CardContent>
          <label className="flex items-start gap-4 rounded-md border border-primary bg-background p-4">
            <input
              type="radio"
              name="payment"
              value="cod"
              defaultChecked
              readOnly
              className="mt-1 accent-primary"
            />
            <span className="flex flex-col gap-1">
              <span className="font-medium">Cash on delivery</span>
              <span className="text-sm text-muted-foreground">
                Pay in cash when your order arrives at your door. No advance
                payment needed.
              </span>
            </span>
          </label>
        </CardContent>
      </Card>
      </div>

      <div className="lg:sticky lg:top-28">
        <OrderSummary lines={lines} subtotal={subtotal} showItems>
          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="h-12 w-full text-sm tracking-[0.12em] uppercase"
          >
            <LockIcon data-icon="inline-start" aria-hidden="true" />
            {submitting ? 'Placing order…' : 'Place order'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Cash on delivery · Fully insured · 30-day returns
          </p>
        </OrderSummary>
      </div>
    </form>
  )
}

function CheckoutField({
  name,
  label,
  error,
  hint,
  ...inputProps
}: {
  name: FieldName
  label: string
  error?: string
  hint?: string
} & Omit<React.ComponentProps<typeof Input>, 'name'>) {
  const id = `checkout-${name}`
  const descriptionId = `${id}-description`
  const message = error ?? hint

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        name={name}
        required
        className="h-11 bg-background"
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? descriptionId : undefined}
        {...inputProps}
      />
      {message ? (
        <FieldDescription id={descriptionId} className={error ? 'text-destructive' : undefined}>
          {message}
        </FieldDescription>
      ) : null}
    </Field>
  )
}
