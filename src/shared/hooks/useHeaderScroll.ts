import { useEffect, useState } from 'react'

// Below this the page counts as "at the top".
const TOP_ZONE = 24
// The header never hides this close to the top…
const HIDE_AFTER = 160
// …and small jitters of the scroll position do not count as a direction.
const MIN_DELTA = 6

// Tells the header what the page is doing: resting at the top, and whether
// the reader is moving down (header gets out of the way) or back up.
export function useHeaderScroll() {
  const [state, setState] = useState({ atTop: true, hidden: false })

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0

      const y = window.scrollY
      const delta = y - lastY

      if (Math.abs(delta) >= MIN_DELTA) {
        lastY = y
      }

      setState(current => {
        const atTop = y < TOP_ZONE
        let { hidden } = current

        if (y < HIDE_AFTER) {
          hidden = false
        } else if (delta >= MIN_DELTA) {
          hidden = true
        } else if (delta <= -MIN_DELTA) {
          hidden = false
        }

        return atTop === current.atTop && hidden === current.hidden
          ? current
          : { atTop, hidden }
      })
    }

    // Scroll events fire far more often than the screen repaints.
    const handleScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return state
}
