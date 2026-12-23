import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { addMinutes } from '@/features/evening/argument'
import { castBill } from '@/features/evening/castBill'
import type { Member } from '@/features/evening/castBill'
import { ChoiceGroup } from '@/features/evening/ChoiceGroup'
import { COMPANIES, ENDINGS, RISKS } from '@/features/evening/scenario'
import type { Scenario } from '@/features/evening/scenario'
import { ScriptSheet } from '@/features/evening/ScriptSheet'
import { TimeSlider } from '@/features/evening/TimeSlider'
import { useNow } from '@/shared/hooks/useNow'
import { useText } from '@/shared/i18n'
import { formatRuntime, formatTime } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'

interface Props {
  initial: Scenario
  // The answers are final: worth keeping for the way back.
  onAnswer: (scenario: Scenario) => void
  onCast: (scenario: Scenario, members: Member[]) => void
}

// Three questions and a slider on the left, the script they write on the right.
export function ScenarioStep({ initial, onAnswer, onCast }: Props) {
  const text = useText()
  const now = useNow()
  const queryClient = useQueryClient()
  const [scenario, setScenario] = useState(initial)

  const casting = useMutation({
    mutationFn: (answers: Scenario) => castBill(queryClient, answers),
  })
  const { isPending, error, data: result, variables: asked } = casting

  const change = (answer: Partial<Scenario>) => {
    setScenario(current => ({ ...current, ...answer }))
    casting.reset()
  }

  const cast = (answers: Scenario) => {
    setScenario(answers)
    onAnswer(answers)
    casting.mutate(answers, {
      onSuccess: ({ members }) => {
        if (members.length > 0) {
          onCast(answers, members)
        }
      },
    })
  }

  const isNobody = !isPending && asked && result?.members.length === 0
  const enough = isNobody ? result.enoughTime : null

  return (
    <Container className="grid items-start gap-9 pb-16 pt-2 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16 lg:pt-8">
      <div className="space-y-7 lg:space-y-8">
        <div>
          <p className="type-label text-accent">{text.evening.eyebrow}</p>
          <h1 className="type-section mt-1">{text.evening.title}</h1>
        </div>

        <ChoiceGroup
          label={text.evening.whoQuestion}
          options={COMPANIES}
          names={text.evening.who}
          value={scenario.who}
          onChange={who => change({ who })}
        />
        <ChoiceGroup
          label={text.evening.afterQuestion}
          options={ENDINGS}
          names={text.evening.after}
          value={scenario.after}
          onChange={after => change({ after })}
        />
        <ChoiceGroup
          label={text.evening.riskQuestion}
          options={RISKS}
          names={text.evening.risk}
          value={scenario.risk}
          onChange={risk => change({ risk })}
        />
        <TimeSlider value={scenario.time} onChange={time => change({ time })} now={now} />
      </div>

      <div>
        <ScriptSheet scenario={scenario} now={now}>
          {/* Not `disabled` while casting: that would drop the keyboard focus. */}
          <Button
            variant="paper"
            size="lg"
            className="w-full"
            aria-disabled={isPending}
            onClick={() => !isPending && cast(scenario)}
          >
            {isPending ? text.evening.casting : text.evening.cast}
          </Button>
        </ScriptSheet>

        {error && (
          <div className="mt-4">
            <ErrorMessage error={error} onRetry={() => cast(scenario)} />
          </div>
        )}

        <div role="status">
          {isNobody && (
            <div className="mt-6">
              <h2 className="type-film">
                {enough
                  ? text.evening.tooShort(formatRuntime(asked.time) ?? '')
                  : text.evening.nobody}
              </h2>
              <p className="mt-2 text-ink/85">
                {enough
                  ? text.evening.tooShortText(
                      text.evening.after[asked.after].toLowerCase(),
                      formatRuntime(enough) ?? '',
                      formatTime(addMinutes(now, enough)),
                    )
                  : text.evening.nobodyText}
              </p>
              {enough && (
                <Button className="mt-4" onClick={() => cast({ ...asked, time: enough })}>
                  {text.evening.give(formatRuntime(enough) ?? '')}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Container>
  )
}
