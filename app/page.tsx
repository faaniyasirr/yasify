import { Hero } from '@/components/home/hero'
import { HousePromises } from '@/components/home/house-promises'
import { ProductCatalog } from '@/components/home/product-catalog'
import { fetchProducts, isCategoryId } from '@/lib/products'

export const dynamic = 'force-dynamic'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const { category } = await searchParams
  const requested = Array.isArray(category) ? category[0] : category
  const activeCategory = isCategoryId(requested) ? requested : null

  const products = await fetchProducts()

  return (
    <>
      <Hero />
      <HousePromises />
      <ProductCatalog activeCategory={activeCategory} products={products} />
    </>
  )
}
