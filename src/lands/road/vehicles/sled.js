import * as art from '../../kit/parts/rides/art.js'
import { along } from '../../kit/parts/rides/rails.js'
import { up } from '../../kit/parts/creatures/mole.js'
import { footAt } from '../../kit/parts/rides/path.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { lift } from './shaft.js'

// A sheet of bark on two roots that have been slid smooth. There is nothing but root on both sides, so nobody
// gets off on the way. A mole winds it up again.
const R = Math.round
const { iron, wood } = art

const sheet = art.sprite(46, 24, (b) => {
  // It curls up in front, as bark does.
  for (let u = 0; u < 44; u++) {
    const v = 16 - R(Math.max(0, (u - 32) / 11) ** 2 * 11) - (u < 4 ? 4 - u : 0)
    b.d(ink, u + 1, v - 1, 1, 7)
    b.d(wood.dark, u + 1, v, 1, 5)
    b.d(u % 7 < 2 ? wood.face : '#7d4146', u + 1, v, 1, 3)
    b.d(u % 11 < 3 ? '#a8f4cb' : wood.light, u + 1, v, 1, 1)
  }
  b.d('#52b19b', 7, 15, 6, 2)
  b.d('#52b19b', 20, 15, 4, 2)
})
const slope = (it) => (Math.abs(it.tx) < 0.05 ? 0 : (it.ty / Math.abs(it.tx)) * Math.sign(it.tx))

/** Root all along the line: the near one carries, the far one lies a little higher in the wall. */
function roots(b, it, from, to) {
  const lay = (up, aside, paint) =>
    along(
      it.line,
      from,
      to,
      ({ x, y, tx }, s) => {
        const wave = R(Math.sin(s * 0.03 + up) * 1.5)
        const steep = Math.abs(tx) < 0.6
        paint(steep, steep ? R(x) + 9 - aside * 2 + wave : R(x), steep ? R(y) : R(y) - up + wave, s)
      },
      1,
    )
  for (const { up, aside, tones } of [
    { up: 6, aside: 7, tones: ['#6d3945', '#472a3c', '#3a2138'] },
    { up: 0, aside: 0, tones: ['#c57351', '#9f514b', '#6d3945'] },
  ]) {
    lay(up, aside, (_, u, v) => b.d(ink, u - 1, v - 1, 8, 8))
    lay(up, aside, (_, u, v) => b.d(tones[1], u, v, 6, 6))
    lay(up, aside, (steep, u, v) => b.d(tones[0], u, v, steep ? 2 : 1, steep ? 1 : 2))
    lay(
      up,
      aside,
      (steep, u, v, s) => s % 90 > 78 && b.d(tones[2], u + (steep ? 3 : 0), v + (steep ? 0 : 3), 2, 2),
    )
  }
}

// The top windows of the burrows look out just under the way.
const roofs = [-1840, -1690, -1530, -1400, -1290, -1130]

export const sled = lift({
  soil: 'red',
  w: 44,
  h: 24,
  word: prompts.climbOn,
  stance: 'sit',
  seat: { y: 7 },
  clings: true,
  bare: true,
  pull: 0.3,
  bore: { w: 58, h: 42 },
  run: 'slide',
  stride: 70,
  track(b, it, from, to) {
    for (const x of roofs) {
      const s = it.line.near(x, 600)
      if (s < from - 60 || s > to + 60) continue
      roof(b, x, R(it.line.at(s).y) + 4)
    }
    roots(b, it, from, to)
  },
  live(it, b, w) {
    for (const x of roofs) {
      const { y } = it.line.at(it.line.near(x, 600))
      emit(b.ctx, x, y - 20, 34, undefined, 0.7)
    }
    winder(b, it, w)
    beacon(b, it, w)
  },
  paint(it, b) {
    sheet(b.ctx, it.x, it.y + 2, { slope: slope(it), flip: it.way < 0 })
  },
})

/** The gable of a house that stands deeper down, with a light on. */
function roof(b, x, y) {
  for (let i = 0; i < 18; i++) {
    b.d(ink, x - i - 3, y - 34 + i, 2 * i + 7)
    b.d(i % 5 === 4 ? '#5c3249' : '#8f4d52', x - i - 2, y - 34 + i, 2 * i + 5)
  }
  b.d(ink, x + 7, y - 40, 7, 14)
  b.d('#6d3945', x + 8, y - 39, 5, 14)
  b.d(peach, x + 8, y - 39, 5, 1)
  b.d(ink, x - 14, y - 16, 29, 16)
  b.d('#4b2a3d', x - 13, y - 16, 27, 16)
  b.d(ink, x - 5, y - 24, 11, 12)
  b.d('#ed965b', x - 4, y - 23, 9, 10)
  b.d(peach, x - 3, y - 22, 3, 4)
  b.d(cream, x + 1, y - 22, 3, 4)
  b.d(ink, x - 4, y - 18, 9, 1)
}

// At the lower end one of the moles stands in his hill beside a drum of rope.
function winder(b, it, w) {
  const { x, y } = it.ends[1]
  const u = x + 34
  const v = footAt(w, u, y, 24) ?? y
  const turn = it.s / 14
  art.wheel(b, u, v - 12, 9, turn, wood, 5)
  b.d(ink, u - 8, v - 2, 17, 4)
  b.d(iron.face, u - 7, v - 1, 15, 2)
  up(b, u + 16, v + (it.v > 5 && !w.reduced ? R(Math.sin(turn)) : 0), -1)
  b.disk('#603449', u + 16, v + 1, 9, 3)
  b.d('#bf7161', u + 9, v - 2, 12)
}

/** While it waits at the far end it answers the bell from there with a small lamp, and does not come. */
function beacon(b, it, w) {
  const { x, y } = it.ends[0]
  const [near] = it.parts.filter((one) => one.which === 1)
  const lit = near.rung !== undefined && w.time - near.rung < 3
  const v = footAt(w, x - 30, y, 24) ?? y
  art.lamp(b, x - 30, v - 34, lit)
  if (lit) emit(b.ctx, x - 30, v - 26, 60)
}
