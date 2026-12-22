import type { CastMember } from '@/entities/movie/model'
import { IMAGE_URL } from '@/shared/api/tmdb'
import { useText } from '@/shared/i18n'

interface Props {
  cast: CastMember[]
}

// A sideways-scrolling strip of portraits.
export function CastStrip({ cast }: Props) {
  const text = useText()
  return (
    <ul className="scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
      {cast.map(person => (
        <li key={person.id} className="group/person w-32 shrink-0 sm:w-36">
          <div className="aspect-[2/3] overflow-hidden rounded-xl bg-raised ring-1 ring-line transition group-hover/person:ring-accent">
            {person.profilePath ? (
              <img
                src={IMAGE_URL.profile + person.profilePath}
                alt={person.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover/person:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                {text.movie.noPhoto}
              </div>
            )}
          </div>
          <p className="mt-3 line-clamp-2 font-semibold leading-snug" title={person.name}>
            {person.name}
          </p>
          <p
            className="mt-0.5 truncate font-mono text-xs text-muted"
            title={person.character}
          >
            {person.character || '—'}
          </p>
        </li>
      ))}
    </ul>
  )
}
