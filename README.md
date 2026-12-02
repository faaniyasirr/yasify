# Yasify

Vintage luxury e-commerce store built with Next.js, Tailwind, shadcn/ui and Supabase.

Live site: PASTE_VERCEL_LINK_HERE

## Features
- Sign up, login and logout (Supabase Auth)
- Product catalog with category filters, prices in PKR
- Cart: add, change quantity, remove (saved per user)
- Checkout with cash on delivery: saves the order and order items, reduces stock, clears the cart

## Setup
1. Create a Supabase project and run `schema.sql` in the SQL Editor
2. Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. `npm install` then `npm run dev`
