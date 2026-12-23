import { useId, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useText } from '@/shared/i18n'
import { formatDial, formatRuntime, formatTime } from '@/shared/lib/format'
import { addMinutes } from './argument'
import { TIME } from './scenario'

// Minutes per press of an arrow key.
const KEY_STEP = 5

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
  // The thumb goes exactly where the finger is; the answer is whole minutes.
  const [dragged, setDragged] = useState(value)
  const position = Math.round(dragged) === value ? dragged : value
  const filled = ((position - TIME.min) / (TIME.max - TIME.min)) * 100

  const move = (next: number) => {
    const inside = Math.min(TIME.max, Math.max(TIME.min, next))

    setDragged(inside)
    onChange(Math.round(inside))
  }

  // One minute at a time would take the keyboard for ever.
  const handleKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowRight: KEY_STEP,
      ArrowUp: KEY_STEP,
      ArrowLeft: -KEY_STEP,
      ArrowDown: -KEY_STEP,
      PageUp: 30,
      PageDown: -30,
    }
    const step = steps[event.key]

    if (step !== undefined) {
      event.preventDefault()
      // To the next round five: 2h 07m goes to 2h 10m.
      move((step > 0 ? Math.floor : Math.ceil)(value / KEY_STEP) * KEY_STEP + step)
    }
  }

  return (
    <div>
      <label htmlFor={id} className="type-label text-muted">
        {text.evening.timeQuestion}
      </label>
      {/* The slider says all this itself (aria-valuetext). */}
      {/* At the two ends, so that neither moves when the other changes. */}
      <p
        aria-hidden="true"
        className="mt-1 flex max-w-2xl items-baseline justify-between gap-4 tabular-nums"
      >
        <span className="type-section whitespace-nowrap text-accent">{formatDial(value)}</span>
        <span className="text-ink/85">{end}</span>
      </p>
      <input
        id={id}
        type="range"
        min={TIME.min}
        max={TIME.max}
        step="any"
        value={position}
        onChange={event => move(Number(event.target.value))}
        onKeyDown={handleKeyDown}
        aria-valuetext={`${length}, ${end}`}
        style={{ '--filled': `${filled}%` } as CSSProperties}
        className="slider block w-full max-w-2xl"
      />
    </div>
  )
}
