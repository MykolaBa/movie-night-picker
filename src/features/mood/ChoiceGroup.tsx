import { useId } from 'react'
import { buttonStyles } from '@/shared/ui/buttonStyles'

interface Props<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
}

// One question with a few answers, all in view. Real radio buttons under the
// labels, so arrow keys and screen readers work as people expect.
export function ChoiceGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  const name = useId()

  return (
    <fieldset>
      <legend className="type-label mb-3 text-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <label
            key={option.value}
            className={buttonStyles({
              variant: option.value === value ? 'primary' : 'secondary',
              className:
                'relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
            })}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
