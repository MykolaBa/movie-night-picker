// Draws the shutter of a camera over the whole window: metal blades that slide
// over one another and leave an opening in the middle, like the one in the logo.

const BLADES = 6
const SECTOR = (2 * Math.PI) / BLADES
// How far the opening turns between open and closed, in radians.
const TWIST = 1.5
// The width of the shadow a blade throws on what lies under it.
const SHADOW = 34
// Where the light on the metal comes from: above, a little to the left.
const LIGHT = -2

// The edge of a blade is an arc of a large circle. It starts at a corner of
// the opening, runs along its side to the next corner and on beyond the window.
interface Edge {
  x: number
  y: number
  radius: number
  start: number
  // Where the arc passes the next corner, and the next blade appears.
  corner: number
  end: number
}

// The edge that starts at the corner lying at `angle`; (0, 0) is the middle.
function getEdge(opening: number, reach: number, angle: number): Edge {
  const radius = reach * 1.1
  // Half of the angle at which the side of the opening is seen from the
  // middle of the large circle.
  const half = Math.asin((opening * Math.sin(SECTOR / 2)) / radius)
  const start = angle + SECTOR / 2 - half

  return {
    x: opening * Math.cos(angle) - radius * Math.cos(start),
    y: opening * Math.sin(angle) - radius * Math.sin(start),
    radius,
    start,
    corner: start + 2 * half,
    end: start + 2 * half + (reach * 1.6) / radius,
  }
}

const grey = (light: number) => {
  const value = Math.round(light)

  return `rgb(${value} ${value} ${value + 5})`
}

// `openness` goes from 1, nothing to be seen, to 0, closed.
export function drawShutter(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  openness: number,
) {
  const half = Math.hypot(width, height) / 2
  // Far enough for the sides of the opening, not only its corners.
  const opening = (half / Math.cos(SECTOR / 2)) * openness
  const angles = Array.from(
    { length: BLADES },
    (_, blade) => (1 - openness) * TWIST + blade * SECTOR,
  )
  const edges = angles.map(angle => getEdge(opening, half * 2, angle))

  context.save()
  context.translate(width / 2, height / 2)

  // Each blade lies between its own edge and that of the blade before.
  angles.forEach((angle, blade) => {
    const own = edges[blade]
    const above = edges.at(blade - 1)

    if (!own || !above) {
      return
    }

    // Brushed metal: each blade catches the light by the way it faces.
    const facing = (1 + Math.cos(angle + SECTOR - LIGHT)) / 2
    const x = opening * Math.cos(angle)
    const y = opening * Math.sin(angle)
    const metal = context.createLinearGradient(
      x,
      y,
      x + half * Math.cos(angle + 0.66),
      y + half * Math.sin(angle + 0.66),
    )

    metal.addColorStop(0, grey(30 + facing * 40))
    metal.addColorStop(0.45, grey(18 + facing * 26))
    metal.addColorStop(1, grey(9 + facing * 12))
    context.fillStyle = metal
    context.beginPath()
    context.arc(own.x, own.y, own.radius, own.start, own.end)
    context.arc(above.x, above.y, above.radius, above.end, above.corner, true)
    context.fill()
  })

  // The shadow along the inner side of every edge: on the page in the opening,
  // then on the next blade.
  for (const { x, y, radius, start, end } of edges) {
    const shadow = context.createRadialGradient(x, y, radius - SHADOW, x, y, radius)

    shadow.addColorStop(0, 'rgb(0 0 0 / 0)')
    shadow.addColorStop(0.6, 'rgb(0 0 0 / 0.2)')
    shadow.addColorStop(1, 'rgb(0 0 0 / 0.6)')
    context.fillStyle = shadow
    context.beginPath()
    context.arc(x, y, radius, start, end)
    context.arc(x, y, radius - SHADOW, end, start, true)
    context.fill()
  }

  // The bevels, gilded more and more as the shutter closes.
  const gilt = (1 - openness) ** 2
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, half)

  glow.addColorStop(0, `rgb(255 205 110 / ${gilt})`)
  glow.addColorStop(0.35, `rgb(232 170 60 / ${gilt * 0.7})`)
  glow.addColorStop(1, 'rgb(232 170 60 / 0)')
  context.beginPath()

  for (const { x, y, radius, start, end } of edges) {
    context.moveTo(x + radius * Math.cos(start), y + radius * Math.sin(start))
    context.arc(x, y, radius, start, end)
  }

  context.lineWidth = 2
  context.strokeStyle = 'rgb(86 86 92)'
  context.stroke()
  context.strokeStyle = glow
  context.stroke()
  context.restore()
}

// The camera finding its focus: a broken ring that turns and tightens round
// the button. `progress` goes from 0 to 1.
export function drawFocus(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number,
) {
  const eased = 1 - (1 - progress) ** 3
  const radius = 58 - 36 * eased

  context.save()
  context.translate(x, y)
  context.rotate(-1.4 * (1 - eased))
  context.lineCap = 'round'
  context.lineWidth = 2.5
  context.strokeStyle = `rgb(222 150 35 / ${Math.min(1, progress * 3)})`

  for (let blade = 0; blade < BLADES; blade++) {
    context.beginPath()
    context.arc(0, 0, radius, blade * SECTOR + 0.2, (blade + 1) * SECTOR - 0.2)
    context.stroke()
  }

  context.restore()
}
