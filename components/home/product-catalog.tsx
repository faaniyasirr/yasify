'use client'

import { useRouter } from 'next/navigation'
import { useOptimistic, useTransition } from 'react'
import { ProductCard } from '@/components/product-card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'
import {
  categories,
  isCategoryId,
  type CategoryId,
  type Product,
} from '@/lib/products'

const ALL = 'all'

export function ProductCatalog({
  activeCategory,
  products,
}: {
  activeCategory: CategoryId | null
  products: Product[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [optimisticCategory, setOptimisticCategory] =
    useOptimistic(activeCategory)

  const visibleProducts = optimisticCategory
    ? products.filter((product) => product.category === optimisticCategory)
    : products

  const activeLabel =
    categories.find((category) => category.id === optimisticCategory)?.label ??
    'All pieces'

  function handleCategoryChange(value: string[]) {
    const next = value[0]
    const nextCategory = isCategoryId(next) ? next : null
    startTransition(() => {
      setOptimisticCategory(nextCategory)
      router.push(nextCategory ? `/?category=${nextCategory}` : '/', {
        scroll: false,
      })
    })
  }

  return (
    <>
      <section
        id="collections"
        aria-labelledby="collections-heading"
        className="mx-auto flex max-w-7xl scroll-mt-24 flex-col gap-6 px-4 md:px-8"
      >
        <div className="flex items-center gap-6">
          <h2
            id="collections-heading"
            className="text-xs font-medium tracking-[0.3em] text-gold-deep uppercase font-sans"
          >
            Collections
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </div>
        <ToggleGroup
          aria-label="Filter by category"
          variant="chip"
          size="lg"
          spacing={2}
          value={[optimisticCategory ?? ALL]}
          onValueChange={handleCategoryChange}
          className="w-full flex-wrap"
        >
          <ToggleGroupItem value={ALL}>All</ToggleGroupItem>
          {categories.map((category) => (
            <ToggleGroupItem key={category.id} value={category.id}>
              {category.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>

      <section
        id="shop"
        aria-labelledby="shop-heading"
        className="mx-auto flex max-w-7xl scroll-mt-24 flex-col gap-10 px-4 pt-14 md:px-8"
      >
        <div className="flex items-end justify-between gap-4">
          <h2 id="shop-heading" className="text-4xl font-medium md:text-5xl">
            {activeLabel}
          </h2>
          <p
            className="text-sm text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            {visibleProducts.length}{' '}
            {visibleProducts.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <ul
          className={cn(
            'grid grid-cols-1 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
            isPending && 'opacity-70',
          )}
        >
          {visibleProducts.map((product, index) => (
            <li key={product.id} className="flex">
              <ProductCard product={product} priority={index < 4} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
