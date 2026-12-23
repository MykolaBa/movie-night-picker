import { useId } from 'react'
import type { CSSProperties } from 'react'
import { useText } from '@/shared/i18n'
import { formatRuntime, formatTime } from '@/shared/lib/format'
import { addMinutes } from './argument'
import { isShortEvening, TIME } from './scenario'

interface Props {
  value: number
  onChange: (value: number) => void
  now: Date
}

// How much time there is, and when it would be over if it started now.
export function TimeSlider({ value, onChange, now }: Props) {
  const text = useText()
  const id = useId()
  const length = formatRuntime(value) ?? ''
  const end = text.evening.endsBy(formatTime(addMinutes(now, value)))
  const filled = ((value - TIME.min) / (TIME.max - TIME.min)) * 100

  return (
    <div>
      <label htmlFor={id} className="type-label text-muted">
        {text.evening.timeQuestion}
      </label>
      {/* The slider says all this itself (aria-valuetext). */}
      <p aria-hidden="true" className="mt-1 flex flex-wrap items-baseline gap-x-4">
        <span className="type-section text-accent">{length}</span>
        <span className="text-ink/85">
          {end}
          {isShortEvening(value) && `, ${text.evening.shortsOnly}`}
        </span>
      </p>
      <input
        id={id}
        type="range"
        min={TIME.min}
        max={TIME.max}
        step={TIME.step}
        value={value}
        onChange={event => onChange(Number(event.target.value))}
        aria-valuetext={`${length}, ${end}`}
        style={{ '--filled': `${filled}%` } as CSSProperties}
        className="slider block w-full max-w-2xl"
      />
    </div>
  )
}
