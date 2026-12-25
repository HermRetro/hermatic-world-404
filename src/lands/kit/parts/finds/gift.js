import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { got } from '../../text/gained.js'
import { speck } from '../../paint/raster.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { hands } from '../../stance.js'
import { glint } from './moment.js'
import { prompts } from '../../../words.js'

const R = Math.round
const S = Math.sin

const tools = {
  handheld: ({ d }) => {
    d(ink, 5, 2, 14, 21)
    d('#c5b6b1', 6, 3, 12, 19)
    d('#fff5d9', 6, 3, 12, 1)
    d('#fff5d9', 6, 3, 1, 18)
    d(ink, 8, 5, 8, 8)
    d('#7ba56c', 9, 6, 6, 6)
    d('#c9dc9a', 9, 6, 3, 2)
    d('#33604a', 12, 9, 3, 3)
    d(ink, 8, 16, 1, 3)
    d(ink, 7, 17, 3, 1)
    d('#a45658', 14, 16, 2, 2)
    d('#a45658', 12, 18, 2, 2)
    d('#857d96', 8, 20, 4, 1)
  },
  cable: ({ d, disk }) => {
    disk(ink, 12, 13, 10, 9)
    disk('#c4545c', 12, 13, 9, 8)
    disk('#ffb0a0', 11, 11, 7, 5)
    disk('#c4545c', 12, 13, 7, 6)
    disk('#7c2f45', 13, 14, 6, 5)
    disk('#c4545c', 12, 13, 5, 4)
    disk(ink, 12, 13, 4, 3)
    d('#c4545c', 18, 18, 4, 2)
    d(ink, 17, 17, 6, 1)
    d(ink, 19, 1, 4, 9)
    d('#ffcf6d', 20, 2, 2, 5)
    d('#fff3bb', 20, 2, 1, 2)
    d('#c4545c', 20, 7, 2, 5)
  },
  umbrella: ({ d, disk }) => {
    disk(ink, 12, 12, 11, 10)
    disk('#c4545c', 12, 12, 10, 9)
    d('#ffcc87', 9, 3, 6, 9)
    d('#ffcc87', 8, 5, 8, 7)
    d('#7c2f45', 18, 6, 3, 6)
    d('#ffb0a0', 4, 6, 3, 3)
    d(ink, 11, 1, 2, 3)
    // Nothing of the dome lies below its hem.
    for (const [x, n] of [
      [2, 12],
      [8, 13],
      [15, 13],
      [21, 12],
    ])
      d(ink, x, n - 1, 2, 2)
  },
}
// Below the hem there is only the stick.
function finished(name, ctx, b) {
  tools[name](b)
  if (name !== 'umbrella') return
  ctx.clearRect(0, 13, 24, 11)
  b.d(ink, 1, 12, 22, 1)
  b.d(ink, 11, 13, 3, 9)
  b.d('#c57351', 12, 13, 1, 8)
  b.d(ink, 12, 20, 5, 4)
  b.d('#c57351', 13, 21, 3, 2)
}

const painted = new Map()
/** A tool in the colours it had, or as it looks once it is hers: black, white and a white line round it. */
function toolImage(name, hers) {
  const key = name + hers
  if (painted.has(key)) return painted.get(key)
  const image = canvas(26, 26)
  const ctx = image.getContext('2d')
  ctx.translate(1, 1)
  finished(name, ctx, brush(ctx, 71))
  if (hers) drain(ctx)
  painted.set(key, image)
  return image
}
function drain(ctx) {
  const was = ctx.getImageData(0, 0, 26, 26)
  const solid = (x, y) => x >= 0 && y >= 0 && x < 26 && y < 26 && was.data[(y * 26 + x) * 4 + 3] > 0
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, 26, 26)
  for (let y = 0; y < 26; y++)
    for (let x = 0; x < 26; x++) {
      const i = (y * 26 + x) * 4
      const [r, g, b] = was.data.slice(i, i + 3)
      const rim = solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)
      if (!solid(x, y) && !rim) continue
      ctx.fillStyle = !solid(x, y) || r * 0.3 + g * 0.59 + b * 0.11 > 150 ? '#ffffff' : '#000000'
      ctx.fillRect(x, y, 1, 1)
    }
}
function drawTool(ctx, name, x, y, hers = 0) {
  const image = toolImage(name, false)
  if (hers < 1) ctx.drawImage(image, x - 13, y - 25)
  const rows = R(26 * hers)
  if (rows) ctx.drawImage(toolImage(name, true), 0, 0, 26, rows, x - 13, y - 25, 26, rows)
}

const keepers = {
  // Under glass, on a stand with a brass plate. The glass swings up and stays up.
  case: {
    h: 50,
    up: 25,
    paint(b, x, y, open) {
      const { d } = b
      d(ink, x - 20, y - 24, 40, 5)
      d('#c57351', x - 19, y - 23, 38, 3)
      d(peach, x - 19, y - 23, 38, 1)
      d(ink, x - 15, y - 19, 30, 20)
      d('#6d3945', x - 14, y - 19, 28, 18)
      d('#8a4a4c', x - 14, y - 19, 4, 18)
      d('#4c2c40', x + 9, y - 19, 5, 18)
      d(ink, x - 7, y - 13, 14, 6)
      d('#ffcf6d', x - 6, y - 12, 12, 4)
      d('#a8554c', x - 4, y - 10, 8, 1)
      d(ink, x - 18, y - 3, 36, 5)
      d('#9f514b', x - 17, y - 2, 34, 3)
      const lift = R(20 * open)
      d('#8d5270', x - 12, y - 26, 24, 2)
      return { glass: lift }
    },
    glass(b, x, y, open) {
      const { d } = b
      const low = y - 24 - R(27 * open)
      d('#a59cb4', x - 17, low - 27, 34, 1)
      d('#a59cb4', x - 17, low - 27, 1, 27)
      d('#605878', x + 16, low - 27, 1, 27)
      d('#605878', x - 17, low - 1, 34, 1)
      d('#d8f4ff', x - 14, low - 24, 1, 14)
      d('#d8f4ff', x - 12, low - 24, 1, 7)
      d('#ffcf6d', x - 2, low - 30, 4, 3)
      if (open > 0.05) {
        // Two rods hold it.
        for (const u of [-17, 16]) d('#a85c50', x + u, low, 1, y - 24 - low)
      }
    },
  },
  // A heap of straw and thread that somebody was very proud of.
  nest: {
    h: 28,
    up: 7,
    paint(b, x, y) {
      const { d, disk } = b
      disk(ink, x, y - 5, 21, 7)
      disk('#7a4338', x, y - 5, 20, 6)
      disk(ink, x, y - 9, 14, 3)
      for (let i = 0; i < 26; i++) {
        const u = R((speck(i, 1, 8) - 0.5) * 36)
        const v = R(speck(i, 2, 8) * 8)
        const color = ['#c37746', '#ffcc87', '#a85c50', '#4a9392'][i % 9 === 4 ? 3 : i % 3]
        if (Math.abs(u) < 11 && v > 5) continue
        d(color, x + u - 3, y - 1 - v, 4 + (i % 4), 1)
      }
    },
  },
  // Two small pink hands hold it up; whoever they belong to is drawn by somebody else.
  hands: {
    h: 40,
    up: 14,
    paint(b, x, y) {
      for (const side of [-1, 1]) {
        const u = x + side * 9 - 2
        b.d(ink, u - 1, y - 17, 6, 6)
        b.d('#e8a59a', u, y - 16, 4, 4)
        b.d('#ffd0bc', u, y - 16, 4, 1)
        for (const n of [0, 2]) b.d(ink, u + n + 1, y - 17, 1, 2)
      }
    },
  },
  // A cardboard box with the lid off.
  box: {
    h: 34,
    up: 12,
    paint(b, x, y) {
      const { d } = b
      d(ink, x - 17, y - 15, 34, 17)
      d('#a8703f', x - 16, y - 14, 32, 15)
      d('#c98d55', x - 16, y - 14, 20, 15)
      d('#efc68a', x - 16, y - 14, 32, 1)
      d('#7a4a35', x - 16, y - 4, 32, 1)
      d(ink, x - 22, y - 16, 8, 3)
      d('#c98d55', x - 21, y - 15, 6, 1)
      d(ink, x + 14, y - 16, 8, 3)
      d('#efc68a', x + 15, y - 15, 6, 1)
    },
  },
}

/** One of these, or what somebody has drawn for a place of its own. */
const holds = (from) => (typeof from === 'string' ? keepers[from] : from)

// It hops onto her head, and its colours run out of it.
const pause = 2.3
const present = {
  layer: 0,
  reach: 16,
  start(it, w) {
    it.given = w.gear.has(it.gear) ? -99 : null
  },
  both: true,
  prompt: (it, w) => (it.given === null && w.meets(it) && w.hero.ground ? prompts.take : null),
  use(it, w, h) {
    it.given = w.time
    w.gear.give(it.gear)
    got(w, 'gear:' + it.gear)
    if (it.sets) w.set(it.land, it.sets, true, true)
    Object.assign(h, { vx: 0, vy: 0, low: false, sit: 0, buffer: 0 })
    h.ride = {
      land: it.land.id,
      stance: 'gift',
      from: [it.x, it.y - holds(it.from).up],
      step(hero) {
        hero.vx = hero.vy = 0
        if (w.time - it.given > pause) hero.ride = null
      },
    }
    return 'gear'
  },
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    const keeper = holds(it.from)
    if (it.from === 'hands' && it.given !== null) return
    const open = it.given === null ? 0 : Math.min(1, (w.time - it.given) * 2.4)
    keeper.paint(b, x, y, open)
    if (it.given === null) {
      const hover = keeper.up + (w.reduced ? 0 : R(0.8 + 0.8 * S(w.time * 1.6)))
      drawTool(b.ctx, it.gear, x, y - (it.from === 'hands' ? hover : keeper.up))
      glint(b, w, x + 3, y - keeper.up, 20, 20)
      emit(b.ctx, x, y - keeper.up - 12, 46, gold, 0.8)
    }
    keeper.glass?.(b, x, y, open)
  },
  near(it, b, w) {
    const age = w.time - it.given
    if (it.given === null || age > pause) return
    const { hero: h } = w
    const { x, y } = hands(h).load
    const u = w.reduced ? 1 : Math.min(1, age * 3)
    // Long rays that stand still, short ones between them.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI
      const from = 19
      const far = from + (i % 2 ? 5 : 11) * u
      const [c, s] = [Math.cos(a), S(a)]
      // None of them across her face.
      if (s > 0.1) continue
      b.line(i % 2 ? '#ffcf6d' : cream, x + from * c, y - 12 + from * s, x + far * c, y - 12 + far * s)
    }
    drawTool(b.ctx, it.gear, x, y, clamp((age - 0.8) / 0.8, 0, 1))
  },
  light: (it) => ({ x: it.x, y: it.y - 24, radius: it.given === null ? 46 : 0.01 }),
}
/**
 * The moment she gets a tool: E takes it out of what holds it, it hops onto her head, its colours run
 * out of it, and it is hers. Event `gear`.
 *
 *   g: gift({ gear: 'umbrella', from: 'nest' })
 *
 * - `gear` handheld, cable or umbrella
 * - `from` `case` (glass on a stand), `nest`, `box`, or `hands` for somebody who holds it out: put it
 *   before them with `dx` and `dy`; or a drawing of your own, `{ h, up, paint(b, x, y, open), glass? }`, on
 *   which it lies `up` pixels high. `open` goes from 0 to 1 once she has it
 * - `when` signals it waits for, `sets` a signal kept for good
 *
 * @param {{ from?: string | { h: number, up: number, paint: Function, glass?: Function }, [more: string]: any }} options
 */
export const gift = ({ from = 'case', ...own }) => ({
  kind: present,
  w: 32,
  h: holds(from).h,
  from,
  ...own,
})
