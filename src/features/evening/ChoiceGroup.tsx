import { useId } from 'react'
import { cn } from '@/shared/lib/cn'

interface Props<T extends string> {
  label: string
  options: readonly T[]
  names: Record<T, string>
  value: T
  onChange: (value: T) => void
}

// One question with its answers, all in view and set like film titles. Real
// radio buttons under the labels, so arrow keys and screen readers work as
// people expect.
export function ChoiceGroup<T extends string>({
  label,
  options,
  names,
  value,
  onChange,
}: Props<T>) {
  const name = useId()

  return (
    <fieldset className="min-w-0">
      <legend className="type-label mb-1 text-muted">{label}</legend>
      <div className="flex flex-wrap gap-x-6 sm:gap-x-7">
        {options.map(option => (
          <label
            key={option}
            className={cn(
              'type-display relative border-b-2 pb-1 pt-2 text-2xl leading-tight transition-colors sm:text-3xl',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
              option === value
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-ink',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="absolute inset-0 cursor-pointer appearance-none outline-none"
            />
            {names[option]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
