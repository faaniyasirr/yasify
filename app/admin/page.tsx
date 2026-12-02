'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase'
import { formatPrice } from '@/lib/products'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

type OrderRow = {
  id: string
  total: number
  status: string
  shipping_name: string | null
  shipping_address: string | null
  phone: string | null
  payment_method: string | null
  created_at: string
  order_items: { quantity: number; price: number; products: { name: string } | null }[]
}

type ProductRow = {
  id: string
  name: string
  category: string
  era: string | null
  price: number
  image_url: string | null
  stock: number
  sort_order: number
}

const selectCls =
  'h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring'

export default function AdminPage() {
  const [state, setState] = useState<'loading' | 'signed-out' | 'denied' | 'ok'>('loading')
  const [tab, setTab] = useState<'orders' | 'products'>('orders')

  useEffect(() => {
    async function check() {
      const { data } = await supabase.auth.getSession()
      if (!data.session) return setState('signed-out')
      const { data: ok } = await supabase.rpc('is_admin')
      setState(ok === true ? 'ok' : 'denied')
    }
    check()
  }, [])

  if (state === 'loading') return <p className="p-10 text-center">Loading…</p>
  if (state === 'signed-out')
    return (
      <div className="p-16 text-center">
        <p className="mb-4">Please sign in with your admin account.</p>
        <Button render={<Link href="/login" />} nativeButton={false}>Sign in</Button>
      </div>
    )
  if (state === 'denied') return <p className="p-16 text-center">You don’t have access to this page.</p>

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 font-serif text-4xl font-medium">Admin</h1>
      <div className="mb-6 flex gap-2">
        <Button variant={tab === 'orders' ? 'default' : 'outline'} onClick={() => setTab('orders')}>Orders</Button>
        <Button variant={tab === 'products' ? 'default' : 'outline'} onClick={() => setTab('products')}>Products</Button>
      </div>
      {tab === 'orders' ? <Orders /> : <Products />}
    </div>
  )
}

function Orders() {
  const [orders, setOrders] = useState<OrderRow[]>([])

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(quantity, price, products(name))')
      .order('created_at', { ascending: false })
    if (error) return toast.error(error.message)
    setOrders((data ?? []) as unknown as OrderRow[])
  }, [])
  useEffect(() => { load() }, [load])

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    if (error) return toast.error(error.message)
    setOrders((o) => o.map((x) => (x.id === id ? { ...x, status } : x)))
    toast.success('Status updated')
  }

  if (!orders.length) return <p className="text-muted-foreground">No orders yet.</p>

  return (
    <div className="flex flex-col gap-4">
      {orders.map((o) => (
        <div key={o.id} className="rounded-xl border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium">{o.shipping_name} · {o.phone}</p>
              <p className="text-sm text-muted-foreground">{o.shipping_address}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(o.created_at).toLocaleString()} · #{o.id.slice(0, 8)} · {o.payment_method?.toUpperCase()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary">{formatPrice(Number(o.total))}</Badge>
              <select className={selectCls} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <ul className="mt-3 text-sm">
            {o.order_items.map((i, idx) => (
              <li key={idx}>{i.quantity} × {i.products?.name ?? 'Item'} — {formatPrice(Number(i.price))}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

async function uploadImage(file: File): Promise<string | null> {
  const ext = file.name.split('.').pop() || 'png'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const { error } = await supabase.storage.from('product-images').upload(path, file)
  if (error) {
    toast.error(error.message)
    return null
  }
  return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
}

function Products() {
  const [rows, setRows] = useState<ProductRow[]>([])
  const [form, setForm] = useState({ name: '', category: 'watches', era: '', price: '', stock: '1', image_url: '' })

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('products').select('*').order('sort_order')
    if (error) return toast.error(error.message)
    setRows((data ?? []) as ProductRow[])
  }, [])
  useEffect(() => { load() }, [load])

  function edit(id: string, patch: Partial<ProductRow>) {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  }

  async function save(p: ProductRow) {
    const { error } = await supabase
      .from('products')
      .update({ name: p.name, price: Number(p.price), stock: Number(p.stock), image_url: p.image_url })
      .eq('id', p.id)
    error ? toast.error(error.message) : toast.success('Saved')
  }

  async function remove(id: string) {
    if (!confirm('Delete this product?')) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) return toast.error(error.message)
    setRows((r) => r.filter((x) => x.id !== id))
  }

  async function add(e: React.FormEvent) {
    e.preventDefault()
    let id = form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (rows.some((r) => r.id === id)) id += '-' + Math.random().toString(36).slice(2, 5)
    const { error } = await supabase.from('products').insert({
      id,
      name: form.name,
      category: form.category,
      era: form.era,
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url || null,
      sort_order: rows.length + 1,
    })
    if (error) return toast.error(error.message)
    toast.success('Product added')
    setForm({ name: '', category: 'watches', era: '', price: '', stock: '1', image_url: '' })
    load()
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={add} className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-3">
        <Input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select className={selectCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {['watches', 'jewelry', 'luggage', 'fashion', 'home'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <Input placeholder="Era (e.g. Circa 1950 · Gold)" value={form.era} onChange={(e) => setForm({ ...form, era: e.target.value })} />
        <Input required type="number" placeholder="Price (Rs)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <Input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <Input placeholder="Image URL or /images/products/x.png" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
        <label className="flex items-center gap-2 text-sm md:col-span-3">
          Or upload image:
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const url = await uploadImage(f)
              if (url) setForm((x) => ({ ...x, image_url: url }))
            }}
          />
        </label>
        <Button type="submit" className="md:col-span-3">Add product</Button>
      </form>

      <div className="flex flex-col gap-2">
        {rows.map((p) => (
          <div key={p.id} className="grid items-center gap-2 rounded-xl border bg-card p-3 md:grid-cols-[2fr_1fr_80px_2fr_auto_auto]">
            <Input value={p.name} onChange={(e) => edit(p.id, { name: e.target.value })} />
            <Input type="number" value={p.price} onChange={(e) => edit(p.id, { price: e.target.value as unknown as number })} />
            <Input type="number" value={p.stock} onChange={(e) => edit(p.id, { stock: e.target.value as unknown as number })} />
            <div className="flex items-center gap-2">
              <Input value={p.image_url ?? ''} onChange={(e) => edit(p.id, { image_url: e.target.value })} />
              <label className="cursor-pointer rounded-lg border px-2 py-1 text-xs hover:bg-muted">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (!f) return
                    const url = await uploadImage(f)
                    if (url) edit(p.id, { image_url: url })
                  }}
                />
              </label>
            </div>
            <Button size="sm" onClick={() => save(p)}>Save</Button>
            <Button size="sm" variant="destructive" onClick={() => remove(p.id)}>Delete</Button>
          </div>
        ))}
      </div>
    </div>
  )
}
