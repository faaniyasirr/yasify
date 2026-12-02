import { supabase } from '@/lib/supabase'

export const categories = [
  { id: 'watches', label: 'Watches' },
  { id: 'jewelry', label: 'Jewelry' },
  { id: 'luggage', label: 'Luggage' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'home', label: 'Home' },
] as const

export type CategoryId = (typeof categories)[number]['id']

export type Product = {
  id: string
  name: string
  category: CategoryId
  era: string
  price: number
  image: string
  imageAlt: string
}

export type ProductRow = {
  id: string
  name: string
  category: CategoryId
  era: string | null
  price: number | string
  image_url: string | null
  image_alt: string | null
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    era: row.era ?? '',
    price: Number(row.price),
    image: row.image_url ?? '/placeholder.jpg',
    imageAlt: row.image_alt ?? row.name,
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order')
  if (error || !data) return []
  return (data as ProductRow[]).map(toProduct)
}

export function isCategoryId(value: string | undefined): value is CategoryId {
  return categories.some((category) => category.id === value)
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
})

export function formatPrice(amount: number) {
  return `Rs ${priceFormatter.format(amount)}`
}
