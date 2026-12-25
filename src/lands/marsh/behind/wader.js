import { hull, limb, once, poses, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, behindOf, groundAt, seen, sound } from '../../kit/behind/stage.js'
import { fogOver } from '../parts/sight.js'
import { near } from './air.js'

// Something wades past behind the trees, one leg at a time, and the picture is too low for its body. When
// everything is still it stops, and a head comes down to see what has gone quiet.
const R = Math.round
const S = Math.sin
const [shade, body, light] = ['#1a2838', '#2c3f4e', '#5b7480']
const [over, stride] = [250, 118]
const wings = 420

const leg = once(34, over, ({ d, disk }) => {
  for (let v = 0; v < over; v++) {
    // Thin as a post up to the knee, and from there on with feathers.
    const up = over - v
    const half = up < 120 ? 4 : 4 + Math.max(0, up - 170) * 0.07
    d(shade, 17 - half - 1, v, 2 * half + 2)
    d(body, 17 - half, v, 1.4 * half)
    d(light, 17 - half, v)
    if (up % 19 === 5) d(shade, 14, v, 5)
  }
  disk(shade, 17, over - 122, 8, 10)
  disk(body, 16, over - 123, 6, 8)
  disk(light, 14, over - 126, 2, 4)
  for (const side of [-1, 1])
    for (let n = 0; n < 12; n++) d(shade, 17 + side * n - 1, over - 4 + n * 0.3, 3, 3)
})

const head = poses(
  110,
  64,
  (b, lid) => {
    const { d, disk, line } = b
    // The beak alone is as long as a boat.
    hull(b, shade, [
      [4, -12],
      [52, -1],
      [50, 3],
      [4, 9],
    ])
    hull(b, '#6d6a5c', [
      [6, -9],
      [49, -1],
      [6, 0],
    ])
    d(shade, 6, 0, 40, 1)
    disk(shade, -8, -3, 19, 15)
    disk(body, -9, -4, 17, 12)
    disk(light, -13, -9, 8, 4)
    // Two long plumes behind.
    for (const [v, long] of [
      [-10, 34],
      [-5, 26],
    ]) {
      line(shade, -20, v, -20 - long, v - 9, 3)
      line(light, -20, v - 1, -20 - long, v - 9)
    }
    disk(shade, -3, -6, 7, 6)
    if (lid) d('#82948c', -8, -6, 11, 1)
    else {
      disk('#d9c78a', -3, -6, 5, 4)
      disk(shade, -1, -5, 2, 2)
      d('#fff3bb', -5, -9, 2, 1)
    }
  },
  44,
)

/** Where a leg stands, counted from the middle of the body: planted for most of the time, then lifted and set. */
function footing(it, phase) {
  const p = (it.gone / stride + phase) % 1
  if (p < 0.66) return { dx: stride * (0.33 - p), lift: 0 }
  const q = (p - 0.66) / 0.34
  return { dx: stride * (-0.33 + 0.66 * smooth(q)), lift: 62 * S(q * Math.PI) * it.speed }
}

const act = {
  name: 'wader',
  only: 'stilt',
  large: true,
  passes: true,
  fade: 3,
  lasts: 15,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate - (w.reduced ? 0 : wings)
    it.gone = it.bow = it.stood = 0
    it.speed = 1
    it.land.state.waded = it.land.state.fogs
  },
  // Three pictures: it stands, it stands farther on, it looks.
  hold(it, w) {
    const n = Math.min(2, Math.floor(it.age / 5))
    it.x = alongOf(it, w) * it.layer.rate + (n - 1) * 90
    it.gone = 20 + n * 60
    it.speed = 0
    it.bow = n === 2 ? 1 : 0
  },
  step(it, w, dt) {
    const place = seen(it, w).x
    const wants = w.quiet >= 1 && Math.abs(place) < 170 && it.stood < 18
    if (wants) it.stood += dt
    it.speed = toward(it.speed, wants || it.bow > 0 ? 0 : 1, dt * 0.6)
    if (wants && !it.speed && !it.bow) sound(it, w, 'lapping', { pitch: 0.7, volume: 0.6 })
    it.bow = toward(it.bow, wants && it.speed === 0 ? 1 : 0, dt * 0.3)
    const before = it.gone
    it.gone += 27 * it.speed * dt
    it.x += 27 * it.speed * dt
    for (const phase of [0, 0.5])
      if ((it.gone / stride + phase) % 1 < (before / stride + phase) % 1) {
        it.set = { x: it.x + stride * 0.33, age: it.age }
        sound(it, w, 'heron-step', { volume: 0.5 })
      }
    if (place > wings) it.over = true
  },
  paint(it, b, s) {
    const { ctx, d } = b
    for (const phase of [0, 0.5]) {
      const { dx, lift } = footing(it, phase)
      const x = it.x + dx
      const foot = R(groundAt(it, x)) + 14
      ctx.drawImage(leg(), R(x) - 17, foot - over - R(lift))
      if (lift) continue
      // Mist lies round the foot, and the water it stands in.
      d(near.mist, x - 19, foot - 3, 38, 1)
      d(near.rim, x - 11, foot, 24, 1)
    }
    const { set } = it
    const since = set ? it.age - set.age : 9
    if (since < 2) {
      const y = R(groundAt(it, set.x)) + 13
      for (const side of [-1, 1]) d(near.mist, set.x + side * (12 + since * 34) - 7, y, 14, 1)
    }
    if (it.bow > 0) this.looks(it, b, s)
  },
  looks(it, b, s) {
    const u = smooth(it.bow)
    const x = it.x + 74 + 10 * u
    const y = R(groundAt(it, x)) - 250 + 196 * u + 2 * S(s.t * 0.8)
    const neck = (color, r, dx) =>
      limb(b, color, [
        [it.x + 20 + dx, y - 210, r + 5],
        [it.x + 34 + dx, y - 90, r + 2],
        [it.x + 12 + dx, y - 40, r],
        [x - 18 + dx, y - 4, r],
      ])
    neck(shade, 8, 0)
    neck(body, 5, -1)
    // First at her. Then along the shore, for as long as anybody could want to know why.
    const at = it.stood > 9 ? behindOf(it, s.w, it.hint).x : seen(it, s.w).x < 0 ? x + 9 : x - 9
    head(b.ctx, x, y, s.t % 6 > 5.75 ? 1 : 0, at < x)
    s.shine(x, y - 6, 22, '#d9c78a', 0.35 * u)
  },
}

/** Behind the western waters, in every second fog, and never while the heron herself stands close by. */
export const wader = {
  act,
  on: 'banks',
  id: 'wader',
  rooms: ['the hill', 'the reeds', 'the still water'],
  // Her own landing on the shore, which nobody else knows.
  hint: { x: -8400 + 226 * 16, y: 100 },
  comes: {
    when: (w, { land }) => {
      const fog = fogOver(land)
      return fog > 0.2 && fog < 0.85 && land.state.fogs % 2 === 1 && land.state.waded !== land.state.fogs
    },
    after: 4,
    rest: 200,
  },
}

/** Counts the fogs of this visit; `wader` comes with every second one. */
export function countFogs(land) {
  const { state } = land
  const fog = fogOver(land)
  state.fogs ??= 0
  if (fog > 0.2 && !state.hazy) state.fogs++
  state.hazy = fog > (state.hazy ? 0.05 : 0.2)
}
