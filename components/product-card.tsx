'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '@/components/cart/cart-provider'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatPrice, type Product } from '@/lib/products'

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product
  priority?: boolean
}) {
  const { add } = useCart()
  const router = useRouter()

  async function handleAddToCart() {
    const added = await add(product.id)
    if (!added) return
    toast.success(`${product.name} added to your cart`, {
      action: { label: 'View cart', onClick: () => router.push('/cart') },
    })
  }

  return (
    <Card className="group/product w-full gap-5 pt-0">
      <div className="relative aspect-[4/5] overflow-hidden border-b bg-muted">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover/product:scale-[1.03]"
        />
      </div>
      <CardHeader className="gap-1.5">
        <CardDescription className="text-xs tracking-[0.14em] uppercase">
          {product.era}
        </CardDescription>
        <CardTitle className="font-serif text-2xl leading-tight font-medium">
          {product.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="font-serif text-xl font-semibold text-gold-deep tabular-nums">
          {formatPrice(product.price)}
        </p>
      </CardContent>
      <CardFooter className="mt-auto">
        <Button
          variant="outline"
          size="lg"
          className="w-full tracking-wide"
          onClick={handleAddToCart}
        >
          <PlusIcon data-icon="inline-start" aria-hidden="true" />
          Add to cart
          <span className="sr-only">: {product.name}</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
