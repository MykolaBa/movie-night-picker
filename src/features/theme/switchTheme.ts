import { drawFocus, drawShutter } from './shutter'
import { toggleTheme } from './store'

// In milliseconds. The press, then the shutter itself: a little over a second.
const FOCUS = 260
const CLOSE = 480
// Closed for long enough for the colours behind it to settle.
const HOLD = 160
const OPEN = 620

// Sharper on closing, softer on opening, as a spring would do it.
const easeClose = (time: number) => time ** 2.4
const easeOpen = (time: number) => (time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2)

// Presses again while the shutter is at work; null when it is not.
let pressAgain: (() => void) | null = null

function press(button: Element) {
  button.animate(
    { scale: ['1', '0.78', '1.08', '1'], offset: [0, 0.4, 0.75, 1] },
    { duration: FOCUS + 120, easing: 'ease-out' },
  )
}

// Changes the theme behind the closed shutter of a camera: the button is
// pressed, the blades close over the page and open on it in its new colours.
// For people who asked for less motion the theme simply changes.
export function switchTheme(button: Element) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    toggleTheme()

    return
  }

  press(button)

  if (pressAgain) {
    pressAgain()

    return
  }

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    toggleTheme()

    return
  }

  const width = window.innerWidth
  const height = window.innerHeight
  // Sharper than this is not seen in motion, but costs a phone its frames.
  const density = Math.min(window.devicePixelRatio, 1.5)
  const box = button.getBoundingClientRect()

  canvas.width = width * density
  canvas.height = height * density
  canvas.setAttribute('aria-hidden', 'true')
  canvas.dataset.shutter = ''
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none'
  context.scale(density, density)
  document.body.append(canvas)

  let phase: 'focus' | 'close' | 'hold' | 'open' = 'focus'
  let phaseStart = performance.now()
  let openness = 1
  // Where the blades stood when they last set off.
  let from = 1

  const enter = (next: typeof phase, now: number) => {
    phase = next
    phaseStart = now
    from = openness
  }

  // A second press takes the first one back: blades that were closing open
  // again on the same colours, and blades that were opening close once more.
  pressAgain = () => {
    if (phase === 'hold') {
      toggleTheme()

      return
    }

    enter(phase === 'open' ? 'close' : 'open', performance.now())
  }

  const frame = (now: number) => {
    const elapsed = Math.max(0, now - phaseStart)

    context.clearRect(0, 0, width, height)

    if (phase === 'focus') {
      drawFocus(context, box.left + box.width / 2, box.top + box.height / 2, Math.min(1, elapsed / FOCUS))

      if (elapsed >= FOCUS) {
        enter('close', now)
      }
    } else if (phase === 'close') {
      openness = from * (1 - easeClose(Math.min(1, elapsed / CLOSE)))

      if (elapsed >= CLOSE) {
        enter('hold', now)
        // The closed shutter is painted first, the page changes behind it.
        requestAnimationFrame(() => toggleTheme())
      }
    } else if (phase === 'hold') {
      if (elapsed >= HOLD) {
        enter('open', now)
      }
    } else {
      openness = from + (1 - from) * easeOpen(Math.min(1, elapsed / OPEN))

      if (elapsed >= OPEN) {
        canvas.remove()
        pressAgain = null

        return
      }
    }

    if (openness < 1) {
      drawShutter(context, width, height, openness)
    }

    requestAnimationFrame(frame)
  }

  requestAnimationFrame(frame)
}
