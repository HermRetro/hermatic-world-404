import * as art from '../../kit/parts/rides/art.js'
import { write } from '../../kit/text/write.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach } from '../../../art/brush.js'
import { signs } from '../texts.js'
import { gantry, lift, top } from './shaft.js'

// The miners' cage. Whoever stands in it rings: one for up, two for down, three for people.
const R = Math.round
const { iron, brass, wood } = art
const high = 86

const back = art.sprite(40, 62, (b) => {
  b.disk(ink, 20, 4, 4)
  b.disk(iron.light, 20, 4, 3)
  b.disk(ink, 20, 4, 1)
  for (let i = 0; i < 6; i++) {
    b.d(ink, 14 - 2 * i, 7 + i, 13 + 4 * i)
    b.d(i < 2 ? iron.light : iron.face, 15 - 2 * i, 7 + i, 11 + 4 * i)
  }
  b.d(ink, 2, 13, 36, 47)
  b.d('#1b2140', 4, 15, 32, 43)
  for (let u = 8; u < 36; u += 7) b.d(iron.deep, u, 15, 1, 43)
  b.d(iron.dark, 3, 13, 34, 3)
  b.d(iron.light, 3, 13, 34, 1)
})
const front = art.sprite(40, 62, (b) => {
  for (const u of [2, 34]) {
    b.d(ink, u, 13, 4, 47)
    b.d(iron.face, u + 1, 13, 2, 47)
    b.d(iron.light, u + 1, 13, 1, 47)
  }
  b.d(ink, 1, 42, 38, 4)
  b.d(iron.face, 2, 43, 36, 2)
  b.d(iron.light, 2, 43, 36, 1)
  b.d(ink, 0, 56, 40, 6)
  b.d(iron.dark, 1, 57, 38, 4)
  b.d(iron.light, 1, 57, 38, 1)
})

const rings = { up: 1, down: 2 }

/** Rings the bell in the cage: once, twice or three times. */
function signal(it, w, times) {
  it.rung = w.time
  it.bells = times - 1
  it.nextBell = w.time + 0.36
  w.call('bell', it.x, it.y - 50, it, 260, { note: -3 })
}

export const cage = lift({
  soil: 'violet',
  w: 40,
  h: 60,
  bore: { w: 50, h: 66 },
  seat: { y: 5 },
  run: 'chain',
  stride: 22,
  // Three rings are for people: it goes slowly, and stops where there are some.
  pace: (it) => (it.trip.stopAt ? 0.55 : 1),
  depart(it, w) {
    it.people = false
    signal(it, w, it.way < 0 ? rings.up : rings.down)
  },
  aboard(it, w, h, input) {
    if (it.bells && w.time >= it.nextBell) {
      w.noise('bell', it.x, it.y - 50, { note: -3, volume: 0.72 })
      it.bells--
      it.nextBell += 0.36
    }
    const { trip } = it
    if (input.use) {
      trip.stopAt = it.halts[0]
      signal(it, w, 3)
    } else if (it.way !== trip.went) {
      if (trip.went) signal(it, w, it.way < 0 ? rings.up : rings.down)
      trip.went = it.way
    }
  },
  post(b, end) {
    if (end.which === 0) board(b, end.x + 47, end.y)
  },
  live(it, b, w) {
    const { x } = it.ends[0]
    gantry(b, w, it.ends[0], high, 29, iron)
    art.chain(b, x, top(it) - high + 8, it.y - 58, it.y)
    art.wheel(b, x, top(it) - high + 2, 11, it.y / 11, iron, 6)
  },
  paint(it, b, w) {
    back(b.ctx, it.x, it.y + 1)
    emit(b.ctx, it.x + 12, it.y - 40, 44, undefined, 0.8)
    b.d(ink, it.x + 9, it.y - 45, 7, 9)
    b.d('#ffb45e', it.x + 10, it.y - 44, 5, 7)
    b.d(peach, it.x + 11, it.y - 43, 3, 4)
    const since = w.time - (it.rung ?? -9)
    const swing = w.reduced || since > 1.5 ? 0 : Math.sin(since * 16) * 3 * (1 - since / 1.5)
    art.bell(b, R(it.x) - 10, R(it.y) - 37, swing, 6)
  },
  near: (it, b) => front(b.ctx, it.x, it.y + 1),
})

// The board beside it, a line for each.
function board(b, x, y) {
  b.d(ink, x - 2, y - 14, 5, 18)
  b.d(wood.face, x - 1, y - 14, 3, 17)
  b.d(ink, x - 23, y - 48, 47, 36)
  b.d('#30546a', x - 22, y - 47, 45, 34)
  b.d(brass.light, x - 22, y - 47, 45, 1)
  const lines = signs.cage.match(/\S+ \S+/g) ?? []
  for (const [n, line] of lines.entries())
    write(b, line, x, y - 43 + n * 10, { font: 'small', align: 'center' })
}
