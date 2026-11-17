interface Props {
  // The monospace line above, like a reel label: "Reel 01 — Synopsis".
  eyebrow: string
  title: string
  id?: string
}

export function SectionHeading({ eyebrow, title, id }: Props) {
  return (
    <div className="mb-6">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-2 font-display text-4xl tracking-[0.03em] sm:text-5xl"
      >
        {title}
      </h2>
    </div>
  )
}
