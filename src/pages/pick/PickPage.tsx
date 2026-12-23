import { useLayoutEffect, useRef } from 'react'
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

// Tonight's bill: a short script of the evening, five films cast for it, and a
// duel for those who cannot decide. Which of these is shown, and with what, is
// all in the address (features/evening/address.ts).
export function PickPage() {
  const text = useText()
  usePageTitle(text.evening.title)
  useOwnScroll()

  const [params, setParams] = useSearchParams()
  const evening = readEvening(params)
  const step = getStep(evening)
  const { scenario, members, moves } = evening

  const go = (next: Partial<Evening>, options?: NavigateOptions) =>
    setParams(toParams({ ...evening, ...next }), options)
  const changeScript = () => go({ members: [], isCasting: false, moves: null })
  const startOver = () => go({ scenario: DEFAULT_SCENARIO, members: [], moves: null })

  const { byId, isComplete, error, refetch } = useMovieDetails(members.map(({ id }) => id))
  // A film removed from TMDB since the link was made is left out.
  const cast = members.flatMap(({ role, id }) => {
    const movie = byId.get(id)

    return movie ? [{ role, movie }] : []
  })

  // Each screen starts at its top, and the keyboard and screen readers go on
  // from there: the button pressed on the one before is gone.
  const screenRef = useRef<HTMLDivElement>(null)
  const screen = `${step} ${moves ?? ''}`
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
            go({ scenario: answers, isCasting: true }, { viewTransition: true })
          }}
        />
      )
    }

    if (step === 'casting') {
      return (
        <CastingStep
          scenario={scenario}
          // In place of this screen, so Back goes to the script.
          onDone={bill => go({ members: bill }, { replace: true, viewTransition: true })}
          onGiveTime={time => go({ scenario: { ...scenario, time } }, { replace: true })}
          onChangeScript={changeScript}
        />
      )
    }

    if (!isComplete) {
      return step === 'duel' ? null : <FilmBanner />
    }

    const duel = moves === null ? null : playDuel(cast, moves)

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
          scenario={scenario}
          cast={cast}
          onReplace={member =>
            go(
              { members: members.map(item => (item.role === member.role ? member : item)) },
              { replace: true },
            )
          }
          onDuel={() => go({ moves: '' }, { viewTransition: true })}
          onChangeScript={changeScript}
        />
      )
    }

    if ('winner' in duel) {
      return (
        <WinnerStep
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
        onChoose={side => go({ moves: `${moves ?? ''}${side}` }, { viewTransition: true })}
      />
    )
  }

  return (
    <div ref={screenRef} tabIndex={-1} className="outline-none">
      {renderStep()}
    </div>
  )
}
