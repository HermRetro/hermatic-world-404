import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { write } from '../../kit/text/write.js'
import { iron, wood } from '../../kit/parts/rides/art.js'

// DAYS WITHOUT A BUMP. A shift that nobody has seen the end of still counts: one more for every time she comes
// back, and none at all once she has come down hard in the Lamp Room. Nobody says a word about it.
const R = Math.round
// So far above the floor she has to have been for it to be a bump. A small hop is none.
const hard = 48
const turning = 0.5

/** How many days it says. */
export const daysOf = (it, w) => Math.min(99, Math.max(0, w.visits(it.land.id) - it.land.kept.bumped))

const kind = {
  layer: -5,
  always: true,
  start(it) {
    it.top = null
    it.turned = -9
  },
  step(it, w) {
    const h = w.hero
    const [from, to] = it.within.map((col) => it.land.left + col * size)
    const here = h.x > from && h.x < to && h.y > it.land.top && h.y < it.y + 7 * size
    if (!here || h.ride || h.hold || h.swimming || h.gliding) it.top = null
    else if (!h.ground) it.top = Math.min(it.top ?? h.lastFloor, h.y)
    else {
      if (it.top !== null && h.y - it.top > hard) bump(it, w)
      it.top = null
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 34, y - 38, 68, 38)
    b.d(wood.dark, x - 33, y - 37, 66, 36)
    b.d('#241a33', x - 31, y - 35, 62, 32)
    b.d(wood.face, x - 33, y - 37, 66, 1)
    const words = it.text.split(' ')
    const lines = [words.slice(0, 2).join(' '), words.slice(2).join(' ')]
    for (const [n, line] of lines.entries())
      write(b, line, x, y - 33 + n * 7, { font: 'small', color: '#ffcc87', align: 'center' })
    const past = w.time - it.turned
    const number = w.hero.old ? it.then : String(daysOf(it, w)).padStart(2, '0')
    const wide = number.length * 11
    for (const [n, sign] of [...number].entries()) {
      const u = x - wide / 2 + n * 11
      b.d(ink, u, y - 18, 10, 14)
      b.d(iron.dark, u + 1, y - 17, 8, 12)
      // The flap goes over: for a moment it is only a line.
      const open = past < turning && !w.reduced ? Math.abs(1 - (2 * past) / turning) : 1
      if (open > 0.4) write(b, sign, u + 5, y - 15, { font: 'plain', color: '#fff3bb', align: 'center' })
      b.d(ink, u + 1, y - 11, 8, 1)
    }
    for (const u of [-24, 24]) b.d(iron.face, x + u, y - 41, 1, 4)
  },
}

function bump(it, w) {
  if (!daysOf(it, w)) return
  it.land.kept.bumped = w.visits(it.land.id)
  it.turned = w.time
  w.noise('ratchet', it.x, it.y - 12)
  w.set(it.land, it.sets, true)
}

/**
 * `within` the first and the last column in which a bump counts, `then` what it says on the old page, `sets` a
 * signal for this visit once it has gone back to nothing. The land keeps `bumped`.
 */
export const board = (options) => ({ kind, w: 68, h: 40, free: true, ...options })
