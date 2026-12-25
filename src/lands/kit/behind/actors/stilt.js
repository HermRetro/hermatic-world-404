import { airs } from '../tones.js'
import { hull, limb, once, poses, smooth } from '../marks.js'
import { toward } from '../../numbers.js'
import { alongOf, behindOf, groundAt, seen, sound } from '../stage.js'
import { seldom, wings } from './usual.js'

const R = Math.round
const S = Math.sin
const ink = '#0f1229'
const loud = new Set(['thud', 'bell', 'crack', 'roar', 'splash'])

function body(air) {
  return once(104, 66, (b) => {
    const { d } = b
    const shape = [
      [6, 36],
      [22, 22],
      [48, 12],
      [74, 14],
      [92, 26],
      [98, 40],
      [84, 54],
      [58, 60],
      [36, 52],
      [18, 44],
    ]
    for (const [dx, dy] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ])
      hull(
        b,
        ink,
        shape.map(([x, y]) => [x + dx, y + dy]),
      )
    hull(b, air.body, shape)
    hull(b, air.shade, [
      [8, 37],
      [36, 34],
      [70, 40],
      [84, 53],
      [58, 59],
      [36, 51],
      [18, 43],
    ])
    // Long feathers lie over its back and hang out behind.
    for (let n = 0; n < 9; n++) d(air.rim, 14 + n * 7, 30 - n * 1.6 + (n % 2), 9, 1)
    for (let n = 0; n < 5; n++) d(air.shade, 2 + n * 4, 39 + n * 3, 12, 2)
    for (let x = 30; x < 88; x++) d(air.rim, x, R(18 - 5 * S(((x - 30) / 58) * Math.PI)))
  })
}

const face = (air) =>
  poses(
    70,
    30,
    (b, n) => {
      const { d, disk } = b
      disk(ink, 0, -12, 9, 8)
      disk(air.body, 0, -12, 7, 6)
      d(air.rim, -4, -18, 9)
      // The beak, long and a little open when it has something to say.
      for (let x = 0; x < 26; x++) {
        const high = Math.max(1, R(6 - x * 0.2))
        d(ink, 7 + x, -14 + R(x * 0.12), 1, high + 2)
        d(x < 20 ? '#c57351' : '#ffb27e', 7 + x, -13 + R(x * 0.12), 1, Math.max(1, high - 1))
      }
      for (let x = 0; x < 15; x++) d(ink, -8 - x, -17 - R(x * 0.25), 1, 3)
      for (let x = 0; x < 13; x++) d(air.rim, -8 - x, -16 - R(x * 0.25))
      if (n) {
        disk('#ffcc87', 2, -13, 2)
        d(ink, 2, -13, 2, 2)
      } else d(air.rim, 0, -13, 5)
    },
    29,
  )

const stride = 74
// Where its two legs are in a step. One stands while the other is in the air.
const legs = [
  { at: -7, phase: 0, far: true },
  { at: 7, phase: 0.5 },
]
function reach(it, leg) {
  const p = (it.gone / stride + leg.phase) % 1
  if (p < 0.62) return { dx: 23 - (p / 0.62) * 46, lift: 0 }
  const q = (p - 0.62) / 0.38
  return { dx: -23 + 46 * smooth(q), lift: 26 * S(q * Math.PI) }
}

/**
 * Stilt, the one heron of this world. It wades past one leg at a time, and where it is `tall` enough only
 * its legs are in the picture. When she sits still it stops and its head comes down to look at her, and
 * then, with a `hint`, that way. Something loud makes it freeze with one leg in the air. `stands` keeps it
 * at its place. It is in one land at a time (`apart('stilt', w, land)`).
 */
export function stilt({
  tall = 210,
  way = 1,
  pace = 21,
  stands = false,
  air = airs.high.near,
  ...rest
} = {}) {
  const trunk = body(air)
  const head = face(air)
  return {
    act: {
      name: 'stilt',
      only: 'stilt',
      large: !stands,
      passes: !stands,
      fade: 2,
      lasts: 14,
      start(it) {
        it.gone = it.bow = it.look = it.stood = it.frozen = 0
        it.speed = stands ? 0 : 1
      },
      begin(it, w) {
        this.start(it)
        if (!stands) it.x = alongOf(it, w) * it.layer.rate - (w.reduced ? 0 : way * (wings + 60))
      },
      hear(it, name) {
        if (loud.has(name)) it.frozen = 4
      },
      hold(it, w) {
        it.speed = 0
        it.bow = w.quiet >= 1 || !stands ? 1 : 0
        it.look = it.hint ? 1 : 0
      },
      step(it, w, dt) {
        const place = seen(it, w).x * way
        it.frozen = Math.max(0, it.frozen - dt)
        const wants = !it.frozen && w.quiet >= 1 && Math.abs(place) < 190 && it.stood < 22
        if (wants) it.stood += dt
        // It finishes its step before it stops, and lifts its head before it goes on.
        const both = legs.every((leg) => reach(it, leg).lift < 1)
        const still = stands || it.frozen > 0 || (wants && both) || it.bow > 0
        it.speed = still ? 0 : toward(it.speed, 1, dt * 1.5)
        it.bow = toward(it.bow, wants && still ? 1 : 0, dt * 0.45)
        it.look = toward(it.look, it.bow === 1 && it.stood > 5 ? 1 : 0, dt)
        const before = legs.map((leg) => reach(it, leg).lift)
        it.gone += pace * it.speed * dt
        it.x += way * pace * it.speed * dt
        for (const [n, leg] of legs.entries())
          if (before[n] > 0 && reach(it, leg).lift === 0) sound(it, w, 'footfall', { volume: 0.5 })
        if (!stands && (place > wings + 80 || place < -2 * wings)) it.over = true
      },
      paint(it, b, s) {
        const { d } = b
        const foot = groundAt(it, it.x) + 2
        const hip = foot - tall + 1.5 * S(s.t * 0.7)
        for (const leg of legs) {
          const still = stands && it.speed === 0
          const { dx, lift } = still ? { dx: leg.at * 0.6, lift: 0 } : reach(it, leg)
          const top = [it.x + way * leg.at, hip]
          const toe = [it.x + way * (leg.at + dx), foot - lift]
          // Its knee bends backwards, more so while the leg is in the air.
          const knee = [
            (top[0] + toe[0]) / 2 - way * (3 + lift * 0.7),
            (top[1] + toe[1]) / 2 - lift * 0.4,
          ]
          const stick = [
            [...top, 2.6],
            [...knee, 2],
            [...toe, 1.5],
          ]
          limb(b, ink, stick, 1.2)
          limb(b, leg.far ? air.shade : air.rim, stick)
          d(ink, knee[0] - 4, knee[1] - 4, 8, 9)
          d(leg.far ? air.shade : air.rim, knee[0] - 3, knee[1] - 3, 6, 7)
          d(ink, toe[0] - 7, toe[1] - 2, 15, 4)
          d(leg.far ? air.shade : air.rim, toe[0] - 6, toe[1] - 1, 13, 1)
        }
        b.ctx.save()
        b.ctx.translate(R(it.x), R(hip - 34))
        b.ctx.scale(way, 1)
        b.ctx.drawImage(trunk(), -50, -20)
        b.ctx.restore()
        neck(it, b, s, hip, foot)
      },
    },
    ...(stands ? {} : { comes: seldom }),
    ...rest,
  }

  function neck(it, b, s, hip, foot) {
    const u = smooth(it.bow)
    const chest = [it.x + way * 40, hip - 24]
    const high = hip - 92
    const low = Math.max(hip - 10, foot - 50)
    const x = it.x + way * (56 + 30 * u)
    const y = high + (low - high) * u
    const line = [
      [...chest, 6],
      [chest[0] + way * (22 + 18 * u), chest[1] + (y - chest[1]) * 0.35 - 6, 4.4],
      [x + way * (4 + 14 * S(u * Math.PI)), chest[1] + (y - chest[1]) * 0.72, 3.4],
      [x, y - 10, 3],
    ]
    limb(b, ink, line, 1.6)
    limb(b, air.body, line)
    limb(b, air.rim, line, -2, -way)
    let left = way < 0
    // It looks back at her first. Then, if it knows something, it looks there.
    if (it.bow > 0.6) left = seen(it, s.w).x + way * 80 > 0
    if (it.hint && it.look > 0.5) left = behindOf(it, s.w, it.hint).x < x
    head(b.ctx, x, y, s.t % 4.7 > 4.55 ? 0 : 1, left)
  }
}
