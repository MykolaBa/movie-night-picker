import { useState } from 'react'
import type { MovieSummary } from '@/entities/movie/model'
import { useWatchOptions } from '@/entities/movie/queries'
import { useMyServices } from '@/features/where-to-watch/myServices'
import { useRegion } from '@/features/where-to-watch/region'
import { getWatchStatus } from '@/features/where-to-watch/services'
import { useText } from '@/shared/i18n'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { CheckIcon, ShuffleIcon } from '@/shared/ui/icons'

interface Props {
  movies: MovieSummary[]
  // Gets the films to choose from.
  onPick: (films: MovieSummary[]) => void
}

// The button that opens the reel, over the banner. Someone who has marked
// their services can leave only the films that are on them.
export function PickForMe({ movies, onPick }: Props) {
  const text = useText()
  const region = useRegion()
  const mine = useMyServices()
  // Services known by name only have no data to choose by (see ServiceId).
  const canFilter = mine.some(id => typeof id === 'number')
  const [onlyMine, setOnlyMine] = useState(false)
  const isFiltered = canFilter && onlyMine
  const { options, isPending, hasError, refetch } = useWatchOptions(
    movies.map(movie => movie.id),
    isFiltered,
  )

  const films = isFiltered
    ? movies.filter((_, index) => getWatchStatus(options[index]?.[region], mine)?.kind === 'mine')
    : movies
  const isChecking = isFiltered && isPending

  return (
    <div className="mt-7">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={isChecking || films.length === 0}
          onClick={() => onPick(films)}
          className={buttonStyles({ variant: 'cta', size: 'lg', icon: 'start', className: 'group/cta' })}
        >
          <ShuffleIcon className="transition-transform duration-500 group-hover/cta:rotate-180" />
          {text.watchlist.pick}
        </button>

        {canFilter && (
          <button
            type="button"
            aria-pressed={onlyMine}
            onClick={() => setOnlyMine(!onlyMine)}
            className={buttonStyles({ variant: 'glass', size: 'lg' })}
          >
            {onlyMine && <CheckIcon className="text-gold" />}
            {text.watchlist.onlyMine}
          </button>
        )}
      </div>

      {canFilter && (
        // As tall as one line from the start, so the buttons do not jump.
        <div role="status" className="mt-3 min-h-6 text-sm text-white/85">
          {isChecking && text.watchlist.checking}
          {isFiltered && !isPending && (
            <>
              {films.length > 0 && <p>{text.watchlist.choosingFrom(films.length)}</p>}
              {films.length === 0 && !hasError && <p>{text.watchlist.noneMine}</p>}
              {hasError && (
                <p>
                  {text.watchlist.unchecked}{' '}
                  <button
                    type="button"
                    onClick={refetch}
                    className="min-h-6 cursor-pointer font-semibold underline underline-offset-2 hover:text-white"
                  >
                    {text.errors.tryAgain}
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
