import { flushSync } from 'react-dom'
import { drawBlades, getOpening, type Shutter } from './shutter'
import { toggleTheme } from './store'

const DURATION = 720
// Turns made while opening, in radians.
const TWIST = 1.9
// The outline of the opening is worked out at this many moments.
const FRAMES = 36
// The most pixels the glass is drawn with.
const MAX_PIXELS = 900_000

const easeInOut = (time: number) => (time < 0.5 ? 2 * time ** 2 : 1 - (2 - 2 * time) ** 2 / 2)

let latest: ViewTransition | null = null
let stopListening = () => {}

// The shutter opens at the button and drifts to the middle of the window as it
// grows, so that all of its blades come into view.
function getShutter(button: DOMRect, progress: number): Shutter {
  const { innerWidth: width, innerHeight: height } = window
  const reach = Math.hypot(width, height)
  const eased = easeInOut(progress)
  const drift = Math.min(1, eased * 1.6)
  const from = { x: button.left + button.width / 2, y: button.top + button.height / 2 }

  return {
    x: from.x + (width / 2 - from.x) * drift,
    y: from.y + (height / 2 - from.y) * drift,
    // Far enough for the sides of the opening, not only its corners.
    opening: (reach / 2 / Math.cos(Math.PI / 6)) * eased,
    turn: TWIST * eased,
    reach,
  }
}

function createCanvas() {
  const canvas = document.createElement('canvas')
  // Sharper than this is not seen in motion, but costs frames: on phones with
  // their dense screens, and on large windows.
  const density = Math.min(
    window.devicePixelRatio,
    1.5,
    Math.sqrt(MAX_PIXELS / (window.innerWidth * window.innerHeight)),
  )

  canvas.width = window.innerWidth * density
  canvas.height = window.innerHeight * density
  canvas.setAttribute('aria-hidden', 'true')
  // Placed and named for the transition by index.css.
  canvas.dataset.shutter = ''
  canvas.getContext('2d')?.scale(density, density)

  return canvas
}

// Changes the theme through a camera shutter whose blades are the page itself:
// it is cut into glass blades that turn and slide away from the button, and the
// page in its new colours is under them. Where the browser cannot do that, or
// people asked for less motion, the theme simply changes.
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
  const canvas = createCanvas()
  const context = canvas.getContext('2d')

  // Read by index.css.
  root.dataset.shutterOpens = ''

  // While it runs, the browser gives presses to the document and not to what is
  // on the page, so a second press of the button is recognised by its place.
  const pressAgain = (event: MouseEvent) => {
    if (
      event.target === root &&
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom
    ) {
      switchTheme(button)
    }
  }

  stopListening()
  document.addEventListener('click', pressAgain)
  stopListening = () => document.removeEventListener('click', pressAgain)

  const transition = document.startViewTransition(() => {
    flushSync(toggleTheme)
    document.body.append(canvas)
  })
  const animations: Animation[] = []

  latest = transition

  transition.ready
    .then(() => {
      const steps = Array.from({ length: FRAMES + 1 }, (_, step) => step / FRAMES)
      const timing = { duration: DURATION, fill: 'both' } as const
      const opening = root.animate(
        { clipPath: steps.map(step => getOpening(getShutter(box, step))) },
        { ...timing, pseudoElement: '::view-transition-new(root)' },
      )
      // The old page is drawn into the turn; it grows to keep its corners
      // out of sight.
      const turning = root.animate(
        {
          transform: steps.map(step => {
            const eased = easeInOut(step)

            return `rotate(${4 * eased}deg) scale(${1 + 0.16 * eased})`
          }),
        },
        { ...timing, pseudoElement: '::view-transition-old(root)' },
      )

      button.firstElementChild?.animate(
        { rotate: ['-120deg', '0deg'], scale: ['0.3', '1'] },
        { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
      )
      animations.push(opening, turning)

      const start = performance.now()
      const draw = (now: number) => {
        if (!canvas.isConnected || !context) {
          return
        }

        const progress = Math.min(1, Math.max(0, now - start) / DURATION)

        // One clock for the opening and for the glass round it.
        animations.forEach(animation => {
          animation.currentTime = progress * DURATION
        })
        context.clearRect(0, 0, window.innerWidth, window.innerHeight)
        drawBlades(context, getShutter(box, progress), Math.min(1, progress * 8))

        if (progress < 1) {
          requestAnimationFrame(draw)
        }
      }

      requestAnimationFrame(draw)
    })
    // Pressed again before it began, or the tab is hidden: the theme has
    // changed all the same.
    .catch(() => undefined)

  void transition.finished.finally(() => {
    // Left in place, they would cut into the next transition.
    animations.forEach(animation => animation.cancel())
    canvas.remove()

    if (latest === transition) {
      stopListening()
      delete root.dataset.shutterOpens
    }
  })
}
