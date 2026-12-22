import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'

// What every overlay needs while it is open: the page behind it stops
// scrolling, Escape closes it, and keyboard focus moves in, stays in, and
// returns to where it was. Put the returned ref on the element with
// role="dialog" and give it tabIndex={-1}.
export function useModal(onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement

    // A field with autoFocus already has it; otherwise start at the dialog.
    if (dialog && !dialog.contains(previous)) {
      dialog.focus({ preventScroll: true })
    }

    return () => {
      if (previous instanceof HTMLElement && !dialog?.contains(previous)) {
        previous.focus({ preventScroll: true })
      }
    }
  }, [])

  useEffect(() => {
    // Tab goes round inside the dialog instead of on to the page behind.
    const keepFocusInside = (event: KeyboardEvent) => {
      const dialog = dialogRef.current

      if (!dialog) {
        return
      }

      const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = items[0]
      const last = items.at(-1)
      const active = document.activeElement
      const isOutside = !dialog.contains(active)
      const target = event.shiftKey
        ? (isOutside || active === first || active === dialog) && last
        : (isOutside || active === last) && first

      if (target) {
        event.preventDefault()
        target.focus()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      } else if (event.key === 'Tab') {
        keepFocusInside(event)
      }
    }

    const { overflow } = document.body.style

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return dialogRef
}
