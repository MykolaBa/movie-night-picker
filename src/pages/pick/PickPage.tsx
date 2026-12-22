import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { movieQueries } from '@/entities/movie/queries'
import { ChoiceGroup } from '@/features/mood/ChoiceGroup'
import { MOODS, readChoice, TIMES, toParams } from '@/features/mood/moods'
import type { Choice } from '@/features/mood/moods'
import { pickFilm } from '@/features/mood/pickFilm'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { useText } from '@/shared/i18n'
import { getScrollBehavior } from '@/shared/lib/scrollBehavior'
import { Container } from '@/shared/ui/Container'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { LetterboxHero } from '@/shared/ui/LetterboxHero'
import { SuggestedFilm, SUGGESTION_HEIGHT } from './SuggestedFilm'

// Two questions, one film: the film on top, the questions under it. The answers and the film live in the address, so
// coming back from the film's page shows the same suggestion.
export function PickPage() {
  const text = useText()
  usePageTitle(text.mood.title)

  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const { mood, time, film } = readChoice(params)
  const [seen, setSeen] = useState<string[]>([])

  const choose = (choice: Choice) => {
    setParams(toParams(choice), { replace: true })
    // The answer is at the top, and on a phone the questions can be below it.
    window.scrollTo({ top: 0, behavior: getScrollBehavior() })
  }

  // An address without a film asks for one; the effect below puts it there.
  const pick = useQuery({
    queryKey: ['pick', mood, time, seen],
    queryFn: () => (mood ? pickFilm(queryClient, mood, time, seen) : null),
    enabled: Boolean(mood) && !film,
    gcTime: 0,
    // The requests inside are retried on their own.
    retry: false,
  })
  const picked = pick.data

  useEffect(() => {
    if (mood && !film && picked) {
      setParams(toParams({ mood, time, film: picked }), { replace: true })
    }
  }, [mood, time, film, picked, setParams])

  // The film before stays on screen until the next one is ready.
  const details = useQuery({
    ...movieQueries.detail(film ?? ''),
    enabled: Boolean(film),
    placeholderData: keepPreviousData,
  })

  const error = film ? details.error : pick.error
  const isEmpty = !film && picked === null && Boolean(mood)
  const isLoading = !film || details.isPlaceholderData || details.isPending
  const movie = details.data

  const showNext = () => {
    if (film) {
      setSeen(current => [...current, film])
      choose({ mood, time, film: null })
    }
  }

  return (
    <>
      {mood && !error && !isEmpty && movie && (
        <SuggestedFilm movie={movie} isLoading={isLoading} onNext={showNext} />
      )}

      {/* The same dark frame while there is no film to show in it. */}
      {mood && (error || isEmpty || !movie) && (
        <div data-theme="dark">
          <LetterboxHero height={SUGGESTION_HEIGHT}>
            {error && (
              <ErrorMessage
                error={error}
                onRetry={() => (film ? details.refetch() : pick.refetch())}
              />
            )}
            {!error && isEmpty && <h1 className="max-w-xl text-lg">{text.mood.empty}</h1>}
          </LetterboxHero>
        </div>
      )}

      {/* Says the new film's name to screen readers. */}
      <p role="status" className="sr-only">
        {mood && movie && !isLoading && `${text.picker.pick}: ${movie.title}`}
      </p>

      <Container className={mood ? 'py-10' : 'pb-10 pt-6'}>
        {!mood && <h1 className="type-section mb-6">{text.mood.title}</h1>}

        <div className="flex flex-wrap gap-x-16 gap-y-6">
          <ChoiceGroup
            label={text.mood.question}
            value={mood}
            onChange={value => choose({ mood: value, time, film: null })}
            options={MOODS.map(value => ({ value, label: text.mood.moods[value] }))}
          />
          {mood && (
            <ChoiceGroup
              label={text.mood.timeQuestion}
              value={time}
              onChange={value => choose({ mood, time: value, film: null })}
              options={TIMES.map(value => ({ value, label: text.mood.times[value] }))}
            />
          )}
        </div>
      </Container>
    </>
  )
}
