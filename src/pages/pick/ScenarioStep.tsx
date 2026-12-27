import { useState } from 'react'
import { ChoiceGroup } from '@/features/evening/ChoiceGroup'
import { COMPANIES, ENDINGS, PLACES, RISKS } from '@/features/evening/scenario'
import type { Scenario } from '@/features/evening/scenario'
import { ScriptSheet } from '@/features/evening/ScriptSheet'
import { TimeSlider } from '@/features/evening/TimeSlider'
import { useNow } from '@/shared/hooks/useNow'
import { useText } from '@/shared/i18n'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { ServicesChoice } from './ServicesChoice'

interface Props {
  initial: Scenario
  onCast: (scenario: Scenario) => void
}

// The questions and a slider on the left, the script they write on the right.
export function ScenarioStep({ initial, onCast }: Props) {
  const text = useText()
  const now = useNow()
  const [scenario, setScenario] = useState(initial)

  const change = (answer: Partial<Scenario>) =>
    setScenario(current => ({ ...current, ...answer }))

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
        <div className="space-y-4">
          <ChoiceGroup
            label={text.evening.whereQuestion}
            options={PLACES}
            names={text.evening.where}
            value={scenario.where}
            onChange={where => change({ where })}
          />
          {scenario.where === 'mine' && <ServicesChoice />}
        </div>
      </div>

      <ScriptSheet scenario={scenario} now={now}>
        <Button variant="paper" size="lg" className="w-full" onClick={() => onCast(scenario)}>
          {text.evening.cast}
        </Button>
      </ScriptSheet>
    </Container>
  )
}
