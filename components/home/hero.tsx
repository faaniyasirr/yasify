import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-12 pb-16 md:px-8 md:pt-20 md:pb-24 lg:grid-cols-[5fr_6fr] lg:gap-16"
    >
      <div className="flex flex-col items-start gap-8">
        <p className="text-xs font-medium tracking-[0.3em] text-gold-deep uppercase">
          Vintage luxury · Since 1962
        </p>
        <h1
          id="hero-heading"
          className="text-5xl leading-[1.05] font-medium text-balance md:text-7xl"
        >
          Timeless pieces, <em className="font-normal text-burgundy">curated.</em>
        </h1>
        <p className="max-w-md text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
          Heritage watches, fine jewelry, travel luggage and objects for the
          home — each one sourced, authenticated and restored by our atelier.
        </p>
        <Button
          size="lg"
          className="h-12 px-7 text-sm tracking-[0.12em] uppercase"
          render={<Link href="#shop" />}
          nativeButton={false}
        >
          Shop the Collection
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-card lg:aspect-[5/4]">
        <Image
          src="/images/hero.png"
          alt="A vintage gold wristwatch, pearl necklace, burgundy leather jewelry case and silk scarf arranged on cream linen"
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  )
}
