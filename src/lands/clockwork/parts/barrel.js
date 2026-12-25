import { speck } from '../../kit/paint/raster.js'
import { sweep } from '../../kit/parts/movers/machinery.js'
import { toward } from '../../kit/numbers.js'
import { eighth, tunes } from '../../kit/tunes.js'
import { body, comb, radius, toothAt, trestle, wide } from '../look/barrel.js'
import { wayOf } from './train.js'

// The barrel of a musical box, as large as a barn. It lies along the picture on two trestles, and over it hangs
// the comb. As long as it stands its pins are folded in. Turning they come out, one for each note of the tune that
// is on it, broad enough to stand on: forward they go up, backward they come down, and the tune with them.
const R = Math.round
const ink = '#17101c'
const [deep, shade, brass, light, rim, cream] = ['#4a2836', '#85494a', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb'] // prettier-ignore
const { PI } = Math

// A pin takes six seconds from the floor to the top. At that pace the tune is slower than anybody would whistle it.
const pace = PI / 6
// Half a round is one whole tune, and it is on there twice.
const tune = tunes['clockwork/tune']
const step = PI / tune.eighths
// Which tooth plays which step of the scale: low ones left, high ones right.
const teeth = { 0: 1, 2: 3, 3: 4, 4: 11, 5: 13, 7: 16 }
const half = 17
const begins = 0.32

/** Each note as `{ a, degree, tooth }`; `a` is the angle from the top over the front, while the barrel stands as at first. */
export const notes = [0, 1].flatMap((round) =>
  Object.entries(tune.notes).map(([at, degree]) => ({
    a: begins + (Number(at) + round * tune.eighths) * step,
    degree,
    tooth: teeth[degree],
  })),
)

// Little ones that nobody can stand on, between them.
const studs = Array.from({ length: 40 }, (_, n) => ({
  x: 18 + Math.floor(speck(n, 3, 91) * 17) * 12,
  a: speck(n, 5, 92) * 2 * PI,
}))

const round = (a) => ((a % (2 * PI)) + 2 * PI) % (2 * PI)

const pinKind = {
  layer: -4,
  grip: 1,
  steps: 'metal',
  start: (it) => ([it.x, it.y] = placeOf(it)),
  box(it) {
    const { a, host } = it
    if (host.out < 1 || a > PI - 0.24) return null
    const [x, y] = [R(it.x), R(it.y)]
    return { left: x - half, right: x + half, top: y, bottom: y + 6, ledge: true }
  },
  step(it, w) {
    const before = it.a
    it.a = round(it.note.a + it.host.wound)
    // Over the top it goes, one way or the other, and takes a tooth with it.
    if (Math.abs(it.a - before) > PI) pluck(it, w)
    const [x, y] = placeOf(it)
    if (it.a < PI) sweep(w, it, x, y)
    else [it.x, it.y] = [x, y]
  },
  paint(it, b) {
    const { a, host } = it
    if (a > PI - 0.1) return
    const [x, y, s] = [R(it.x), R(it.y), Math.sin(a)]
    if (host.out <= 0) {
      // Folded in, only its lid is to be seen.
      const tall = Math.max(3, R(9 * s))
      b.d(ink, x - half, y - 1, 2 * half, tall + 2)
      b.d(shade, x - half + 1, y, 2 * half - 2, tall)
      b.d(light, x - half + 1, y, 2 * half - 2, 1)
      return
    }
    // The further it stands out, the longer its shadow falls down the barrel.
    const far = R(9 * host.out * Math.max(0.3, s))
    b.ctx.globalAlpha = 0.45
    b.d(ink, x - half + 2, y + 6, 2 * half - 4, far)
    b.ctx.globalAlpha = 1
    b.d(ink, x - half - 1, y - 1, 2 * half + 2, 8)
    b.d(brass, x - half, y, 2 * half, 6)
    b.d(rim, x - half, y, 2 * half, 3)
    b.d(cream, x - half, y, 2 * half, 1)
    for (const u of [-half + 4, half - 6]) b.d(ink, x + u, y + 3, 2, 2)
  },
}

const placeOf = ({ a, host, note }) => [
  host.x + toothAt(note.tooth),
  host.y - radius * (1 + Math.cos(a)) - 6,
]

function pluck(it, w) {
  const { host, note } = it
  if (host.out < 1) return
  host.rung[note.tooth] = 1
  const [x, y] = [it.x, host.top]
  w.noise('music-box', x, y, { note: note.degree, range: 620, volume: 1 })
  w.puff({ x, y: y - 4, vy: -26, spread: 16, count: 3, life: 0.7, colors: [cream, rim] })
}

const kind = {
  layer: -5,
  steps: 'metal',
  start(it, w) {
    for (const one of it.pins ?? []) w.remove(one)
    it.top = it.homeY - 2 * radius - 6
    it.wound = it.speed = it.out = it.sings = 0
    it.rung = Array.from({ length: 19 }, () => 0)
    it.pins = notes.map((note) =>
      w.add(it.land, { kind: pinKind, host: it, note, a: note.a, x: it.x, y: it.y, w: 2 * half, h: 8, free: true }),
    ) // prettier-ignore
  },
  // Whoever falls on to it from above stands there well enough.
  box: (it) => ({ left: it.x - wide / 2, right: it.x + wide / 2, top: it.top, bottom: it.top + 6, ledge: true }), // prettier-ignore
  step(it, w, dt) {
    it.train ??= it.land.things.find((one) => one.name === it.by)
    const goal = wayOf(it.train, 'forward') - wayOf(it.train, 'back')
    if (goal && !it.goal) w.noise('creak', it.x, it.y - radius, { pitch: 0.6, range: 520 })
    if (goal && !it.shown) {
      // On a narrow screen it is out of sight from the place where she drives it.
      it.shown = true
      w.glance(it.x - 60, it.y - radius, 1.6)
    }
    if (!goal && it.goal) w.noise('settle', it.x, it.y - radius, { range: 520 })
    it.goal = goal
    // It is heavy: it takes its time to begin, and to stop.
    it.speed = toward(it.speed, goal, dt * 1.6)
    const before = it.wound
    it.wound -= it.speed * pace * dt
    const notch = step / 2
    if (Math.floor(before / notch) !== Math.floor(it.wound / notch))
      w.noise('ratchet', it.x, it.y - radius, { volume: 0.25, pitch: 0.6, range: 420 })
    const wants = goal || Math.abs(it.speed) > 0.05 ? 1 : 0
    const out = it.out
    it.out = toward(it.out, wants, dt * 3)
    if (out && !it.out) w.noise('clank', it.x, it.y - radius, { volume: 0.6, range: 420 })
    it.sings = Math.abs(it.speed) === 1 ? it.sings + dt : 0
    for (let n = 0; n < 19; n++) it.rung[n] = Math.max(0, it.rung[n] - dt * 1.4)
  },
  // Whoever sits before it can write the tune down. Which one it is depends on which way it turns.
  hum: (it) =>
    it.sings > 2 * eighth
      ? { name: 'tune:clockwork/tune' + (it.speed < 0 ? '-back' : ''), loud: 1.1 }
      : null,
  paint(it, b) {
    const { ctx, d } = b
    const [x, foot] = [R(it.x), R(it.y)]
    const y = foot - radius - 6
    for (const u of [-wide / 2 - 8, wide / 2 + 8]) trestle(ctx, x + u, foot)
    body(ctx, x, y + radius + 2)
    for (const one of studs) {
      const a = one.a + it.wound
      if (Math.sin(a) < 0.12) continue
      const v = y - radius * Math.cos(a)
      d(deep, x - wide / 2 + one.x, v + 1, 6, Math.max(2, 4 * Math.sin(a)))
      d(light, x - wide / 2 + one.x, v, 6, 1)
    }
    comb(ctx, x, it.top - 1)
    it.rung.forEach((left, n) => {
      if (!left) return
      const u = x + toothAt(n) - 5
      b.ctx.globalAlpha = left
      d(cream, u + 1, it.top - 40, 9, 38)
      b.ctx.globalAlpha = 1
      d(cream, u, it.top - 4, 11, 3)
    })
  },
}

/**
 * Its foot is the floor it stands on, and the comb hangs from the roof over its top. `by` names the train
 * with the wheels `forward` and `back`.
 */
export const barrel = (more) => ({ kind, w: wide + 40, h: 2 * radius, free: true, ...more })
