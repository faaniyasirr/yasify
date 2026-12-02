'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { toProduct, type Product, type ProductRow } from '@/lib/products'

export const MAX_QUANTITY = 10

export type CartLine = { product: Product; quantity: number; lineTotal: number }

type CartRow = {
  quantity: number
  product_id: string
  products: ProductRow | null
}

type CartContextValue = {
  lines: CartLine[]
  itemCount: number
  subtotal: number
  user: User | null
  ready: boolean
  add: (productId: string) => Promise<boolean>
  increment: (productId: string) => Promise<void>
  decrement: (productId: string) => Promise<void>
  remove: (productId: string) => Promise<void>
  clear: () => Promise<void>
  signOut: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [rows, setRows] = useState<CartRow[]>([])
  const userId = user?.id

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('cart_items')
      .select('quantity, product_id, products(*)')
      .order('created_at')
    if (error) {
      toast.error(error.message)
      return
    }
    setRows((data ?? []) as unknown as CartRow[])
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      },
    )
    return () => subscription.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (userId) {
      load()
    } else {
      setRows([])
    }
  }, [userId, load])

  const quantityOf = useCallback(
    (productId: string) =>
      rows.find((row) => row.product_id === productId)?.quantity ?? 0,
    [rows],
  )

  const setQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!userId) return
      const { error } = await supabase.from('cart_items').upsert(
        { user_id: userId, product_id: productId, quantity },
        { onConflict: 'user_id,product_id' },
      )
      if (error) toast.error(error.message)
      await load()
    },
    [userId, load],
  )

  const value = useMemo<CartContextValue>(() => {
    const lines = rows.flatMap((row) => {
      if (!row.products) return []
      const product = toProduct(row.products)
      return [
        {
          product,
          quantity: row.quantity,
          lineTotal: product.price * row.quantity,
        },
      ]
    })

    return {
      lines,
      itemCount: lines.reduce((total, line) => total + line.quantity, 0),
      subtotal: lines.reduce((total, line) => total + line.lineTotal, 0),
      user,
      ready,
      add: async (productId) => {
        if (!userId) {
          toast.info('Please sign in to add pieces to your cart')
          router.push('/login')
          return false
        }
        await setQuantity(
          productId,
          Math.min(quantityOf(productId) + 1, MAX_QUANTITY),
        )
        return true
      },
      increment: (productId) =>
        setQuantity(
          productId,
          Math.min(quantityOf(productId) + 1, MAX_QUANTITY),
        ),
      decrement: (productId) =>
        setQuantity(productId, Math.max(quantityOf(productId) - 1, 1)),
      remove: async (productId) => {
        if (!userId) return
        const { error } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', userId)
          .eq('product_id', productId)
        if (error) toast.error(error.message)
        await load()
      },
      clear: load,
      signOut: async () => {
        await supabase.auth.signOut()
        setRows([])
        toast.success('You have been signed out')
        router.push('/')
      },
    }
  }, [rows, user, userId, ready, quantityOf, setQuantity, load, router])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
