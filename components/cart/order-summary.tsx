import Image from 'next/image'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatPrice } from '@/lib/products'
import type { CartLine } from '@/components/cart/cart-provider'

const TAX_RATE = 0.08

export function getOrderTotals(subtotal: number) {
  const tax = Math.round(subtotal * TAX_RATE)
  return { subtotal, tax, total: subtotal + tax }
}

export function OrderSummary({
  lines,
  subtotal,
  showItems = false,
  children,
}: {
  lines: CartLine[]
  subtotal: number
  showItems?: boolean
  children?: React.ReactNode
}) {
  const totals = getOrderTotals(subtotal)
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0)

  return (
    <Card className="gap-6">
      <CardHeader>
        <CardTitle className="font-serif text-2xl font-medium">
          Order summary
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {showItems ? (
          <>
            <ul className="flex flex-col gap-4">
              {lines.map((line) => (
                <li key={line.product.id} className="flex items-center gap-4">
                  <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-sm border bg-muted">
                    <Image
                      src={line.product.image}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-serif text-lg leading-tight">
                      {line.product.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Qty {line.quantity}
                    </span>
                  </div>
                  <span className="text-sm tabular-nums">
                    {formatPrice(line.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <Separator />
          </>
        ) : null}

        <dl className="flex flex-col gap-3 text-sm">
          <SummaryRow
            label={`Subtotal (${itemCount} ${itemCount === 1 ? 'item' : 'items'})`}
            value={formatPrice(totals.subtotal)}
          />
          <SummaryRow label="Insured shipping" value="Complimentary" />
          <SummaryRow label="Estimated tax" value={formatPrice(totals.tax)} />
        </dl>
        <Separator />
        <div className="flex items-baseline justify-between">
          <span className="text-sm tracking-[0.14em] uppercase">Total</span>
          <span className="font-serif text-3xl font-semibold text-gold-deep tabular-nums">
            {formatPrice(totals.total)}
          </span>
        </div>
      </CardContent>
      {children ? (
        <CardFooter className="flex flex-col gap-3">{children}</CardFooter>
      ) : null}
    </Card>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}
