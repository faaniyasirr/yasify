export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <header className="flex flex-col gap-3 pb-10 md:pb-12">
      <p className="text-xs font-medium tracking-[0.3em] text-gold-deep uppercase">
        {eyebrow}
      </p>
      <h1 className="text-5xl font-medium md:text-6xl">{title}</h1>
      {description ? (
        <p className="max-w-xl text-pretty text-muted-foreground">
          {description}
        </p>
      ) : null}
    </header>
  )
}
