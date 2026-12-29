import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { tones } from '../../kit/paint/oldpage.js'
import { looks } from '../../kit/parts/folk/index.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { ring } from '../../kit/ring.js'
import { signs } from '../texts.js'

// The old page. A clear afternoon: this was the halt of the coach to the fair, and a hill for picnics. People in
// their Sunday clothes sit and stand about, very content. Nobody has to go round here, not even once.
const era = 'then'
const size = 16
const R = Math.round
const S = Math.sin
const [ink, dark, pale, light] = tones

// ---- the people

const near = 46
/** They look at whoever comes up to them, and nod. That is all, and it is meant kindly. */
const guest = {
  layer: 0,
  start: (it) => Object.assign(it, { met: null, look: looks[it.who] }),
  step(it, w) {
    const h = w.hero
    const beside = !!h.old && Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 40
    if (!beside) it.met = null
    else it.met ??= w.time
  },
  // Nobody has anything to say on such an afternoon.
  prompt: (it, w) => (it.met !== null && w.time - it.met > 1 ? 'Talk' : null),
  use(it, w) {
    it.met = w.time
    w.noise(['hum', 'giggle', 'sigh'][Math.abs(R(it.homeX / size)) % 3], it.x, it.y - 26)
    return 'talk'
  },
  paint(it, b, w, t) {
    const own = t * 0.6 + it.homeX * 0.017
    const n = w.reduced ? 0 : Math.floor(own * 2) % 4
    const met = it.met !== null
    const age = met ? w.time - it.met : 9
    const nods = !w.reduced && age > 0.5 && age < 0.8 ? 1 : 0
    const dir = met ? Math.sign(w.hero.x - it.x) || it.face : it.face
    const blink = !w.reduced && own % 3 < 0.1
    const pose = { act: it.does, n, gaze: met ? 0 : own % 9 < 3 ? 1 : 0, blink, seat: it.seat }
    it.look.show(b.ctx, it.x, it.y + nods, pose, dir)
  },
}
const somebody = (who, face, more = {}) => ({
  kind: guest,
  era,
  who,
  face,
  does: 'idle',
  w: 14,
  h: 36,
  free: false,
  ...more,
})
const sitting = (col, who, face) =>
  at(col, 19, somebody(who, face, { id: 'picnic-' + col, does: 'sit', seat: size, free: true }))

// ---- the bench for seven

const long = 7 * size
const benchArt = still(long + 8, 40, ({ d }, w, h) => {
  for (const v of [38, 30]) {
    d(ink, 1, h - v, w - 2, 7)
    d(pale, 2, h - v + 1, w - 4, 5)
    d(light, 2, h - v + 1, w - 4, 1)
  }
  for (let u = 6; u < w; u += 34) d(ink, u, h - 38, 4, 24)
  d(ink, 0, h - 18, w, 7)
  d(light, 1, h - 17, w - 2, 4)
  d(pale, 1, h - 14, w - 2, 2)
  for (let u = 6; u < w - 6; u += 32) d(ink, u, h - 11, 6, 11)
  for (let u = 11; u < w - 8; u += 32)
    for (let v = 0; v < 9; v++) d(v % 2 ? pale : light, u + 3, h - 10 + v, 23, 1)
})
const bench = {
  layer: -1,
  paint: (it, b) => benchArt(b.ctx, R(it.x), R(it.y) + 1),
}

/** Her bag lies on the seventh place. Whoever stands beside it for a moment is made room for. */
const gap = 143
const waits = 2
const bag = {
  layer: 2,
  start: (it) => Object.assign(it, { beside: 0, away: 0 }),
  touchedBy: {
    bobbin(it) {
      it.beside = waits
    },
  },
  acceptsTool: (it, w) => !it.moved && Math.abs(w.hero.x - it.homeX) < 20,
  step(it, w, dt) {
    const h = w.hero
    const here = !!h.old && Math.abs(h.x - it.homeX) < 20 && Math.abs(h.y - it.homeY) < 50
    it.beside = here ? it.beside + dt : 0
    if (it.beside > waits && !it.moved) {
      it.moved = true
      w.noise('cloth', it.x, it.y - 6)
      ring(w, it.land, it.homeX, it.homeY - 6, { from: 3, to: 18 })
    }
    if (!h.old) it.moved = false
    it.away += ((it.moved ? 1 : 0) - it.away) * Math.min(1, dt * 6)
  },
  paint(it, b, w) {
    const up = w.reduced ? 0 : R(6 * S(Math.PI * it.away))
    const [x, y] = [R(it.x - 26 * it.away), R(it.y) - up]
    b.d(ink, x - 6, y - 9, 12, 9)
    b.d(dark, x - 5, y - 8, 10, 7)
    b.d(pale, x - 5, y - 8, 10, 2)
    b.d(light, x - 1, y - 6, 2, 2)
    for (const u of [-4, 3]) b.d(ink, x + u, y - 13, 1, 4)
    b.d(ink, x - 3, y - 14, 6, 1)
  },
}
/** Today there is only the dent of it in the grass. */
const dent = {
  layer: -2,
  paint(it, b) {
    b.d('#34405f', R(it.x) - 6, R(it.y), 12, 1)
    b.d('#4d6078', R(it.x) - 5, R(it.y) + 1, 10, 1)
  },
}

// ---- what stood about

const tubArt = still(44, 66, ({ d, disk, line }, w, h) => {
  const x = w >> 1
  line(ink, x, h - 14, x, h - 44, 3)
  for (const [u, v, r] of [
    [0, 50, 11],
    [-7, 42, 8],
    [8, 44, 8],
  ]) {
    disk(ink, x + u, h - v, r + 1, r * 0.8 + 1)
    disk(dark, x + u, h - v, r, r * 0.8)
    disk(pale, x + u - 2, h - v - 2, r * 0.6, r * 0.4)
  }
  for (let v = 0; v < 16; v++) {
    const half = 7 + (v >> 3)
    d(ink, x - half - 1, h - 1 - v, 2 * half + 2, 1)
    if (v && v < 15) d(v === 4 || v === 11 ? dark : light, x - half, h - 1 - v, 2 * half, 1)
  }
})
const turnstileArt = still(40, 40, ({ d }, w, h) => {
  const x = w >> 1
  d(ink, x - 3, h - 30, 7, 30)
  d(light, x - 2, h - 29, 5, 29)
  d(pale, x + 1, h - 29, 2, 29)
  d(ink, x - 5, h - 32, 11, 4)
})
const turnstile = {
  layer: 1,
  start: (it) => Object.assign(it, { turn: 0, side: 0 }),
  // It turns one arm on for whoever goes through, and says so.
  step(it, w, dt) {
    const h = w.hero
    const side = Math.sign(h.x - it.x)
    if (h.old && it.side && side && side !== it.side && Math.abs(h.x - it.x) < 20) {
      it.turn = 1
      w.noise('ratchet', it.x, it.y - 20)
    }
    it.side = side
    it.turn = Math.max(0, it.turn - dt * 2)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    turnstileArt(b.ctx, x, y + 1)
    const a = w.reduced ? 0 : it.turn * 2.09
    for (let n = 0; n < 3; n++) {
      const u = R(15 * Math.cos(a + (n * 2 * Math.PI) / 3))
      b.d(ink, x + Math.min(0, u), y - 24 + n, Math.abs(u) + 1, 3)
      b.d(light, x + Math.min(0, u), y - 23 + n, Math.abs(u), 1)
    }
  },
}

const clockArt = still(26, 62, ({ d, disk }, w, h) => {
  const x = w >> 1
  d(ink, x - 2, h - 42, 5, 42)
  d(pale, x - 1, h - 42, 3, 42)
  d(ink, x - 6, h - 3, 13, 3)
  disk(ink, x, h - 50, 11)
  disk(light, x, h - 50, 9)
  for (const [u, v] of [
    [0, -7],
    [7, 0],
    [0, 7],
    [-7, 0],
  ])
    d(ink, x + u, h - 50 + v, 1, 1)
})
/** A clock without any fog on it. It is always just before the coach. */
const clock = {
  layer: -1,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y) - 50]
    clockArt(b.ctx, x, R(it.y) + 1)
    b.line(ink, x, y, x + 2, y - 5, 1)
    const late = w.reduced ? 0 : Math.floor(t) % 2
    b.line(ink, x, y, x - 2 + late, y - 7, 1)
  },
}

/** The dead tree in leaf, and somebody at home in the nest. */
const leafArt = still(190, 150, ({ d, disk, rnd }, w) => {
  for (const [x, y, r] of [
    [34, 92, 24],
    [60, 62, 26],
    [100, 46, 30],
    [136, 66, 26],
    [158, 96, 22],
    [76, 104, 18],
    [122, 104, 18],
  ]) {
    disk(ink, x, y, r + 1, r * 0.72 + 1)
    disk(dark, x, y, r, r * 0.72)
    disk(pale, x - 3, y - 5, r * 0.7, r * 0.42)
    for (let n = 0; n < r; n++)
      d(n % 3 ? pale : light, x - r * 0.8 + rnd() * r * 1.5, y - r * 0.6 + rnd() * r, 3, 1)
  }
  d(ink, w >> 1, 0, 1, 1)
})
const inLeaf = {
  layer: -7,
  paint: (it, b, w, t) => leafArt(b.ctx, R(it.x), R(it.y) + (w.reduced ? 0 : R(S(t * 0.8) * 0.6))),
}
const stork = {
  layer: 0,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const claps = !w.reduced && t % 6 < 0.9 && Math.floor(t * 12) % 2
    b.disk(ink, x, y - 8, 12, 7)
    b.disk(light, x, y - 8, 11, 6)
    b.d(ink, x - 12, y - 9, 8, 5)
    b.d(ink, x + 6, y - 25, 5, 18)
    b.d(light, x + 7, y - 25, 3, 18)
    b.disk(ink, x + 9, y - 26, 4)
    b.disk(light, x + 9, y - 26, 3)
    b.d(ink, x + 10, y - 27, 1, 1)
    b.d(ink, x + 13, y - 26, 10, 1)
    b.d(ink, x + 13, y - 24 + (claps ? 1 : 0), 10, 1)
  },
}

const thing = (id, w, h, kind, more = {}) => ({ id, w, h, kind, era, ...more })
const plate = (id, text, more = {}) => sign({ id, text, era, font: 'small', stuff: 'pale', ...more })

export const fair = [
  // A seat between the travellers leaves room for the girl to wave.
  // The edge of the bench is at the edge of the handheld window.
  at(140, 19, thing('bench-then', long, 30, bench, { free: true })),
  sitting(137, 'widow', 1),
  sitting(139, 'amble', 1),
  at(141, 18, girlThen({ id: 'girl:samehill', dx: 6, sits: true, free: true, says: undefined })),
  at(gap, 18, thing('bag', 12, 14, bag, { free: true })),
  at(gap, 19, { id: 'bag-dent', w: 12, h: 2, kind: dent, era: 'now', dx: 18 }),
  at(
    133,
    19,
    thing(
      'tub',
      20,
      60,
      { layer: -1, paint: (it, b) => tubArt(b.ctx, R(it.x), R(it.y) + 1) },
      { free: true },
    ),
  ),
  // The queue. It goes on over the hill, and nobody pushes.
  [
    [121, 25, 'visitor'],
    [148, 20, 'pigtails'],
    [160, 25, 'gentleman'],
    [164, 27, 'kite'],
    [206, 24, 'widow'],
    [219, 25, 'potted'],
  ].map(([col, floor, who]) => at(+col, +floor - 1, somebody(who, 1, { id: 'queue-' + col }))),
  // The way in, and the man with the punch.
  at(170, 27, thing('turnstile', 20, 32, turnstile)),
  at(172, 27, somebody('station', -1, { id: 'punch', does: 'work' })),
  at(175, 27, plate('turnstile-sign', signs.turnstile, { up: 35 })),
  // The ticket window, the way to the fair, the office and what is only for the staff.
  at(208, 22, plate('coach-sign', signs.coach, { look: 'panel', up: 20, free: true })),
  at(216, 24, plate('fair-sign', signs.fair, { points: 1 })),
  at(126, 24, plate('staff-sign', signs.staff, { look: 'panel', up: 14 })),
  at(17, 32, plate('kiosk-sign', signs.kiosk, { up: 35, points: -1 })),
  at(33, 35, thing('clock', 22, 60, clock)),
  at(31, 35, somebody('sailor', 1, { id: 'queue-31' })),
  // The nest and its owner.
  at(22, 19, thing('in-leaf', 190, 150, inLeaf, { free: true })),
  at(22, 16, thing('stork', 26, 30, stork, { dx: 10 })),
]
