import { copycat, lanternFar } from '../../kit/behind/index.js'
import { poses, stamp } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, groundAt, seen, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { mid, near } from './air.js'

const R = Math.round
const S = Math.sin
const X = (col) => -8400 + col * 16
const Y = (row) => -316 + row * 16

// ---- another boardwalk

// Over the far flats runs a second boardwalk, with posts like hers. On clear days somebody is on it who does all she
// does, half a second late. Only when she sits down to look at the water does it go on by itself, and waits a bit
// farther west.
/** @type {any} */
const cat = copycat({ until: 1e9, span: 150, late: 0.5, skin: '#c9c8d2' }).act
const walkway = 8
const other = {
  ...cat,
  name: 'other',
  fade: 2,
  lasts: 16,
  start(it, w) {
    cat.start(it, w)
    it.on = 0
  },
  begin(it, w) {
    cat.start(it, w)
    it.x = alongOf(it, w) * it.layer.rate - 45
    it.homeX = it.x
    it.on = 0
  },
  step(it, w, dt) {
    if (it.age > 140 || Math.abs(seen(it, w).x) > 420) it.over = true
    if (w.hero.sit > 0.5 && it.on < 5) {
      it.on += dt
      it.up = 0
      it.x -= 17 * dt
      it.homeX = it.x
      it.dir = -1
      it.pose = Math.floor(w.time * 6) % 2 ? 1 : 2
      return
    }
    // It waits, and has not turned round.
    if (it.on >= 5 && w.hero.sit > 0.5) return void (it.pose = 0)
    it.on = 0
    cat.step(it, w, dt)
  },
  /** The boards are always there. Nobody has ever found where they begin. */
  stay(it, { d }, s) {
    const from = Math.floor((s.left - 20) / 9) * 9
    for (let x = from; x < s.right; x += 9) {
      const y = R(groundAt(it, x)) - walkway + 3
      if (speck(x, 1, 77) < 0.93) {
        d(mid.shade, x, y, 9, 3)
        d(mid.mist, x, y, 9, 1)
      }
      if (x % 54 === 0) d(mid.shade, x, y + 3, 2, 14)
      if (x % 378 === 0) {
        d(mid.shade, x, y - 21, 2, 21)
        d(mid.shade, x - 2, y - 26, 6, 6)
        d('#d9c78a', x - 1, y - 25, 4, 4)
      }
    }
  },
  paint(it, b, s) {
    const { ctx } = b
    ctx.save()
    ctx.translate(0, 2 - walkway)
    cat.paint(it, b, s)
    ctx.restore()
  },
}

// ---- umbrellas

// In the rain a row of people stands along the horizon with umbrellas up, and nobody moves. After a while there is
// one fewer. When she puts hers up, they all tip theirs.
const person = poses(26, 40, (b, tipped) => {
  const ink = '#1b2a3a'
  stamp(
    b,
    ['.KKK.', '.KKK.', '..K..', '.KKK.', 'KKKKK', 'KKKKK', 'KKKKK', '.KKK.', '.K.K.', '.K.K.'],
    { K: ink },
    -2,
    -10,
  )
  const lean = tipped ? 5 : 0
  for (let v = 0; v < 13; v++) b.d(ink, 3 + (lean * v) / 13, -5 - v, 1, 1)
  for (let v = 0; v < 5; v++) {
    const half = [2, 5, 7, 8, 9][v]
    for (let u = -half; u <= half; u++)
      b.d(v === 0 ? mid.rim : ink, 3 + lean + u, -22 + v + R((u * lean) / 14), 1, 1)
  }
  b.d(mid.rim, 3 + lean - 5, -20 - (lean ? 2 : 0), 5, 1)
})
const row = {
  name: 'umbrellas',
  fade: 3,
  lasts: 20,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate
    it.tip = 0
    it.goes = 2 + Math.floor(speck(R(it.x), 4, 66) * 6)
    it.missing = 0
  },
  hold(it) {
    it.missing = it.age > 10 ? 1 : 0
  },
  step(it, w, dt) {
    // Hers goes up: she holds it overhead, and they have seen it.
    const up = w.gear.tools.umbrella.open > 0.5
    if (up && !it.tip) sound(it, w, 'rain', { volume: 0.6 })
    it.tip = toward(it.tip, up ? 1 : 0, dt * 2)
    it.missing = toward(it.missing, it.age > 10 ? 1 : 0, dt * 0.5)
    const rains = /rain|storm/.test(w.weather())
    if (!rains || Math.abs(seen(it, w).x) > 500) it.over = true
  },
  paint(it, { ctx }) {
    const before = ctx.globalAlpha
    for (let n = 0; n < 11; n++) {
      if (n === it.goes) ctx.globalAlpha = before * (1 - it.missing)
      const x = it.x - 130 + n * 26 + R(speck(n, 2, 65) * 7)
      const tipped = it.tip > 0.2 + 0.05 * n ? 1 : 0
      if (n !== it.goes || it.missing < 1) person(ctx, x, groundAt(it, x) + 3, tipped)
      ctx.globalAlpha = before
    }
  },
}

// ---- the hill

// Same Hill walks past once, some way behind the hill one stands on, with its lamp, its bench and its tree, and does
// not look round.
const feet = 9
const hill = poses(230, 90, ({ d, line, rnd }) => {
  for (let u = -106; u < 106; u++) {
    const y = -46 * Math.cos((u / 106) * Math.PI * 0.5) ** 1.3 - feet
    d(mid.shade, u, y, 1, -feet - y)
    d(mid.rim, u, y, 1, rnd() < 0.5 ? 2 : 1)
    if (rnd() < 0.3) d(mid.body, u, y + 5 + rnd() * 25, 5, 1)
  }
  d(mid.shade, -1, -80, 2, 26)
  d('#d9c78a', -3, -84, 6, 6)
  d('#fff3bb', -2, -83, 3, 3)
  d(mid.shade, 13, -58, 18, 2)
  d(mid.shade, 14, -62, 16, 1)
  d(mid.shade, 15, -57, 1, 5)
  d(mid.shade, 28, -57, 1, 6)
  line(mid.shade, -30, -48, -36, -76, 2)
  line(mid.shade, -35, -70, -50, -80)
  line(mid.shade, -35, -72, -24, -82)
})
const samehill = {
  name: 'walking-hill',
  large: true,
  passes: true,
  fade: 3,
  lasts: 14,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 0 : 430)
    it.gone = 0
  },
  hold() {},
  step(it, w, dt) {
    // It stops when she sits, as if it had only been standing there.
    it.v = toward(it.v ?? 19, w.quiet >= 1 && it.gone > 150 && it.gone < 520 ? 0 : 19, dt * 14)
    const before = it.gone
    it.gone += it.v * dt
    it.x -= it.v * dt
    if (Math.floor(before / 23) !== Math.floor(it.gone / 23)) sound(it, w, 'footfall', { volume: 0.35 })
    if (it.gone > 900) it.over = true
  },
  paint(it, { ctx, d }, s) {
    const y = R(groundAt(it, it.x)) + 12
    // Under its hem go a great many small feet, all in step.
    for (let n = 0; n < 17; n++) {
      const swing = R(3 * S(it.gone * 0.27 + (n % 2) * Math.PI))
      const up = Math.max(0, R(2 * S(it.gone * 0.27 + (n % 2) * Math.PI + 1.5)))
      d(near.shade, it.x - 86 + n * 10.6 + swing, y - feet - 2, 2, feet - up)
      d(near.shade, it.x - 88 + n * 10.6 + swing, y - 3 - up, 5, 2)
    }
    hill(ctx, it.x, y + R(S(it.gone * 0.27) * 1))
    s.shine(it.x, y - 81, 26, '#ffdf85', 0.8)
  },
}

export const folk = [
  {
    act: other,
    on: 'flats',
    id: 'other',
    x: X(38),
    rooms: ['the hill', 'the reeds', 'the still water', 'frog hall', 'the last dry place'],
    comes: { hour: [7.5, 18], weather: ['clear', 'wind'], perVisit: true, after: 3 },
  },
  {
    act: row,
    on: 'flats',
    id: 'umbrellas',
    x: X(300),
    rooms: [
      'the hill',
      'the reeds',
      'the still water',
      'the halt',
      'the long water',
      "Osa's yard",
      'frog hall',
      'the last dry place',
    ],
    comes: { weather: ['rain', 'storm'], after: 9, rest: 240 },
  },
  {
    act: samehill,
    on: 'flats',
    id: 'walking-hill',
    x: X(12),
    rooms: ['the hill'],
    comes: { when: 'samehill/clear', once: true, after: 5 },
  },
  // The same somebody with a lantern as everywhere. From the bench of the Still Water it is held out over the place
  // where the door of the house hangs in the pond.
  lanternFar({
    on: 'flats',
    id: 'lantern:marsh',
    from: { x: X(84) + 8, y: Y(28) },
    hint: { x: X(93), y: Y(37) },
    air: mid,
  }),
  // The same one, from the chair in the hollow trunk: out through the knot hole, and farther off.
  lanternFar({
    on: 'flats',
    id: 'lantern:marsh',
    from: { x: X(288) + 8, y: Y(16) },
    hint: { x: X(93), y: Y(37) },
    x: X(281),
    air: mid,
  }),
]
