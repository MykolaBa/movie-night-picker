import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CheckIcon, ChevronDownIcon } from './icons'

export interface DropdownOption {
  value: string
  label: string
}

interface Props {
  value: string
  options: DropdownOption[]
  onChange: (value: string) => void
  // Read by screen readers; the button itself shows the chosen option.
  label: string
}

const CLOSE_MS = 140
// Options after this one appear together, so long lists do not crawl in.
const STAGGERED_OPTIONS = 10

// A styled replacement for <select>: the native menu is drawn by the
// operating system and cannot be themed or animated. Behaves like a
// listbox: arrows, Home/End, Enter or Space to pick, Escape to close.
export function Dropdown({ value, options, onChange, label }: Props) {
  const [state, setState] = useState<'closed' | 'open' | 'closing'>('closed')
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const id = useId()
  const selectedIndex = Math.max(
    0,
    options.findIndex(option => option.value === value),
  )
  const selected = options[selectedIndex]
  const isOpen = state === 'open'

  const open = () => {
    clearTimeout(closeTimer.current)
    setActiveIndex(selectedIndex)
    setState('open')
  }

  // Plays the folding animation before the menu leaves the page.
  // focus: where to leave keyboard focus. 'keyboard' shows the focus ring
  // on the button, 'pointer' moves focus there quietly, false leaves it.
  const close = (focus: 'keyboard' | 'pointer' | false) => {
    setState(current => (current === 'closed' ? current : 'closing'))
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setState('closed'), CLOSE_MS)

    if (focus) {
      // Browsers that do not know the focusVisible option simply ignore it.
      buttonRef.current?.focus({
        focusVisible: focus === 'keyboard',
      } as FocusOptions)
    }
  }

  const choose = (index: number, via: 'keyboard' | 'pointer') => {
    onChange(options[index].value)
    close(via)
  }

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    listRef.current?.focus()

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Element

      if (!rootRef.current?.contains(target)) {
        close(false)

        // Another menu's button: let the click through, so one click
        // swaps one open menu for the other.
        if (target.closest('[aria-haspopup="listbox"]')) {
          return
        }

        // Like a native menu, a click outside only closes it: swallow the
        // click that follows so it does not also open a film underneath.
        const swallowClick = (clickEvent: MouseEvent) => {
          clickEvent.preventDefault()
          clickEvent.stopPropagation()
        }

        document.addEventListener('click', swallowClick, {
          capture: true,
          once: true,
        })
        // A drag that ends elsewhere produces no click; drop the trap then.
        setTimeout(
          () => document.removeEventListener('click', swallowClick, true),
          500,
        )
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  // Keep the highlighted option in view while moving with the keyboard.
  useEffect(() => {
    if (isOpen) {
      listRef.current
        ?.querySelector(`[data-index="${activeIndex}"]`)
        ?.scrollIntoView({ block: 'nearest' })
    }
  }, [isOpen, activeIndex])

  const handleButtonKeyDown = (event: KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      open()
    }
  }

  const handleListKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1
    const moves: Record<string, number> = {
      ArrowDown: Math.min(activeIndex + 1, last),
      ArrowUp: Math.max(activeIndex - 1, 0),
      Home: 0,
      End: last,
      PageDown: Math.min(activeIndex + 8, last),
      PageUp: Math.max(activeIndex - 8, 0),
    }

    if (event.key in moves) {
      event.preventDefault()
      setActiveIndex(moves[event.key])
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(activeIndex, 'keyboard')
    } else if (event.key === 'Escape') {
      // Close only the menu, not the dialog it sits in.
      event.preventDefault()
      event.stopPropagation()
      close('keyboard')
    } else if (event.key === 'Tab') {
      close(false)
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (isOpen ? close('pointer') : open())}
        onKeyDown={handleButtonKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${selected?.label}`}
        className={`flex h-10 cursor-pointer items-center gap-2 rounded-full bg-surface pl-4 pr-3 text-sm font-medium text-ink ring-1 transition hover:ring-accent ${
          isOpen ? 'ring-2 ring-accent' : 'ring-line'
        }`}
      >
        <span className="max-w-[9rem] truncate">{selected?.label}</span>
        <ChevronDownIcon
          className={`text-muted transition-transform duration-300 ${
            isOpen ? 'rotate-180 text-accent' : ''
          }`}
        />
      </button>

      {state !== 'closed' && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${activeIndex}`}
          onKeyDown={handleListKeyDown}
          className={`absolute left-0 top-full z-20 mt-2 max-h-72 min-w-full origin-top scrollbar-none overflow-y-auto overscroll-contain rounded-2xl bg-surface/95 p-1.5 shadow-2xl ring-1 ring-line backdrop-blur-xl focus:outline-none ${
            isOpen ? 'animate-menu-in' : 'pointer-events-none animate-menu-out'
          }`}
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex
            const isActive = index === activeIndex

            return (
              <li
                key={option.value}
                id={`${id}-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                onPointerEnter={() => setActiveIndex(index)}
                onClick={() => choose(index, 'pointer')}
                style={{
                  animationDelay: `${40 + Math.min(index, STAGGERED_OPTIONS) * 22}ms`,
                }}
                className={`relative flex animate-option-in cursor-pointer items-center justify-between gap-6 whitespace-nowrap rounded-xl py-2 pl-3 pr-2 text-sm transition-colors ${
                  isActive ? 'bg-raised text-ink' : 'text-muted'
                } ${isSelected ? 'font-semibold text-accent' : ''}`}
              >
                {/* An accent bar slides in next to the highlighted option. */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-accent transition-transform duration-200 ${
                    isActive ? 'scale-y-100' : 'scale-y-0'
                  }`}
                />
                {option.label}
                <CheckIcon
                  className={`shrink-0 transition duration-200 ${
                    isSelected ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                  }`}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
