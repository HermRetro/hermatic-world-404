import * as art from './art.js'
import { ride } from '../../ride.js'
import { surfaceFrom } from './path.js'
import { ink, red, peach, cream } from '../../../../art/brush.js'
import { wood, iron } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round

export const staves = (b, x, y, w, h, tones = wood) => {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(tones.face, x, y, w, h)
  b.d(tones.light, x, y, R(w * 0.3), h)
  b.d(tones.dark, x + R(w * 0.75), y, w - R(w * 0.75), h)
  for (let u = 5; u < w; u += 6) b.d(tones.deep, x + u, y, 1, h)
}
const tubBack = art.sprite(34, 54, (b) => {
  // The bail she stands under, and the far rim.
  b.line(ink, 3, 33, 16, 5, 4)
  b.line(ink, 30, 33, 17, 5, 4)
  b.line(iron.face, 4, 33, 17, 5, 2)
  b.line(iron.dark, 30, 33, 18, 5, 2)
  b.disk(ink, 17, 4, 4)
  b.disk(iron.light, 17, 4, 3)
  b.disk(ink, 17, 4, 1)
  b.d(ink, 2, 32, 30, 14)
  b.d(wood.deep, 3, 33, 28, 13)
})
const tubFront = art.sprite(34, 54, (b) => {
  staves(b, 3, 36, 28, 16)
  b.d(peach, 3, 36, 28, 1)
  for (const y of [39, 47]) {
    b.d(ink, 2, y - 1, 30, 4)
    b.d(iron.face, 2, y, 30, 2)
    b.d(iron.light, 2, y, 11, 1)
  }
  b.d(ink, 5, 52, 24, 2)
})

/** A hermit crab looking over an edge at `y`. `up` from 0 to 1 is how much of it shows. */
export function crab(b, x, y, up, look) {
  const v = R(y - 9 * up)
  b.disk(ink, x + 2, v, 6, 5)
  b.disk('#a45658', x + 2, v, 5, 4)
  b.d('#ffb27e', x, v - 3, 4, 1)
  b.d('#6d3945', x + 3, v - 1, 3, 1)
  for (const side of [-3, 0]) {
    b.d(ink, x + side - 1, v - 7, 3, 5)
    b.d(cream, x + side, v - 7, 2, 2)
    b.d(ink, x + side + (look > 0 ? 1 : 0), v - 7, 1, 2)
  }
}

export const high = (it) => (it.ends[0].y <= it.ends[1].y ? 0 : 1)
const twinX = (it) => it.x + 36 * (it.side ?? 1)
const twinY = (it) => it.ends[0].y + it.ends[1].y - it.y

/**
 * A tub on a chain with another one as its counterweight: straight up or straight down. Water makes
 * hers the heavier one. Whatever else is in it makes it sink faster and rise slower.
 * Options: `to` (`[0, 20]`), `side` (-1 lets the other tub run to the left), `from`, `far`, `when`,
 * `halfway`, `sets`. Leave five squares of height above the upper end for its wheel.
 */
export const bucket = ride({
  w: 32,
  h: 40,
  word: prompts.climbIn,
  call: prompts.pull,
  ring: 'creak',
  toot: 'knock',
  seat: { y: 5 },
  deck: { half: 13, up: 5 },
  twin: true,
  pull: 0.1,
  bore: { w: 78, h: 62, x: 18 },
  run: 'chain',
  stride: 24,
  start(it, w) {
    const { x, y } = it.ends[high(it)]
    const roof = surfaceFrom(w, x + 18 * (it.side ?? 1), y - 60, 60, -1)
    it.wheelY = roof === null ? y - 92 : Math.max(y - 92, roof + 16)
  },
  pace(it, w) {
    const sinks = it.ty * it.way > 0
    const load = w.load(it)
    return Math.max(0.6, 1 + (sinks ? 0.15 : -0.12) * load)
  },
  step(it, w) {
    // Drops keep falling from it, more of them while it hurries.
    if (w.ticks % (it.v > 40 ? 9 : 90) === 0)
      w.puff({
        x: it.x,
        y: it.y,
        wide: 10,
        count: 1,
        vy: 10,
        gravity: 300,
        colors: ['#a5f3ee', '#5fb7c6'],
      })
  },
  depart(it, w) {
    w.noise('pour', it.x, it.y)
    w.puff({
      x: it.x + 6,
      y: it.y - 30,
      count: 12,
      spread: 16,
      vy: 60,
      gravity: 300,
      colors: ['#a5f3ee', '#5fb7c6', '#2f7f97'],
    })
  },
  arrive(it, w) {
    w.puff({ x: it.x, y: it.y - 3, wide: 14, count: 10, spread: 40, colors: ['#a5f3ee', '#5fb7c6'] })
  },
  post(b, end, it, w) {
    art.bellPost(b, end, w, -(it.side ?? 1), 28)
    if (end.which !== high(it)) return
    // The wheel both tubs hang from, on a frame that has been propped up twice.
    const x = end.x + 18 * (it.side ?? 1)
    const y = it.wheelY
    for (const side of [-1, 1]) {
      art.beam(b, x + side * 42, y + 2, end.y + 4, 7)
      b.line(ink, x + side * 39, y + 26, x + side * 22, y + 8, 4)
      b.line(wood.face, x + side * 39, y + 26, x + side * 22, y + 9, 2)
    }
    art.boards(b, x - 48, y - 1, 97, 8)
    b.d(iron.dark, x - 5, y - 5, 11, 14)
    art.wheel(b, x, y, 18, it.y / 18, iron, 8)
    b.d(ink, x - 40, y + 7, 9, 3)
    b.d(red, x - 39, y + 7, 7, 2)
  },
  live(it, b) {
    const shift = it.y
    art.chain(b, it.x, it.wheelY, it.y - 50, shift)
    art.chain(b, twinX(it), it.wheelY, twinY(it) - 50, -shift)
    const [x, y] = [twinX(it), twinY(it)]
    const moving = it.trip || it.bound !== null
    it.peek = Math.max(0, Math.min(1, (it.peek ?? 0) + (moving ? 0.05 : -0.03)))
    tubBack(b.ctx, x, y)
    if (it.peek > 0) crab(b, R(x), R(y) - 17, it.peek, it.x > x ? 1 : -1)
    tubFront(b.ctx, x, y)
  },
  paint: (it, b) => tubBack(b.ctx, it.x, it.y),
  near: (it, b) => tubFront(b.ctx, it.x, it.y),
})
