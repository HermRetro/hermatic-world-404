import * as art from '../../kit/parts/rides/art.js'
import { along } from '../../kit/parts/rides/rails.js'
import { surfaceFrom, footAt } from '../../kit/parts/rides/path.js'
import { speck } from '../../kit/paint/raster.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { lift } from './shaft.js'

// A platform with a pump handle that hangs from a rail over the whole of the Crystal Caverns. The rail runs behind
// the largest of the hanging stones, so from below one sees who is on it only now and then.
const R = Math.round
const { iron, brass } = art
/** How far the rail is above her feet. */
const over = 66

const basket = art.sprite(50, 74, (b) => {
  for (const u of [8, 40]) {
    b.line(ink, u, 60, u, 10, 4)
    b.line(iron.face, u + 1, 60, u + 1, 10, 2)
    b.d(iron.light, u + 1, 10, 1, 50)
  }
  art.boards(b, 4, 60, 42, 6)
  b.d(ink, 6, 66, 38, 4)
  b.d(iron.dark, 7, 66, 36, 3)
})

export const cart = lift({
  w: 46,
  h: 60,
  soil: 'teal',
  word: prompts.climbOn,
  bare: true,
  stance: 'crank',
  seat: { y: 8 },
  bore: { w: 60, h: 78 },
  pull: 0.15,
  run: 'wheels',
  stride: 48,
  aboard: (it) => (it.trip.turn = it.travel / 34),
  track(b, it, from, to, w) {
    const { line } = it
    along(line, from - 60, to + 60, ({ x, y }, s) => s > 40 && hang(b, w, R(x), R(y) - over), 76)
    along(line, from, to, ({ x, y }, s) => {
      const v = R(y) - over
      b.d(ink, R(x), v - 2, 2, 8)
      b.d(iron.dark, R(x), v + 1, 2, 4)
      b.d(s % 60 < 2 ? ink : iron.light, R(x), v - 1, 2, 2)
    })
  },
  post(b, end, it, w) {
    // The rail ends in a post at both doors.
    if (end.which > 1) return
    const u = end.x + (end.which ? 26 : -26)
    const foot = footAt(w, u, end.y, 40) ?? end.y
    art.beam(b, u, end.y - over - 6, foot + 3, 6, iron)
    art.lamp(b, u, end.y - over + 6, lit(it, end, w))
    if (lit(it, end, w)) emit(b.ctx, u, end.y - over + 14, 60)
  },
  paint(it, b) {
    basket(b.ctx, it.x, it.y + 6)
    for (const u of [-16, 16]) {
      const v = R(it.y) - over + R(slope(it) * u)
      art.wheel(b, it.x + u, v - 4, 5, (it.travel * it.tx) / 5, iron, 4)
    }
    // The handle goes up and down with her hands.
    const u = R(it.x + 13 * it.way)
    const y = R(it.y) - 8
    b.d(ink, u - 2, y - 17, 5, 18)
    b.d(brass.face, u - 1, y - 16, 3, 16)
    const rock = R(Math.sin((it.travel / 34) * Math.PI * 2) * 4)
    b.line(ink, u - 9, y - 18 - rock, u + 9, y - 18 + rock, 4)
    b.line(brass.light, u - 9, y - 17 - rock, u + 9, y - 17 + rock, 2)
    b.d(peach, u - 10, y - 18 - rock, 3, 3)
  },
})

// From the roof of the cave as long as there is one, on trestles outside.
function hang(b, w, x, y) {
  const roof = surfaceFrom(w, x, y, 170, -1)
  if (roof === null) return art.hold(b, w, x, y, { far: 220, depth: 5, tones: iron })
  art.chain(b, x, roof - 2, y + 2)
  b.d(ink, x - 5, roof - 3, 11, 6)
  b.d(iron.dark, x - 4, roof - 2, 9, 4)
  b.d(iron.light, x - 4, roof - 2, 9, 1)
}

const slope = (it) => (it.tx ? it.ty / it.tx : 0)

/** Its lamp at one end burns while the cart is there, and answers for a moment when somebody rings at the other. */
function lit(it, end, w) {
  if (Math.abs(it.s - end.s) < 1) return true
  const other = it.parts.find((one) => one.which === 1 - end.which)
  return other?.rung !== undefined && w.time - other.rung < 3
}

/** Stones that hang down from the roof of the cave before whoever rides along behind them. */
const curtain = {
  start(it, w) {
    const { homeX: x, homeY: y, w: wide } = it
    const spot = shuffle(x)
    it.cones = Array.from({ length: Math.round(wide / 13) }, (_, n) => {
      const u = R(x - wide / 2 + n * 13 + spot(n, 1) * 8)
      const roof = surfaceFrom(w, u, y - 60, 240, -1) ?? y - 140
      const middle = 1 - Math.abs((u - x) / wide) * 1.5
      return {
        u,
        roof,
        half: 7 + R(spot(n, 2) * 5),
        long: (y - roof) * middle * (0.55 + 0.45 * spot(n, 3)),
      }
    })
  },
  near(it, b) {
    for (const { u, roof, half, long } of it.cones)
      for (let v = -8; v < long; v++) {
        const wide =
          half * Math.max(0.12, (1 - Math.max(0, v) / long) ** 0.8) + (v < 6 ? (6 - v) * 0.7 : 0)
        const bump = Math.sin(v * 0.35 + u) * 0.8
        const [a, n] = [R(u - wide + bump), Math.max(2, R(2 * wide))]
        b.d('#0e1430', a - 1, roof + v, n + 2)
        b.d('#212d54', a, roof + v, n)
        b.d('#2e3f6c', a, roof + v, Math.ceil(n * 0.45))
        if (v % 9 < 5) b.d('#4b6396', a, roof + v, 1)
      }
  },
}
const shuffle = (x) => (n, salt) => speck(x, n, salt)

/** A group of them, `w` wide, whose longest tip comes down to `y`. */
export const stones = (x, y, w) => ({ kind: curtain, x, y, w, h: 200, free: true })
