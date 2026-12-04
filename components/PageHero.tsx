import { Reveal } from './Reveal'

/**
 * Inner-page hero: paper background, mono eyebrow with index, large
 * headline left, supporting text in a right column. Hairline below.
 */
export function PageHero({
  index,
  eyebrow,
  title,
  intro,
}: {
  index?: string
  eyebrow: string
  title: string
  intro?: string
}) {
  return (
    <section className="border-b hairline bg-paper">
      <div className="mx-auto grid max-w-shell gap-8 px-6 pb-16 pt-40 lg:grid-cols-12 lg:items-end lg:pb-20">
        <Reveal className="lg:col-span-8">
          <p className="font-mono text-small uppercase text-secondary">
            {index && <span className="text-royal">{index} / </span>}
            {eyebrow}
          </p>
          <h1 className="mt-5 text-display text-navy">{title}</h1>
        </Reveal>
        {intro && (
          <Reveal delay={0.1} className="lg:col-span-4">
            <p className="max-w-measure text-copy text-secondary">{intro}</p>
          </Reveal>
        )}
      </div>
    </section>
  )
}
