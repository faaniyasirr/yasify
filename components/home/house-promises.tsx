import { PackageCheckIcon, ShieldCheckIcon, UndoIcon } from 'lucide-react'

const promises = [
  {
    icon: ShieldCheckIcon,
    title: 'Authenticated',
    description: 'Every piece inspected and certified by our atelier.',
  },
  {
    icon: PackageCheckIcon,
    title: 'Insured shipping',
    description: 'Complimentary, fully insured delivery across Pakistan.',
  },
  {
    icon: UndoIcon,
    title: 'Considered returns',
    description: 'Thirty days to live with it before you decide.',
  },
]

export function HousePromises() {
  return (
    <section aria-label="The Yasify promise" className="mx-auto mb-20 max-w-7xl px-4 md:px-8">
      <ul className="grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
        {promises.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex items-start gap-4 bg-card p-6">
            <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold-deep" />
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-medium">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
