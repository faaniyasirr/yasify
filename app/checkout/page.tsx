import type { Metadata } from 'next'
import { CheckoutView } from '@/components/checkout/checkout-view'
import { PageHeading } from '@/components/page-heading'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your Yasify order.',
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 md:px-8 md:pt-16">
      <PageHeading eyebrow="Secure checkout" title="Checkout" />
      <CheckoutView />
    </div>
  )
}
