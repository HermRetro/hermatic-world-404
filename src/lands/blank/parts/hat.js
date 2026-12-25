// The Hat, folded from a sheet of paper and large enough for a house. Standing, it is a hill of two slopes:
// she walks over it, and a line that leaves its tip or its foot goes on the way the slope went.
import { load } from '../../kit/parts/loads/load.js'
import { bothSides, square, turnToSide } from './placed.js'

const ink = '#11172f'
export const wide = 64
const tall = 32
const half = wide / 2
/** On a slope it slides down to where both its feet stand level, so fast. */
const slide = 130
// Much too big for her: on her head it comes down to her eyes.
const deep = 9

// How far below its tip the paper is, `u` pixels from the middle: the same steps as a stroke of the line.
const below = (u) => (u < 0 ? -u : u + 1)

const drawing = bothSides((d) => {
  for (let u = -half; u < half; u++) {
    const top = below(u)
    const x = u + half
    d(u < 0 ? '#fffdf2' : '#e9e4d4', x, top, 1, tall - top)
    d(ink, x, top - 1, 1, top > 1 ? 3 : 2)
  }
  // The brim is folded up, once from each side.
  d(ink, 9, tall - 9, wide - 18, 1)
  d('#d3cdc2', 10, tall - 8, wide - 20, 1)
  d(ink, 1, tall - 1, wide - 2, 1)
  for (let n = 0; n < 8; n++) d('#8f8c94', half + 11 - n, tall - 1 - n, 1, 1)
  // The crease down its middle, and what was on the sheet before it became a hat: a line of somebody's.
  for (let v = 3; v < tall - 10; v++) if (v % 5) d('#b9b4b0', half, v, 1, 1)
  for (let n = 0; n < 15; n++) d('#8f8c94', half + 4 + n, tall - 12 - (n % 7 < 3 ? 1 : 0), 1, 1)
})

const lying = (it, w) => w.carried !== it && !it.stuck && !it.broken

export function hat(more) {
  const spec = load({
    name: 'hat',
    w: wide,
    h: tall,
    weight: 0.5,
    paint: drawing,
    step(it, w) {
      turnToSide(it)
      if (!lying(it, w)) return
      const lean = (it.leanB ?? 0) - (it.leanA ?? 0)
      if (it.under && Math.abs(lean) > half / 2) it.vx = slide * Math.sign(lean)
      else square(it, w)
    },
    ...more,
  })
  const { kind } = spec
  const { paint } = kind
  return {
    ...spec,
    kind: {
      ...kind,
      floorAt: { kind: 'boards', slip: 260 },
      steps: 'paper',
      floor(it, x, w) {
        const u = Math.round(x) - it.x
        if (u < -half || u >= half || !lying(it, w)) return null
        const leaning = (it.leanA ?? 0) + (((it.leanB ?? 0) - (it.leanA ?? 0)) * (u + half)) / wide
        return it.y - tall + below(u) + leaning
      },
      paint(it, b, w, t) {
        if (w.carried !== it) return paint(it, b, w, t)
        b.ctx.save()
        b.ctx.translate(0, deep)
        paint(it, b, w, t)
        b.ctx.restore()
      },
    },
  }
}
