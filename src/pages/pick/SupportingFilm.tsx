import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { getMovieImage } from '@/entities/movie/model'
import { MovieMeta } from '@/entities/movie/ui/MovieMeta'
import { castRole } from '@/features/evening/castBill'
import type { Member } from '@/features/evening/castBill'
import type { Scenario } from '@/features/evening/scenario'
import { WatchStatusLine } from '@/features/where-to-watch/WatchStatusLine'
import { useText } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { formatRuntime, formatYear } from '@/shared/lib/format'
import type { CastFilm } from './castMember'
import { useEveningServices } from './useEveningServices'

interface Props {
  film: CastFilm
  argument: string
  scenario: Scenario
  bill: CastFilm[]
  onReplace: (member: Member) => void
}

// One of the smaller films of the bill. The whole card opens it; the button
// casts someone else for the role.
export function SupportingFilm({ film, argument, scenario, bill, onReplace }: Props) {
  const text = useText()
  const queryClient = useQueryClient()
  const services = useEveningServices(scenario)
  const { role, movie } = film
  const image = getMovieImage(movie)
  // Films already turned down for this role do not come back.
  const turnedDown = useRef(new Set<number>())

  const recast = useMutation({
    mutationFn: () => {
      turnedDown.current.add(movie.id)

      return castRole(
        queryClient,
        role,
        scenario,
        new Set([...turnedDown.current, ...bill.map(item => item.movie.id)]),
        services,
      )
    },
  })
  const isLast = recast.data === null

  const replace = () => {
    if (!recast.isPending && !isLast) {
      recast.mutate(undefined, {
        onSuccess: member => member && onReplace(member),
      })
    }
  }

  return (
    <article className="group relative">
      <div className="aspect-[2.1] overflow-hidden rounded-xl bg-raised">
        {image && (
          <img
            key={movie.id}
            src={image}
            alt=""
            loading="lazy"
            className="size-full animate-pop object-cover transition-opacity group-hover:opacity-80"
          />
        )}
      </div>
      <p className="type-label mt-3 text-accent">{text.evening.roles[role]}</p>
      {/* A film that replaced another fades in together with its picture. */}
      <div key={movie.id} className={recast.data ? 'animate-appear' : undefined}>
        <h2 className="type-film mt-1 text-balance">
          <Link to={`/movie/${movie.id}`} className="after:absolute after:inset-0">
            {movie.title}
          </Link>
        </h2>
        <MovieMeta
          facts={[formatYear(movie.releaseDate), formatRuntime(movie.runtime)]}
          rating={movie.rating}
          className="mt-1"
        />
        <p className="mt-2 text-pretty text-[0.9375rem] text-ink/85">{argument}</p>
        {scenario.where === 'mine' && (
          // Above the link that covers the card, for the links it may have.
          <div className="relative z-10 -ml-1 mt-2 w-fit">
            <WatchStatusLine movie={movie} />
          </div>
        )}
      </div>
      <button
        type="button"
        aria-disabled={recast.isPending || isLast}
        aria-label={isLast ? undefined : text.evening.replaceFilm(movie.title)}
        onClick={replace}
        className={cn(
          'relative z-10 flex h-11 items-center text-sm font-medium',
          isLast
            ? 'cursor-default text-muted'
            : 'cursor-pointer underline decoration-muted underline-offset-4 hover:text-accent',
          recast.isPending && 'animate-pulse',
        )}
      >
        {isLast ? text.evening.noMore : recast.isError ? text.errors.tryAgain : text.evening.replace}
      </button>
    </article>
  )
}
