import { useState } from 'react'
import type { ReactNode } from 'react'
import { useText } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { formatTime } from '@/shared/lib/format'
import { addMinutes } from './argument'
import { isShortEvening } from './scenario'
import type { Scenario } from './scenario'

function getPartOfDay(hours: number) {
  if (hours >= 5 && hours < 12) {
    return 'morning'
  }

  if (hours >= 12 && hours < 17) {
    return 'day'
  }

  return hours >= 17 && hours < 23 ? 'evening' : 'night'
}

interface MarkProps {
  children: string
  // Changes all the time while the slider moves, so it is not drawn anew.
  steady?: boolean
}

// An answer inside the script, as if gone over with a marker. The marker is
// seen moving when the answer changes, not when the page opens.
function Mark({ children, steady = false }: MarkProps) {
  const [drawn, setDrawn] = useState({ answer: children, changes: 0 })

  if (drawn.answer !== children) {
    setDrawn({ answer: children, changes: drawn.changes + 1 })
  }

  const isMoving = !steady && drawn.changes > 0

  return (
    <mark
      // A new element starts the animation again.
      key={steady ? undefined : drawn.changes}
      className={cn(
        'box-decoration-clone bg-transparent bg-linear-to-r from-paper-mark to-paper-mark bg-size-[100%_100%] bg-no-repeat px-1 py-0.5 text-paper-ink',
        isMoving && 'animate-mark',
      )}
    >
      {children}
    </mark>
  )
}

interface Props {
  scenario: Scenario
  now: Date
  // The button that sets it going.
  children: ReactNode
}

// The answers retold as a page of a film script.
export function ScriptSheet({ scenario, now, children }: Props) {
  const text = useText()
  const { script, after } = text.evening
  const { who, risk, time, where } = scenario

  return (
    <section
      aria-label={script.label}
      className="flex flex-col bg-paper p-6 font-mono text-[0.9375rem] leading-7 text-paper-ink shadow-xl shadow-black/15 sm:p-8 lg:sticky lg:top-24 lg:min-h-[27rem]"
    >
      <div className="space-y-4">
        <p>
          {script.place} — {script.partOfDay[getPartOfDay(now.getHours())]}
        </p>
        <p>
          <Mark>{script.who[who]}</Mark>
          {script.sofa(formatTime(now))}
        </p>
        <p>
          {script.after}
          <Mark>{after[scenario.after].toLowerCase()}</Mark>.
        </p>
        <p>
          <Mark>{script.risk[risk]}</Mark>
          {isShortEvening(time) && ` ${script.shorts}`}
          {where === 'mine' && ` ${script.mine}`}
        </p>
        <p className="pt-2 text-center">
          {script.credits}
          <br />
          {script.by}
          <Mark steady>{formatTime(addMinutes(now, time))}</Mark>
        </p>
      </div>
      <div className="mt-auto pt-6 font-sans">{children}</div>
    </section>
  )
}
