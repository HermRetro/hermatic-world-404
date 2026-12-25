import { up as moleUp } from '../../kit/parts/creatures/mole.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { square } from '../../kit/parts/squares/square.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { hammock } from '../parts/hammock.js'
import { small, sway } from '../parts/small.js'

// Around the bear and under it, where the coal comes from and the ash goes.
const ink = '#17101c'
const R = Math.round
const near = (it, w, x, y) => Math.abs(w.hero.x - it.x) < x && Math.abs(w.hero.y - it.y) < y

// ---- behind the boiler

/** Ash, and in it one square that is clean, because something has been lying there. */
const ash = still(70, 8, ({ d }) => {
  for (let u = 0; u < 70; u++) {
    const high = R(3 + 2 * Math.sin(u * 0.21) + Math.sin(u * 0.9))
    d('#6a6285', u, 8 - high, 1, high)
    if (u % 3) d('#8f8ba4', u, 8 - high, 1, 1)
  }
  d('#e4dcc8', 30, 2, 16, 6)
  d('#f2e3c4', 30, 2, 16, 1)
  d('#a9a2c0', 29, 2, 1, 6)
  d('#a9a2c0', 46, 2, 1, 6)
})
const ashHeap = small({ layer: -2, w: 70, h: 8, draw: (b, x, y) => ash(b.ctx, x, y + 2) })

const warm = (w, it) => w.on(it.land, 'heat')
const boilerOf = (it) => (it.host ??= it.land.things.find((one) => one.name === 'boiler'))

/** A hand on the round door: asleep it only twitches an ear, awake it throws sparks for joy. */
const belly = small({
  id: 'belly',
  w: 40,
  h: 40,
  free: true,
  word: 'Stroke',
  lasts: 1.4,
  does(it, w) {
    const awake = warm(w, it)
    it.due = [[0, awake ? 'purr' : 'snore']]
    boilerOf(it).stroked = w.time
    if (!awake) return
    w.puff({ x: it.x, y: it.y - 20, count: w.reduced ? 4 : 14, spread: 60, vy: -70, life: 0.8, colors: ['#ffe78e', '#ff8a3c', '#fff3bb'] }) // prettier-ignore
  },
}) // prettier-ignore

/** Somebody lies on the warm brass over it. It turns over, purrs, and every pipe of the land hums one note. */
const roof = small({
  id: 'boiler-roof',
  w: 92,
  h: 10,
  free: true,
  lives(it, w) {
    const lies = warm(w, it) && w.hero.sit > 0.6 && near(it, w, 48, 12)
    if (lies && !it.lies) {
      w.noise('purr', it.x, it.y + 60)
      it.lay = w.time
    }
    it.lies = lies
    boilerOf(it).purrs = lies
    if (!lies) return
    w.hold('organ', { id: 'pipes', pitch: 0, gain: 0.35 })
    if (w.ticks % 300 === 0) w.noise('purr', it.x, it.y + 60, { volume: 0.7 })
    if (w.ticks % 240 === 0 && !w.reduced)
      w.puff({ x: it.x, y: it.y - 4, count: 2, wide: 40, vy: -16, spread: 6, gravity: -8, life: 1.6, colors: ['#ffcc87', '#ff8a3c'] }) // prettier-ignore
  },
}) // prettier-ignore

const gaugeTap = small({
  id: 'gauge',
  w: 34,
  h: 34,
  free: true,
  word: 'Tap',
  sounds: 'glass-tap',
  does: (it, w) => (boilerOf(it).tapped = w.time),
})

/** Coal that has been lying there so long that it has made friends. */
const coal = small({
  id: 'coal',
  w: 44,
  h: 18,
  word: 'Poke',
  lasts: 3,
  sounds: ['rubble', [0.5, 'mouse', { volume: 0.4 }]],
  does: (it, w) =>
    !w.reduced &&
    w.puff({ x: it.x, y: it.y - 12, count: 8, wide: 16, spread: 24, vy: -30, life: 0.8, colors: ['#23202c', '#454163'] }), // prettier-ignore
  draw(b, x, y, age) {
    const lumps = [
      [-18, 0, 7],
      [-8, 0, 8],
      [4, 0, 8],
      [15, 0, 7],
      [-13, -7, 7],
      [-1, -8, 8],
      [10, -7, 6],
      [-4, -14, 6],
    ]
    for (const [n, [u, v, r]] of lumps.entries()) {
      const off = n === 7 && age < 0.7 ? R(sway(age, 0.7, 3, 30)) : 0
      b.disk(ink, x + u + off, y + v - r + 2, r, r - 1)
      b.disk('#2d2a3a', x + u + off, y + v - r + 2, r - 1, r - 2)
      b.d('#605878', x + u + off - 3, y + v - r - 1, 3, 1)
    }
    // One of the lumps looks back, for as long as she stays where she is.
    if (age < 0.5 || age >= 3 || age % 1.3 < 0.12) return
    b.d('#fff3bb', x - 4, y - 11, 2, 3)
    b.d('#fff3bb', x + 1, y - 11, 2, 3)
    b.d(ink, x - 4, y - 10, 1, 1)
    b.d(ink, x + 1, y - 10, 1, 1)
  },
}) // prettier-ignore

// ---- in the wall of the shaft, seen from the pails

const ball = pose(
  [
    '....KKKKKKK....',
    '..KKhKhKhKhKK..',
    '.KhKhKhKhKhKhK.',
    'KhKhKhKhKhKhKhK',
    'KKhKhKhKhKhKhKK',
    'KhKhKhKhKhKhKhK',
    'KKhKhKhKhKhKhKK',
    '.KhKhKhKhKhKhK.',
    '..KKKKKKKKKKK..',
  ],
  { colors: { h: '#3a3440' } },
)
/** He has rolled himself in soot and believes that he cannot be seen. */
const sooty = small({
  id: 'sooty',
  layer: -2,
  w: 34,
  h: 26,
  free: true,
  begins: (it) => (it.since = 0),
  lives(it, w, dt) {
    const beside = near(it, w, 70, 60)
    it.since = beside ? it.since + dt : 0
    if (it.since > 3 && it.since - dt <= 3) {
      w.noise('sneeze', it.x, it.y, { volume: 0.5, range: 160 })
      w.puff({ x: it.x, y: it.y - 8, count: 7, spread: 26, vy: -14, life: 0.9, colors: ['#23202c', '#605878'] })
    }
  },
  draw(b, x, y, age, it, w, t) {
    b.d(ink, x - 18, y - 24, 36, 25)
    b.d('#1c1721', x - 16, y - 22, 32, 22)
    b.d('#3a3440', x - 18, y, 36, 2)
    for (const [u, v] of [[-14, 0], [-9, 1], [9, 0], [13, 1]]) b.d('#2d2a3a', x + u, y - 4 + v, 5, 4) // prettier-ignore
    const beside = it.since > 0 && !(it.since > 3 && it.since < 3.4)
    ball(b, x, y + (it.since > 3 && it.since < 3.2 ? -2 : 0), 1)
    // He holds his breath, and shuts his eyes so that it works better.
    if (beside || t % 4.1 < 0.15) for (const u of [-3, 2]) b.d('#605878', x + u, y - 4, 2, 1)
    else for (const u of [-3, 2]) b.d('#fff3bb', x + u, y - 5, 2, 2)
    b.d('#bf7161', x - 1, y - 2, 2, 1)
  },
}) // prettier-ignore

/** The mole who looks after the last stop. For anybody who comes down he takes his cap off, lamp and all. */
const attendant = small({
  id: 'attendant',
  w: 18,
  h: 20,
  begins: (it) => (it.hat = 0),
  lives(it, w, dt) {
    const comes = near(it, w, 74, 40)
    if (comes && !it.met) w.noise('mole', it.x, it.y)
    it.met = comes
    it.hat = Math.max(0, Math.min(1, it.hat + (comes ? dt : -dt) * 5))
  },
  shines: (it) => ({ x: it.x, y: it.y - 20, radius: 50 }),
  draw(b, x, y, age, it, w) {
    const dir = Math.sign(w.hero.x - x) || 1
    b.d(ink, x - 7, y - 4, 14, 4)
    b.d('#443f63', x - 6, y - 4, 12, 4)
    moleUp(b, x, y - 3, dir)
    const u = R(dir * 9 * it.hat)
    const v = y - 16 - R(3 * it.hat)
    b.d(ink, x + u - 5, v - 1, 11, 4)
    b.d('#9f514b', x + u - 4, v - 1, 9, 2)
    b.d(ink, x + u - 2 + dir * 3, v - 3, 5, 4)
    b.d('#fff3bb', x + u - 1 + dir * 3, v - 2, 3, 2)
    emit(b.ctx, x + u + dir * 3, v - 1, 50, 0xffd9a0, 0.8)
    if (it.hat > 0.5) b.d('#e79a8b', x + dir * 7, y - 12, 3, 3)
  },
})

export const underTheBear = [
  at(4, 73, ashHeap),
  at(4, 73, square({ art: 'clockwork-4', trust: 'heat', roam: 0 })),
  at(14, 73, belly),
  at(14, 66, { ...roof, dx: -8 }),
  at(21, 69, gaugeTap),
  at(20, 73, { ...coal, dx: 6 }),
  at(29, 78, { ...sooty, dx: 14 }),
  at(12, 93, attendant),
  at(17, 90, hammock({ id: 'hammock' })),
]
