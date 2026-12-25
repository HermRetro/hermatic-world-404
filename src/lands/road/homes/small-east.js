import { ink, cream, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { second } from '../../../trails/branches/heights.js'
import { iron, brass, lamp } from '../../kit/parts/rides/art.js'
import { still } from '../../kit/paint/decor.js'
import { gapOf, mend, night, placeOf } from './mend.js'
import { ground, homeOf } from './landmark.js'

// Three small holes of the east: the station clock, the last carriage and the dome.
const R = Math.round

// ---- the clock

const face = placeOf('clockwork-4')
const dial = { x: face.x, y: face.y - 8, r: 15 }
const post = still(60, 110, (b) => {
  const { d, disk } = b
  const x = 30
  const foot = 108
  const y = foot - (ground(dial.x) - dial.y)
  d(ink, x - 3, y + 14, 7, foot - y - 14)
  d(iron.dark, x - 2, y + 14, 5, foot - y - 14)
  d(iron.light, x - 2, y + 14, 1, foot - y - 14)
  d(ink, x - 9, foot - 7, 19, 8)
  d(iron.face, x - 8, foot - 6, 17, 6)
  d(iron.light, x - 8, foot - 6, 17, 1)
  d(ink, x - 7, y + 16, 15, 5)
  d(brass.face, x - 6, y + 17, 13, 3)
  disk(ink, x, y, dial.r + 4)
  disk(brass.dark, x, y, dial.r + 3)
  disk(brass.light, x - 1, y - 1, dial.r + 2)
  disk(brass.face, x, y, dial.r + 2)
  disk(ink, x, y, dial.r + 1)
  disk('#e9e4d4', x, y, dial.r)
  for (let n = 0; n < 12; n++) {
    const a = (n * Math.PI) / 6
    const long = n % 3 ? 1 : 2
    d(
      '#4b3a58',
      x + R(Math.sin(a) * 12) - (long >> 1),
      y - R(Math.cos(a) * 12) - (long >> 1),
      long,
      long,
    )
  }
  // A small roof, and what has settled on it.
  d(ink, x - 12, y - 23, 25, 6)
  d(iron.face, x - 11, y - 22, 23, 4)
  d('#dfe9f5', x - 12, y - 24, 25, 2)
})
const clock = mend('clockwork-4', {
  x: dial.x,
  y: ground(dial.x),
  w: 50,
  h: 110,
  layer: -5,
  paint: (it, b) => post(b.ctx, it.x, it.y + 2),
  step(it, w, dt, home) {
    if (home && w.ticks % 120 === 0) w.noise('tock', dial.x, dial.y, { soft: true, range: 170 })
  },
})
const hands = mend('clockwork-4', {
  id: 'hands-6392',
  x: dial.x,
  y: ground(dial.x),
  w: 50,
  h: 110,
  layer: 1,
  over(it, b, w, t, home) {
    const { x, y } = dial
    const hour = home ? w.hour() : 7.03
    const arm = (turns, long, wide) => {
      const a = turns * 2 * Math.PI
      b.line(ink, x, y, x + Math.sin(a) * long, y - Math.cos(a) * long, wide)
    }
    if (home) {
      arm((hour % 12) / 12, 7, 3)
      arm(hour % 1, 11, 2)
      b.disk(brass.dark, x, y, 1)
      if (night(w)) emit(b.ctx, x, y, 44, undefined, 0.8 * night(w))
    } else {
      // Both hands have slipped down to where the hole begins.
      b.line('#6d6476', x - 9, y + 11, x - 12, y + 7, 2)
      b.line('#6d6476', x + 9, y + 11, x + 11, y + 6, 1)
    }
  },
})

// ---- the carriage: somebody has always wanted to finish a chapter in there

// So far from the middle of the carriage is the window that is missing, and so far below its roller.
const window = { x: 25, y: 28 }
const place = placeOf('sleeper-4')
const plain = gapOf('sleeper-4', 'page')
const missing = {
  ...plain,
  kind: {
    ...plain.kind,
    // The carriages run up and down their line, and the hole goes along.
    paint(it, b, w, t) {
      const [dx, dy] = [second.x + window.x - place.x, second.y + window.y - place.y]
      b.ctx.save()
      b.ctx.translate(dx, dy)
      plain.kind.paint(it, b, w, t)
      b.ctx.restore()
    },
  },
}
const reader = mend('sleeper-4', {
  x: 8340,
  y: -830,
  w: 560,
  h: 80,
  layer: -3,
  paint(it, b, w, t, home) {
    if (!home) return
    const [x, y] = [second.x + window.x, second.y + window.y - 8]
    const { d } = b
    d(ink, x - 8, y - 7, 16, 14)
    d('#ffe2a0', x - 7, y - 6, 14, 12)
    d('#d4825f', x - 7, y - 6, 14, 2)
    // A head, and a book held up in front of it. Now and then a page goes over.
    b.disk('#7a4350', x - 3, y + 1, 2)
    d('#7a4350', x - 6, y + 3, 7, 3)
    d('#7a4350', x + 1, y + 1, 5, 4)
    d(cream, x + 2, y + 2, 1, 2)
    d(cream, x + 4, y + 2, 1, 2)
    const p = w.reduced ? 1 : (t * 0.11) % 1
    if (p < 0.05) d(cream, x + 4 - R(p * 60), y, 1, 2)
    emit(b.ctx, x, y, 40, undefined, 0.9)
  },
})

// ---- the dome: dry again, and a lamp in it

const rib = placeOf('edge-4')
const light = mend('edge-4', {
  x: 9625,
  y: ground(9625),
  w: 140,
  h: 160,
  layer: 3,
  atop(it, b, w, t, home) {
    const lit = night(w)
    const whole = w.on(null, 'road/' + homeOf('unfinished'))
    if (!home) {
      // It drips beside the telescope, from the cut in the copper.
      const p = w.reduced ? 0.4 : (t * 0.8) % 1
      if (p < 0.8) b.d('#a5f3ee', rib.x - 11, rib.y - 2 + R(58 * p * p), 1, 2)
      return
    }
    if (!whole) {
      // As long as the dome is open it stands on Nell's plank.
      lamp(b, 9650, it.y - 137, lit > 0)
      if (lit) emit(b.ctx, 9650, it.y - 130, 60, undefined, lit)
      return
    }
    if (!lit) return
    b.ctx.globalAlpha = lit
    for (const u of [-26, -8, 12, 28]) {
      b.d('#ffe2a0', 9625 + u, it.y - 74, 5, 6)
      b.d(peach, 9625 + u, it.y - 70, 5, 2)
    }
    b.ctx.globalAlpha = 1
    emit(b.ctx, 9625, it.y - 82, 90, undefined, 0.8 * lit)
  },
})

export const smallEast = [
  clock,
  gapOf('clockwork-4', 'dusk'),
  hands,
  missing,
  reader,
  gapOf('edge-4', 'stars', true),
  light,
]
