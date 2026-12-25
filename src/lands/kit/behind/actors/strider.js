import { airs } from '../tones.js'
import { bent, hull, limb, once, poses, smooth } from '../marks.js'
import { toward } from '../../numbers.js'
import { alongOf, behindOf, groundAt, seen, sound } from '../stage.js'
import { wings, seldom } from './usual.js'

const S = Math.sin
const R = Math.round

function trunk(air, long) {
  return once(64, long, ({ d, rnd }) => {
    // Hair hangs down its leg in long locks and hides most of the foot.
    const half = (v) => 13 + 9 * (1 - v / long) ** 2 + 6 * Math.exp(-(((long - 26 - v) / 15) ** 2))
    for (let v = 0; v < long; v++) {
      const r = half(v) + 1.2 * S(v * 0.4) + S(v * 0.17)
      d(air.shade, 32 - r, v, 2 * r)
      d(air.body, 32 - r, v, 1.35 * r)
    }
    for (let n = 0; n < long * 0.8; n++) {
      const v = rnd() * (long - 24)
      const u = (rnd() * 1.8 - 0.9) * half(v)
      d(u < -4 ? air.rim : air.shade, 32 + u, v, 1, 4 + rnd() * 13)
    }
    for (let v = 6; v < long - 12; v++) if (rnd() < 0.62) d(air.rim, 32 - half(v), v)
    for (let n = -5; n <= 5; n++) {
      const drop = 11 + rnd() * 9
      d(n < 0 ? air.body : air.shade, 32 + n * 3.6, long - 26, 4, drop)
      d(n < -1 ? air.rim : air.shade, 32 + n * 3.6, long - 22, 1, drop - 5)
    }
    for (const u of [-13, -4, 5]) {
      d(air.shade, 32 + u, long - 7, 9, 7)
      d(air.rim, 32 + u + 1, long - 7, 5)
    }
  })
}

function belly(air) {
  return once(260, 150, ({ d, rnd }) => {
    for (let x = 0; x < 260; x++) {
      const u = (x - 130) / 130
      const low = R(104 * Math.sqrt(Math.max(0, 1 - u ** 4)) - 10 + 4 * S(x * 0.09))
      if (low <= 0) continue
      const lock = R(5 + 14 * Math.abs(S(x * 0.21)) + rnd() * 9)
      d(air.shade, x, 0, 1, low + lock)
      d(air.body, x, 0, 1, low - 14 + 5 * S(x * 0.05))
      if (rnd() < 0.3) d(air.rim, x, low - 8 + rnd() * 6, 1, 4 + rnd() * 10)
    }
    for (let n = 0; n < 16; n++) {
      const x = 20 + rnd() * 220
      d(air.shade, x, 86, 2, 20 + rnd() * 34)
    }
  })
}

// The head comes down on its neck: broad, mossy, with two small horns.
function gentle(air) {
  return poses(
    150,
    110,
    (b, open) => {
      const { d, disk, rnd } = b
      for (const [dx, r] of [
        [20, 0],
        [31, -1],
      ]) {
        limb(b, dx === 20 ? air.shade : air.body, [
          [-12 + dx, -78, 3 + r],
          [-2 + dx, -92, 3 + r],
          [10 + dx, -98, 2],
          [16 + dx, -106, 0.8],
        ])
      }
      hull(b, air.shade, [
        [-24, -84],
        [6, -92],
        [28, -80],
        [40, -56],
        [52, -30],
        [54, -12],
        [44, -3],
        [22, -4],
        [4, -26],
        [-14, -46],
      ])
      hull(b, air.body, [
        [-20, -82],
        [5, -89],
        [25, -78],
        [36, -54],
        [47, -30],
        [48, -16],
        [36, -14],
        [16, -34],
        [-8, -56],
      ])
      for (let n = 0; n < 34; n++) {
        const u = rnd()
        d(air.rim, -18 + 60 * u + rnd() * 8, -84 + 52 * u + rnd() * 18, 1, 3 + rnd() * 5)
      }
      for (let n = 0; n < 9; n++) d(air.shade, -18 + n * 5, -56 + n * 5, 3, 14 + rnd() * 16)
      disk(air.shade, 47, -14, 3, 2)
      d(air.rim, 40, -5, 9)
      limb(b, air.shade, [
        [-10, -76, 5],
        [-24, -66, 6],
        [-34, -50, 2],
      ])
      disk(air.shade, 20, -56, 6, 5)
      if (open) {
        disk('#e59a62', 20, -56, 4, open + 1)
        d('#ffe4a0', 18, -57 - open + 1, 3, open)
        d(air.shade, 20, -56 - open, 2, open * 2 + 1)
      } else d(air.rim, 15, -55, 10)
    },
    108,
  )
}

const stride = 92
const planted = 0.72
const hips = [
  { at: -84, phase: 0.1, far: true },
  { at: 62, phase: 0.6, far: true },
  { at: -58, phase: 0.6 },
  { at: 88, phase: 0.1 },
]

function footing(it, hip) {
  const p = (it.gone / stride + hip.phase) % 1
  const reach = (stride * planted) / 2
  if (p < planted) return { dx: reach - p * stride, lift: 0 }
  const q = (p - planted) / (1 - planted)
  // Whoever stops puts all its feet down.
  return { dx: -reach + 2 * reach * smooth(q), lift: 20 * it.speed * S(q * Math.PI), q }
}

/**
 * An animal so large that only its legs are in the picture. It walks past and is gone. When she sits
 * still long enough it stops, and its head comes down to see what is there; with a `hint` it then looks
 * that way. `way` is 1 or -1, `pace` its speed, `tall` how high its belly is.
 */
export function strider({ way = 1, pace = 30, tall = 176, air = airs.dusk.near, ...rest } = {}) {
  const far = trunk({ ...air, body: air.shade, rim: air.body }, tall)
  const close = trunk(air, tall)
  const body = belly(air)
  const head = gentle(air)
  return {
    act: {
      name: 'strider',
      only: 'stilt',
      large: true,
      passes: true,
      fade: 2,
      lasts: 14,
      begin(it, w) {
        it.x = alongOf(it, w) * it.layer.rate - (w.reduced ? 0 : way * (wings + 130))
        it.gone = it.bow = it.look = 0
        it.speed = 1
        it.stood = 0
      },
      hold(it) {
        it.gone = 20
        it.speed = 0
        it.bow = it.look = it.hint ? 1 : 0
      },
      step(it, w, dt) {
        const place = seen(it, w).x * way
        // It only stops where she can see all of it, and never twice.
        const wants = w.quiet >= 1 && Math.abs(place) < 150 && it.stood < 16
        it.speed = toward(it.speed, wants ? 0 : 1, dt * 0.5)
        if (wants) it.stood += dt
        const down = wants && it.speed === 0
        it.bow = toward(it.bow, down ? 1 : 0, dt * 0.28)
        if (it.bow > 0 && !down) it.speed = 0
        it.look = toward(it.look, it.bow === 1 && it.stood > 9 ? 1 : 0, dt * 0.6)
        const before = it.gone
        it.gone += pace * it.speed * dt
        it.x += way * pace * it.speed * dt
        for (const hip of hips) {
          const last = (before / stride + hip.phase) % 1
          if ((it.gone / stride + hip.phase) % 1 < last) {
            sound(it, w, 'footfall', { dx: way * hip.at })
            it.landed = { x: it.x + way * (hip.at + stride * 0.36), age: it.age }
          }
        }
        if (place > wings + 160 || place < -2 * wings) it.over = true
      },
      paint(it, b, s) {
        const { ctx } = s
        const hipY = it.y - tall
        const leg = (hip) => {
          const { dx, lift, q = 0 } = footing(it, hip)
          const knee = q ? 15 * S(q * Math.PI) : 0
          const image = hip.far ? far() : close()
          const under = groundAt(it, it.x + way * (hip.at + dx)) - tall
          bent(ctx, image, it.x + way * hip.at - 32, under - lift + (hip.far ? 1 : 7), (v) => {
            const u = v / tall
            return way * (dx * u * (0.6 + 0.4 * u) + knee * S(u * Math.PI))
          })
        }
        const bob = it.speed * 1.5 * S((it.gone / stride) * Math.PI * 4)
        for (const hip of hips) if (hip.far) leg(hip)
        ctx.drawImage(body(), R(it.x) - 130, R(hipY - 88 + bob))
        for (const hip of hips) if (!hip.far) leg(hip)
        if (it.bow > 0) bowed(it, b, s, hipY)
        // Dust comes up slowly where a foot has come down.
        const { landed } = it
        const since = landed ? it.age - landed.age : 9
        if (since < 1.6)
          for (let n = 0; n < 9; n++) {
            const u = (n - 4) * (4 + since * 5)
            b.d(
              air.rim + (since < 0.8 ? 'aa' : '55'),
              landed.x + u,
              it.y - since * (5 + (n % 3) * 3),
              3 - since,
              2,
            )
          }
      },
    },
    comes: seldom,
    ...rest,
  }

  function bowed(it, b, s, hipY) {
    const { ctx, t } = s
    const u = smooth(it.bow)
    const x = it.x + way * (128 + 14 * u)
    const y = hipY - 60 + u * (tall - 14) + S(t * 0.9) * 1.5
    limb(b, air.shade, [
      [it.x + way * 92, hipY - 50, 34],
      [it.x + way * 122, (hipY - 50) * 0.55 + (y - 74) * 0.45, 24],
      [x - way * 8, y - 74, 17],
    ])
    limb(b, air.body, [
      [it.x + way * 88, hipY - 54, 27],
      [it.x + way * 117, (hipY - 50) * 0.55 + (y - 78) * 0.45, 18],
      [x - way * 10, y - 78, 12],
    ])
    const blink = t % 5.2 > 5
    const open = it.bow < 0.8 || blink ? 0 : it.bow < 1 ? 1 : 3
    let turned = way < 0
    // It looks at her first. Then, if it knows something, it looks there.
    if (it.hint && it.look > 0.5) turned = behindOf(it, s.w, it.hint).x < x
    head(ctx, x, y, open, turned)
    if (open) s.shine(x + (turned ? -20 : 20), y - 56, 16, '#ffb46b', 0.5)
  }
}
