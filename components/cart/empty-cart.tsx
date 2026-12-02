import Link from 'next/link'
import { ShoppingBagIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export function EmptyCart() {
  return (
    <Empty className="border bg-card py-20">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShoppingBagIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="font-serif text-3xl font-medium">
          Your cart is empty
        </EmptyTitle>
        <EmptyDescription>
          Browse the collection and add a piece that speaks to you.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          size="lg"
          className="px-6 tracking-wide"
          render={<Link href="/#shop" />}
          nativeButton={false}
        >
          Shop the Collection
        </Button>
      </EmptyContent>
    </Empty>
  )
}
