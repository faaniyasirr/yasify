import type { Metadata } from 'next'
import { CartView } from '@/components/cart/cart-view'
import { PageHeading } from '@/components/page-heading'

export const metadata: Metadata = {
  title: 'Your cart',
  description: 'Review the pieces in your Yasify cart.',
}

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 md:px-8 md:pt-16">
      <PageHeading eyebrow="Your selection" title="Cart" />
      <CartView />
    </div>
  )
}
