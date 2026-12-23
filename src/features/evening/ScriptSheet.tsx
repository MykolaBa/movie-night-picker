import type { ReactNode } from 'react'
import { useText } from '@/shared/i18n'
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

// An answer inside the script, as if gone over with a marker.
function Mark({ children }: { children: ReactNode }) {
  return (
    <mark className="box-decoration-clone bg-paper-mark px-1 py-0.5 text-paper-ink">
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
  const { who, risk, time } = scenario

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
        </p>
        <p className="pt-2 text-center">
          {script.credits}
          <br />
          {script.by}
          <Mark>{formatTime(addMinutes(now, time))}</Mark>
        </p>
      </div>
      <div className="mt-auto pt-6 font-sans">{children}</div>
    </section>
  )
}
