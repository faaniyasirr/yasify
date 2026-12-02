'use client'

import { MinusIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MAX_QUANTITY } from '@/components/cart/cart-provider'

export function QuantityStepper({
  productName,
  quantity,
  onDecrement,
  onIncrement,
}: {
  productName: string
  quantity: number
  onDecrement: () => void
  onIncrement: () => void
}) {
  return (
    <div
      role="group"
      aria-label={`Quantity for ${productName}`}
      className="inline-flex items-center rounded-md border bg-background"
    >
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Decrease quantity of ${productName}`}
        disabled={quantity <= 1}
        onClick={onDecrement}
      >
        <MinusIcon aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        className="w-8 text-center text-sm tabular-nums"
      >
        {quantity}
      </output>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Increase quantity of ${productName}`}
        disabled={quantity >= MAX_QUANTITY}
        onClick={onIncrement}
      >
        <PlusIcon aria-hidden="true" />
      </Button>
    </div>
  )
}
