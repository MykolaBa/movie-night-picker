import { useEffect, useRef, useState } from 'react'
import { useCanHover } from './useMediaQuery'

// True once the mouse has rested on an element for `delay` ms, so sweeping
// across a grid does not start a preview on every card it passes. Always
// false on touch screens. Spread `handlers` on the element.
export function useHoverIntent(delay = 150) {
  const canHover = useCanHover()
  const [isActive, setIsActive] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handlers = {
    onMouseEnter: () => {
      if (canHover) {
        timerRef.current = setTimeout(() => setIsActive(true), delay)
      }
    },
    onMouseLeave: () => {
      clearTimeout(timerRef.current)
      setIsActive(false)
    },
  }

  return { isActive, handlers }
}
