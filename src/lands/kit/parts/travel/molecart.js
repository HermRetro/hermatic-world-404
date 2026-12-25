import { ink, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import * as art from '../rides/art.js'
import { iron, wood } from '../rides/art.js'
import { burrow, dusk } from './burrow.js'
import { carKind, leanOf } from './car.js'
import { showRow } from './choose.js'
import { prompts } from '../../../words.js'

const R = Math.round
// Whoever wants a still picture sees one piece of the tunnel after the other, with dark in between.
const turn = 2.2

// Half a barrel, the same at both ends: it never has to be turned round.
const tub = art.sprite(56, 26, (b) => {
  for (let v = 0; v < 15; v++) {
    const half = R(26 - (v / 15) ** 2 * 6)
    b.d(ink, 28 - half - 1, 2 + v, 2 * half + 2)
    b.d(wood.deep, 28 - half, 2 + v, 2 * half)
  }
  b.d(wood.dark, 3, 2, 50, 2)
})

const panel = art.sprite(56, 26, (b) => {
  for (let v = 0; v < 15; v++) {
    const half = R(26 - (v / 15) ** 2 * 6)
    b.d(ink, 28 - half - 1, 5 + v, 2 * half + 2)
    b.d(v < 4 ? wood.light : v < 10 ? wood.face : wood.dark, 28 - half, 5 + v, 2 * half)
  }
  b.d(ink, 1, 4, 54, 1)
  b.d(peach, 2, 5, 52, 1)
  for (const v of [9, 14]) b.d(wood.deep, 5, v, 46, 1)
  for (const u of [12, 27, 42]) {
    b.d(ink, u - 2, 5, 4, 15)
    b.d(iron.face, u - 1, 5, 2, 15)
    b.d(iron.light, u - 1, 6, 1, 3)
  }
  // A digging hand is burnt into the front board.
  b.d(ink, 17, 12, 6, 4)
  for (const u of [17, 19, 21]) b.d(ink, u, 10, 1, 2)
  b.d(ink, 8, 20, 40, 3)
  b.d(iron.face, 9, 20, 38, 1)
})

// How the tunnel is to be seen right now.
function sight(car, w) {
  if (!w.reduced) return { roll: car.roll, open: car.open }
  if (!car.trip || car.veil < 1) return { roll: 0, open: car.open }
  const { spent } = car.trip
  const u = spent % turn
  const dim = Math.min(1, Math.min(u, turn - u) / 0.6)
  return { roll: Math.floor(spent / turn) * 480 * car.heading, open: Math.min(car.open, dim) }
}

const lanterns = (car) =>
  [-1, 1].map((s) => ({ x: R(car.x) + s * 27, y: R(car.y + s * 27 * leanOf(car)) - 22 }))

function front(car, b, w) {
  const x = R(car.x)
  const y = R(car.y) - (car.jolt > 0 && !w.reduced ? 1 : 0)
  const slope = leanOf(car)
  panel(b.ctx, x, y - 3, { slope })
  const gone = car.travel + (w.reduced ? 0 : car.roll)
  for (const s of [-1, 1]) art.wheel(b, x + s * 14, R(car.y + s * 14 * slope) - 5, 5, gone / 5, iron, 4)
}

export const moleCart = carKind({
  net: 'moles',
  word: prompts.climbIn,
  w: 52,
  h: 26,
  stance: 'sit',
  seat: { y: 8 },
  fast: 250,
  push: 210,
  pace: 330,
  fade: { from: 200, to: 325 },
  least: 5,
  nowhere: 1,
  row: 50,
  sign: { x: 0, y: -16 },
  run: 'rails',
  stride: 48,
  way: (place) => place.points,
  beside: (place) => [-place.side * 34, place.side * 34, 0],
  // It comes out of the hole, away from the hill.
  heading: (place) => -place.side,
  depart: (car, w) => w.noise('brake', car.x, car.y),
  light: (car) => lanterns(car).map(({ x, y }) => ({ x, y, radius: 60 })),
  paint(car, b, w, t) {
    const x = R(car.x)
    const y = R(car.y) - (car.jolt > 0 && !w.reduced ? 1 : 0)
    burrow(b, x, R(car.y), sight(car, w).roll, Math.max(0, car.veil * 2 - 1), w.reduced ? 0 : t)
    tub(b.ctx, x, y - 3, { slope: leanOf(car) })
    for (const { x: u, y: v } of lanterns(car)) {
      b.d(ink, u - 2, v - 2, 5, 9)
      b.d('#ffb45e', u - 1, v - 1, 3, 6)
      b.d(cream, u, v, 1, 4)
      b.d(peach, u - 1, v - 3, 3, 1)
      emit(b.ctx, u, v, 52, undefined, 0.7)
    }
    if (car.trip?.phase !== 'go') front(car, b, w)
  },
  near(car, b, w) {
    const x = R(car.x)
    const y = R(car.y)
    // Its front is before her only while she is in it, or it would hide her while she stands beside it.
    if (car.trip?.phase === 'go') front(car, b, w)
    if (car.trip) dusk(b, x, y - 16, sight(car, w).open)
    if (car.trip?.stage === 'choose') showRow(b, car.trip.row, w, x, y - moleCart.art.row)
  },
})
