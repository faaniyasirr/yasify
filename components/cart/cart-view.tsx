'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, XIcon } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { EmptyCart } from '@/components/cart/empty-cart'
import { SignInPrompt } from '@/components/cart/sign-in-prompt'
import { OrderSummary } from '@/components/cart/order-summary'
import { QuantityStepper } from '@/components/cart/quantity-stepper'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/products'

export function CartView() {
  const { lines, subtotal, increment, decrement, remove, user, ready } =
    useCart()

  if (ready && !user) {
    return <SignInPrompt />
  }

  if (lines.length === 0) {
    return <EmptyCart />
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <ul className="flex flex-col divide-y rounded-lg border bg-card">
        {lines.map((line) => (
          <li
            key={line.product.id}
            className="flex gap-4 p-4 sm:gap-6 sm:p-6"
          >
            <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-sm border bg-muted sm:w-28">
              <Image
                src={line.product.image}
                alt={line.product.imageAlt}
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    {line.product.era}
                  </p>
                  <h2 className="font-serif text-2xl leading-tight font-medium">
                    {line.product.name}
                  </h2>
                  <p className="text-sm text-gold-deep tabular-nums">
                    {formatPrice(line.product.price)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${line.product.name} from cart`}
                  onClick={() => remove(line.product.id)}
                  className="text-muted-foreground hover:text-burgundy"
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <QuantityStepper
                  productName={line.product.name}
                  quantity={line.quantity}
                  onDecrement={() => decrement(line.product.id)}
                  onIncrement={() => increment(line.product.id)}
                />
                <p className="font-serif text-xl font-semibold tabular-nums">
                  {formatPrice(line.lineTotal)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="lg:sticky lg:top-28">
        <OrderSummary lines={lines} subtotal={subtotal}>
          <Button
            size="lg"
            className="h-12 w-full text-sm tracking-[0.12em] uppercase"
            render={<Link href="/checkout" />}
            nativeButton={false}
          >
            Checkout
            <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
          </Button>
          <Button
            variant="link"
            className="text-muted-foreground"
            render={<Link href="/#shop" />}
            nativeButton={false}
          >
            Continue shopping
          </Button>
        </OrderSummary>
      </div>
    </div>
  )
}
