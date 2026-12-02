import Link from 'next/link'
import { Separator } from '@/components/ui/separator'
import { categories } from '@/lib/products'

const serviceLinks = [
  { href: '/cart', label: 'Your cart' },
  { href: '/checkout', label: 'Checkout' },
  { href: '/login', label: 'Account' },
]

const houseNotes = [
  'Authenticated by our atelier',
  'Complimentary insured shipping',
  '30-day considered returns',
]

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-8">
        <div className="flex max-w-sm flex-col gap-4">
          <Link href="/" className="font-serif text-3xl font-medium">
            Yasify
          </Link>
          <p className="text-sm leading-relaxed text-muted-foreground">
            A curated house of vintage luxury. Every piece is sourced,
            authenticated and restored before it finds its next keeper.
          </p>
        </div>

        <FooterColumn title="Shop">
          {categories.map((category) => (
            <FooterLink
              key={category.id}
              href={`/?category=${category.id}#shop`}
            >
              {category.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Service">
          {serviceLinks.map((link) => (
            <FooterLink key={link.href} href={link.href}>
              {link.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="The House">
          {houseNotes.map((note) => (
            <li key={note} className="text-sm text-muted-foreground">
              {note}
            </li>
          ))}
        </FooterColumn>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Separator />
        <div className="flex flex-col gap-2 py-6 text-xs tracking-wide text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>{'© 2026 Yasify. All rights reserved.'}</p>
          <p className="font-serif text-sm italic">Timeless pieces, curated.</p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-sans text-xs font-medium tracking-[0.2em] text-gold-deep uppercase">
        {title}
      </h2>
      <ul className="flex flex-col gap-3">{children}</ul>
    </div>
  )
}

function FooterLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-foreground transition-colors hover:text-burgundy"
      >
        {children}
      </Link>
    </li>
  )
}
