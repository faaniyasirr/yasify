'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { LogOutIcon, ShoppingBagIcon, UserIcon } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'

const navLinks = [
  { href: '/#shop', label: 'Shop' },
  { href: '/#collections', label: 'Collections' },
]

export function SiteHeader() {
  const { itemCount, user, signOut } = useCart()
  const [isAdmin, setIsAdmin] = useState(false)
  useEffect(() => {
    if (!user) {
      setIsAdmin(false)
      return
    }
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(data === true))
  }, [user])
  const cartLabel =
    itemCount === 1 ? 'Cart, 1 item' : `Cart, ${itemCount} items`

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:h-20 md:px-8">
        <nav aria-label="Primary" className="flex items-center gap-4 md:gap-8">
          {isAdmin ? (
            <Link
              href="/admin"
              className="text-xs font-medium tracking-[0.18em] text-burgundy uppercase md:text-[0.8rem]"
            >
              Admin
            </Link>
          ) : null}
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-medium tracking-[0.18em] text-foreground uppercase transition-colors hover:text-burgundy md:text-[0.8rem]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/"
          className="font-serif text-3xl font-medium tracking-wide text-foreground md:text-4xl"
        >
          Yasify
        </Link>

        <div className="flex items-center justify-end gap-1 md:gap-3">
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label={cartLabel}
            className="relative"
            render={<Link href="/cart" />}
            nativeButton={false}
          >
            <ShoppingBagIcon aria-hidden="true" />
            {itemCount > 0 ? (
              <Badge
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-4.5 min-w-4.5 bg-burgundy px-1 text-[0.65rem] text-burgundy-foreground tabular-nums"
              >
                {itemCount}
              </Badge>
            ) : null}
          </Button>

          {user ? (
            <>
              <Button
                variant="outline"
                size="lg"
                className="hidden px-4 tracking-wide sm:inline-flex"
                onClick={signOut}
              >
                Sign out
              </Button>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Sign out"
                className="sm:hidden"
                onClick={signOut}
              >
                <LogOutIcon aria-hidden="true" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="lg"
                className="hidden px-4 tracking-wide sm:inline-flex"
                render={<Link href="/login" />}
                nativeButton={false}
              >
                Login
              </Button>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Login"
                className="sm:hidden"
                render={<Link href="/login" />}
                nativeButton={false}
              >
                <UserIcon aria-hidden="true" />
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
