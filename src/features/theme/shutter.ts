// The shutter of a camera, made of glass: blades that lie round an opening,
// each over the next one, like those in the logo.

const BLADES = 6
const SECTOR = (2 * Math.PI) / BLADES
// The width of the shadow the blades throw into the opening.
const SHADOW = 46
// Where the light on the glass comes from: above, a little to the left.
const LIGHT = -2
// Points on each side of the opening; its sides are slightly curved.
const SIDE_POINTS = 5

export interface Shutter {
  // The middle of the opening, and how far its corners are from there.
  x: number
  y: number
  opening: number
  // How far the blades have turned, in radians.
  turn: number
  // How far from the middle the blades must stretch to cover the window.
  reach: number
}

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

function getEdges({ x, y, opening, turn, reach }: Shutter): Edge[] {
  const radius = reach * 1.1
  // Half of the angle that a side of the opening takes on the large circle.
  const half = Math.asin((opening * Math.sin(SECTOR / 2)) / radius)

  return Array.from({ length: BLADES }, (_, blade) => {
    const angle = turn + blade * SECTOR
    const start = angle + SECTOR / 2 - half

    return {
      x: x + opening * Math.cos(angle) - radius * Math.cos(start),
      y: y + opening * Math.sin(angle) - radius * Math.sin(start),
      radius,
      start,
      corner: start + 2 * half,
      end: start + 2 * half + (reach * 1.6) / radius,
    }
  })
}

// The opening as a CSS shape, to show the new page through.
export function getOpening(shutter: Shutter) {
  const points = getEdges(shutter).flatMap(({ x, y, radius, start, corner }) =>
    Array.from({ length: SIDE_POINTS }, (_, point) => {
      const angle = start + ((corner - start) * point) / SIDE_POINTS

      return `${(x + radius * Math.cos(angle)).toFixed(1)}px ${(y + radius * Math.sin(angle)).toFixed(1)}px`
    }),
  )

  return `polygon(${points.join(', ')})`
}

// Draws the glass over the old page. `strength` goes from 0, clear, to 1.
export function drawBlades(context: CanvasRenderingContext2D, shutter: Shutter, strength: number) {
  const { x, y, opening, turn, reach } = shutter
  const edges = getEdges(shutter)

  // Each blade lies between its own edge and that of the blade before, and
  // is lighter or darker than the page by the way it faces the light.
  edges.forEach((own, blade) => {
    const above = edges.at(blade - 1)

    if (!above) {
      return
    }

    const angle = turn + blade * SECTOR
    const facing = Math.cos(angle + SECTOR - LIGHT)
    const tint = facing > 0 ? '255 255 255' : '0 0 0'
    const fromX = x + opening * Math.cos(angle)
    const fromY = y + opening * Math.sin(angle)
    const glass = context.createLinearGradient(
      fromX,
      fromY,
      fromX + reach * 0.45 * Math.cos(angle + 0.66),
      fromY + reach * 0.45 * Math.sin(angle + 0.66),
    )

    glass.addColorStop(0, `rgb(${tint} / ${(0.1 + Math.abs(facing) * 0.3) * strength})`)
    glass.addColorStop(1, `rgb(${tint} / ${Math.abs(facing) * 0.1 * strength})`)
    context.fillStyle = glass
    context.beginPath()
    context.arc(own.x, own.y, own.radius, own.start, own.end)
    context.arc(above.x, above.y, above.radius, above.end, above.corner, true)
    context.fill()
  })

  // The shadow along the inner side of every edge: on the new page in the
  // opening, then on the next blade.
  for (const edge of edges) {
    const shadow = context.createRadialGradient(
      edge.x,
      edge.y,
      edge.radius - SHADOW,
      edge.x,
      edge.y,
      edge.radius,
    )

    shadow.addColorStop(0, 'rgb(0 0 0 / 0)')
    shadow.addColorStop(0.6, `rgb(0 0 0 / ${0.1 * strength})`)
    shadow.addColorStop(1, `rgb(0 0 0 / ${0.38 * strength})`)
    context.fillStyle = shadow
    context.beginPath()
    context.arc(edge.x, edge.y, edge.radius, edge.start, edge.end)
    context.arc(edge.x, edge.y, edge.radius - SHADOW, edge.end, edge.start, true)
    context.fill()
  }

  // The cut edges of the glass, which catch the light round the opening.
  const glow = context.createRadialGradient(x, y, opening * 0.8, x, y, opening + reach * 0.4)

  glow.addColorStop(0, `rgb(255 214 130 / ${strength})`)
  glow.addColorStop(0.4, `rgb(245 184 61 / ${0.6 * strength})`)
  glow.addColorStop(1, 'rgb(245 184 61 / 0)')
  context.beginPath()

  for (const { x: arcX, y: arcY, radius, start, end } of edges) {
    context.moveTo(arcX + radius * Math.cos(start), arcY + radius * Math.sin(start))
    context.arc(arcX, arcY, radius, start, end)
  }

  context.strokeStyle = glow
  context.lineJoin = 'round'
  context.globalAlpha = 0.22
  context.lineWidth = 9
  context.stroke()
  context.globalAlpha = 1
  context.lineWidth = 1.75
  context.stroke()
}
