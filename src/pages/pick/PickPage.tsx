import { useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { NavigateOptions } from 'react-router-dom'
import { useMovieDetails } from '@/entities/movie/queries'
import { getStep, readEvening, toParams } from '@/features/evening/address'
import type { Evening } from '@/features/evening/address'
import { playDuel } from '@/features/evening/duel'
import { DEFAULT_SCENARIO } from '@/features/evening/scenario'
import { usePageTitle } from '@/shared/hooks/usePageTitle'
import { useText } from '@/shared/i18n'
import { Container } from '@/shared/ui/Container'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { BillStep } from './BillStep'
import { CastingStep } from './CastingStep'
import { DuelStep } from './DuelStep'
import { FilmBanner } from './FilmBanner'
import { ScenarioStep } from './ScenarioStep'
import { useOwnScroll } from './useOwnScroll'
import { WinnerStep } from './WinnerStep'

// Tells the screens apart, each duel being its own.
function getScreen(evening: Evening) {
  return `${getStep(evening)} ${evening.moves ?? ''}`
}

// Tonight's bill: a short script of the evening, five films cast for it, and a
// duel for those who cannot decide. Which of these is shown, and with what, is
// all in the address (features/evening/address.ts).
export function PickPage() {
  const text = useText()
  useOwnScroll()

  const [params, setParams] = useSearchParams()
  const evening = readEvening(params)
  const step = getStep(evening)
  const { scenario, members, moves } = evening

  const go = (next: Partial<Evening>, options?: NavigateOptions) =>
    setParams(toParams({ ...evening, ...next }), options)
  // The screen just reached by going forward: it makes an entrance. Coming back
  // to one does not play it again.
  const [arrival, setArrival] = useState('')
  const goOn = (next: Partial<Evening>, options?: NavigateOptions) => {
    setArrival(getScreen({ ...evening, ...next }))
    go(next, { ...options, viewTransition: true })
  }
  const changeScript = () => go({ members: [], isCasting: false, moves: null })
  const startOver = () => go({ scenario: DEFAULT_SCENARIO, members: [], moves: null })

  const { byId, isComplete, error, refetch } = useMovieDetails(members.map(({ id }) => id))
  // A film removed from TMDB since the link was made is left out.
  const cast = members.flatMap(({ role, id }) => {
    const movie = byId.get(id)

    return movie ? [{ role, movie }] : []
  })
  const duel = moves === null || !isComplete ? null : playDuel(cast, moves)

  const getTitle = () => {
    if (step === 'scenario') {
      return text.evening.title
    }

    if (step === 'casting') {
      return text.evening.casting
    }

    if (!duel) {
      return text.evening.billTitle
    }

    return 'winner' in duel ? duel.winner.movie.title : text.evening.duel(duel.round, duel.rounds)
  }

  usePageTitle(getTitle())

  // Each screen starts at its top, and the keyboard and screen readers go on
  // from there: the button pressed on the one before is gone.
  const screenRef = useRef<HTMLDivElement>(null)
  const screen = getScreen(evening)
  const isArriving = arrival === screen
  const shown = useRef(screen)

  // Before the paint, so the new screen is never seen halfway down.
  useLayoutEffect(() => {
    if (shown.current !== screen) {
      shown.current = screen
      window.scrollTo(0, 0)
      screenRef.current?.focus({ preventScroll: true })
    }
  }, [screen])

  const renderStep = () => {
    if (step === 'scenario') {
      return (
        <ScenarioStep
          initial={scenario}
          onCast={answers => {
            // Kept here too, for the way back.
            go({ scenario: answers }, { replace: true })
            goOn({ scenario: answers, isCasting: true })
          }}
        />
      )
    }

    if (step === 'casting') {
      return (
        <CastingStep
          scenario={scenario}
          // In place of this screen, so Back goes to the script.
          onDone={bill => goOn({ members: bill }, { replace: true })}
          onGiveTime={time => go({ scenario: { ...scenario, time } }, { replace: true })}
          onChangeScript={changeScript}
        />
      )
    }

    if (!isComplete) {
      return step === 'duel' ? null : <FilmBanner />
    }

    if (cast.length === 0 || (moves !== null && !duel)) {
      return (
        <Container className="pb-10 pt-28">
          <ErrorMessage error={error ?? new Error('No films')} onRetry={refetch} />
        </Container>
      )
    }

    if (!duel) {
      return (
        <BillStep
          isArriving={isArriving}
          scenario={scenario}
          cast={cast}
          onReplace={member =>
            go(
              { members: members.map(item => (item.role === member.role ? member : item)) },
              { replace: true },
            )
          }
          onDuel={() => goOn({ moves: '' })}
          onChangeScript={changeScript}
        />
      )
    }

    if ('winner' in duel) {
      return (
        <WinnerStep
          isArriving={isArriving}
          scenario={scenario}
          cast={cast}
          result={duel}
          onBack={() => go({ moves: null })}
          onNewScript={startOver}
        />
      )
    }

    return (
      <DuelStep
        scenario={scenario}
        cast={cast}
        duel={duel}
        // The films move from one pair to the next (index.css, "The duel").
        onChoose={side => goOn({ moves: `${moves ?? ''}${side}` })}
      />
    )
  }

  return (
    <div ref={screenRef} tabIndex={-1} className="outline-none">
      {renderStep()}
    </div>
  )
}
