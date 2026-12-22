interface Props {
  // The monospace line above, like a reel label: "Reel 01 — Synopsis".
  eyebrow: string
  title: string
  id?: string
}

export function SectionHeading({ eyebrow, title, id }: Props) {
  return (
    <div className="mb-6">
      <p className="type-label text-accent">
        {eyebrow}
      </p>
      <h2 id={id} className="type-section mt-2">
        {title}
      </h2>
    </div>
  )
}
