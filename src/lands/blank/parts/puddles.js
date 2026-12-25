// In the lowest place of the floor stands ink, and on the other side of the paper, at the same place, stands
// what is left when all ink has run out of something: white. Whoever has waded through leaves prints.
import { vessel } from '../../kit/parts/water/vessel.js'
import { across, down, fold, puddle, sheet } from '../look/places.js'
import { opposite } from './line/strokes.js'

const { left, right, row } = puddle
const tones = {
  ink: { skin: '#555073', glint: '#3a3656', shallow: '#11172f', deep: '#0b0f22' },
  white: { skin: '#fffdf2', glint: '#fffdf2', shallow: '#e9e4d4', deep: '#d3cdc2' },
}
const still = (id, from, to, tone) =>
  vessel({ id, parts: [[from, row, to, row]], tone, wave: 0.6, era: 'now' })

/** So many steps her soles stay wet, so far apart are they, and so long does one print take to dry. */
const [soles, stride, drying] = [16, 15, 9]
const most = 40

const steps = {
  always: true,
  layer: -6,
  start(it) {
    Object.assign(it, { wet: 0, last: 0, left: [] })
  },
  step(it, w) {
    const h = w.hero
    while (it.left.length && w.time - it.left[0].at > drying) it.left.shift()
    if (!h || h.old) return
    if (w.levelAt(Math.round(h.x), Math.round(h.y) - 2) !== null) {
      Object.assign(it, { wet: soles, last: h.x })
      return
    }
    if (!it.wet || !h.ground || Math.abs(h.x - it.last) < stride) return
    it.left.push({
      x: Math.round(h.x),
      y: Math.round(h.y),
      at: w.time,
      wet: it.wet,
      way: h.x < it.last ? -1 : 1,
    })
    if (it.left.length > most) it.left.shift()
    it.last = h.x
    it.wet--
  },
  paint(it, b, w) {
    for (const { x, y, at, wet, way } of it.left) {
      // Dry prints get thinner from the heel on. Nothing fades in and out.
      const long = Math.ceil((wet > 5 ? 7 : 5) * Math.min(1, (1.3 * (drying - w.time + at)) / drying))
      if (long < 1) continue
      const back = x < fold
      b.d(back ? '#e9e4d4' : '#11172f', way > 0 ? x + 4 - long : x - 4, back ? y : y + 2, long, 2)
    }
  },
}
// They are as wide as the sheet with both its sides, so that a print is seen wherever it is.
export const puddles = [
  still('ink', left, right, tones.ink),
  still('white', opposite(right), opposite(left), tones.white),
  {
    kind: steps,
    id: 'prints',
    x: fold,
    y: down(sheet.rows),
    w: 2 * (across(sheet.right) - fold),
    h: down(sheet.rows) - down(0),
  },
]
