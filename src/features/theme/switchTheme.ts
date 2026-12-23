import { flushSync } from 'react-dom'
import { toggleTheme } from './store'

const DURATION = 550
const BLADES = 6
// Turns made while opening, in radians: a sixth of a circle.
const TWIST = Math.PI / 3
// The outline is worked out at this many moments; the browser fills the rest.
const FRAMES = 12

// The opening of a lens: a hexagon round (x, y) that turns as it grows.
function getIris(x: number, y: number, radius: number, progress: number) {
  const points = Array.from({ length: BLADES }, (_, blade) => {
    const angle = (blade / BLADES) * 2 * Math.PI + progress * TWIST
    const reach = radius * progress

    return `${x + reach * Math.cos(angle)}px ${y + reach * Math.sin(angle)}px`
  })

  return `polygon(${points.join(', ')})`
}

// Slow at both ends, so that the shape is seen before it fills the screen.
const ease = (time: number) => time * time * (3 - 2 * time)

let latest: ViewTransition | null = null

// Changes the theme through a lens that opens from the button, like the
// aperture in the logo: the new colours are seen inside it. Where the browser
// cannot do that, or people asked for less motion, the theme simply changes.
export function switchTheme(button: Element) {
  const root = document.documentElement

  if (
    !('startViewTransition' in document) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    toggleTheme()

    return
  }

  const box = button.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  // Far enough for the flat sides, not only the corners, to clear the screen.
  const radius =
    Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) /
    Math.cos(Math.PI / BLADES)

  // Read by index.css.
  root.dataset.iris = ''

  const transition = document.startViewTransition(() => flushSync(toggleTheme))

  latest = transition

  let opening: Animation | undefined

  transition.ready
    .then(() => {
      opening = root.animate(
        {
          clipPath: Array.from({ length: FRAMES + 1 }, (_, frame) =>
            getIris(x, y, radius, ease(frame / FRAMES)),
          ),
        },
        { duration: DURATION, fill: 'both', pseudoElement: '::view-transition-new(root)' },
      )
    })
    // Pressed again before it began, or the tab is hidden: the theme has
    // changed all the same.
    .catch(() => undefined)

  void transition.finished.finally(() => {
    // Left in place, its outline would cut into the next transition.
    opening?.cancel()

    if (latest === transition) {
      delete root.dataset.iris
    }
  })
}
