import { useEffect } from 'react'

// What every overlay needs while it is open: the page behind it stops
// scrolling, and Escape closes it.
export function useModal(onClose: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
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
}
