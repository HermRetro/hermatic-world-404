import { airs } from './tones.js'
import { bent, halo, hull, limb, once, poses, rippled, smooth, toward } from './marks.js'
import { behindOf, groundAt, seen, sound } from './stage.js'

const R = Math.round
const S = Math.sin

// Just outside the widest ordinary picture, counted from its middle.
export const wings = 400
// Unless a land says otherwise, large things pass now and then.
export const seldom = { after: 6, chance: 0.4, rest: 150 }

// ---------------------------------------------------------------------------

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
      large: true,
      passes: true,
      fade: 2,
      lasts: 14,
      begin(it, w) {
        it.x = w.hero.x * it.layer.rate - (w.reduced ? 0 : way * (wings + 130))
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

// ---------------------------------------------------------------------------

/**
 * Something the size of a village that swims through the depths, with a tree and one lit house on its
 * back. `y` is where it swims, `pace` its speed. It sinks out of the way when something loud happens.
 */
export function leviathan({ way = -1, pace = 17, air = airs.deep.mid, ...rest } = {}) {
  const long = 304
  const lampLit = '#ffcc87'
  const body = once(long, 160, (b) => {
    const { d, disk, line, pine, rnd } = b
    // Facing left. A broad back, a full throat, and then for a long time tail.
    const back = (x) => 84 - 44 * Math.max(0, S(Math.min(1, x / 262) ** 0.72 * Math.PI)) ** 0.75
    const under = (x) => 92 + 40 * Math.max(0, S(Math.min(1, x / 238) ** 0.7 * Math.PI)) ** 0.8
    limb(b, air.shade, [
      [246, 88, 7],
      [262, 78, 9],
      [282, 56, 6],
      [292, 40, 1],
    ])
    limb(b, air.shade, [
      [246, 88, 7],
      [266, 92, 8],
      [286, 104, 5],
      [298, 116, 1],
    ])
    line(air.rim, 254, 76, 288, 42)
    for (let x = 0; x < 256; x++) {
      const y = back(x)
      const low = Math.max(y + 9, under(x))
      d(air.shade, x + 2, y, 1, low - y)
      d(air.body, x + 2, y, 1, (low - y) * 0.52)
      if (rnd() < 0.9) d(air.rim, x + 2, y, 1, rnd() < 0.3 ? 2 : 1)
      // Pleats run along its throat.
      if (x > 8 && x < 118)
        for (let n = 0; n < 5; n++)
          if ((x + n * 5) % 31 > 4) d(air.body, x + 2, low - 5 - n * 6 + x * 0.03)
    }
    for (let x = 0; x < 58; x++) d('#0f1229', x + 3, 97 + 5 * S(x * 0.045) - x * 0.05, 1, 2)
    disk('#0f1229', 66, 88, 4, 3)
    d(lampLit, 64, 87, 3, 2)
    d(air.rim, 61, 83, 10)
    limb(b, '#0f1229', [
      [96, 116, 11],
      [116, 136, 8],
      [142, 152, 2],
    ])
    line(air.rim, 90, 112, 134, 146)
    for (let n = 0; n < 22; n++) d(air.rim, 20 + rnd() * 190, 58 + rnd() * 26, 1 + rnd() * 2)
    // On its back a garden, a tree, a house that has settled a little into the grass.
    for (let x = 74; x < 168; x++) {
      const y = back(x - 2)
      d('#24485a', x, y - 3 - rnd() * 2, 1, 6)
      if (rnd() < 0.16) d('#3f7a79', x, y - 6, 1, 4)
    }
    pine(146, back(144), 38, air.shade, air.rim)
    pine(158, back(156), 23, air.shade, air.rim)
    pine(84, back(82), 17, air.shade, air.rim)
    const foot = R(back(109)) - 1
    d(air.shade, 98, foot - 19, 26, 21)
    d('#3b3350', 99, foot - 18, 24, 17)
    for (let n = 0; n < 9; n++) d(n ? '#6a3f52' : '#a3606a', 104 - n, foot - 28 + n, 14 + 2 * n)
    d(air.shade, 116, foot - 33, 4, 9)
    d(lampLit, 103, foot - 13, 6, 6)
    d('#fff3bb', 103, foot - 13, 6, 2)
    d(air.shade, 105, foot - 13, 1, 6)
    d('#a3606a', 114, foot - 12, 5, 12)
  })
  return {
    act: {
      name: 'leviathan',
      large: true,
      passes: true,
      fade: 3,
      lasts: 14,
      begin(it, w) {
        it.x = w.hero.x * it.layer.rate - (w.reduced ? 0 : way * (wings + 160))
        it.sunk = 0
        it.fright = 0
      },
      hold() {},
      hear(it, name) {
        if (name === 'thud' || name === 'bell' || name === 'crack' || name === 'roar') it.fright = 5
      },
      step(it, w, dt) {
        it.fright = Math.max(0, it.fright - dt)
        it.sunk = toward(it.sunk, it.fright ? 1 : 0, dt * 0.25)
        it.x += way * pace * (1 - 0.5 * w.quiet) * dt
        const place = seen(it, w).x * way
        if (place > wings + 180 || place < -3 * wings) it.over = true
      },
      paint(it, { ctx, d }, s) {
        const { t } = s
        const y = it.y - 76 + 5 * S(t * 0.5) + 90 * smooth(it.sunk)
        ctx.save()
        ctx.translate(R(it.x), R(y))
        if (way > 0) ctx.scale(-1, 1)
        rippled(ctx, body(), -long / 2, 0, (u) => 9 * S(t * 0.9 - u * 0.012) * (u / long) ** 1.6)
        // Smoke from the chimney trails behind the way it swims.
        for (let n = 0; n < 5; n++) {
          const age = (t * 0.35 + n / 5) % 1
          d(air.rim + (age < 0.5 ? '99' : '44'), -34 + age * 34, -3 - age * 15 + 2 * S(age * 9), 3, 2)
        }
        ctx.restore()
        const lampX = it.x + way * 46
        halo(ctx, lampX, y + 31, 17, lampLit)
        s.shine(lampX, y + 31, 20, lampLit, 0.6)
      },
    },
    comes: seldom,
    ...rest,
  }
}

// ---------------------------------------------------------------------------

/**
 * A face in the rock, asleep. It breathes, always. Something loud near it opens one eye, which looks at
 * her, or at the `hint`, and falls shut again. Stands on the ground of its layer.
 */
export function sleeper({ air = airs.dusk.mid, ...rest } = {}) {
  const face = poses(
    190,
    178,
    (b, open) => {
      const { d, disk, rnd, line } = b
      const edge = (v) =>
        74 * Math.sqrt(Math.max(0, 1 - ((v + 58) / 104) ** 2)) +
        3 * S(v * 0.11) +
        2 * S(v * 0.27) +
        S(v * 0.7)
      for (let v = -161; v < 0; v++) {
        const w = edge(v) + (v > -14 ? (v + 14) * 1.2 : 0)
        if (w < 2) continue
        d(air.shade, -w, v, 2 * w)
        d(air.body, -w, v, w * (1.55 + 0.1 * S(v * 0.1)))
        if (rnd() < 0.75) d(air.rim, -w, v, v < -140 ? 3 : 2)
      }
      // Beds of the rock run through the face as if it had always lain there.
      for (const v of [-128, -107, -34, -17])
        for (let x = -66; x < 50; x++)
          if (S(x * 0.11 + v) > -0.55) d(air.shade, x, v + 3 * S(x * 0.05 + v))
      for (const side of [-1, 1]) {
        limb(b, air.shade, [
          [side * 10 - 6, -92, 2],
          [side * 28 - 6, -99, 4],
          [side * 47 - 6, -90, 2],
        ])
        for (let x = -14; x <= 14; x++) {
          const bow = R(5 - (x * x) / 40)
          d(air.shade, side * 28 - 6 + x, -78 - bow, 1, bow * 2 + 2)
          d(air.rim, side * 28 - 6 + x, -79 - bow)
        }
      }
      if (open) {
        disk('#8a5a48', 22, -77, 11, open)
        disk('#cf9860', 22, -77, 8, open - 1)
      }
      for (const [x, y, c] of [
        [-2, -88, air.shade],
        [-9, -88, air.rim],
      ])
        for (let v = 0; v < 34; v++) d(c, x - (c === air.rim ? v * 0.24 : -v * 0.28), y + v, 3)
      disk(air.shade, -6, -50, 15, 6)
      disk(air.body, -7, -53, 13, 6)
      d(air.rim, -17, -57, 9)
      for (const x of [-14, 2]) disk('#0f1229', x, -48, 3, 2)
      for (let x = -26; x < 20; x++) {
        const v = -31 + R(3 * Math.cos((x + 3) * 0.08))
        d('#0f1229', x, v, 1, 2)
        d(air.rim, x, v + 5)
      }
      for (let n = 0; n < 6; n++) line(air.shade, -60 + n * 3, -60 - n * 8, -52 + n * 4, -54 - n * 7)
      // Moss grows over its brow and hangs down on both sides.
      for (let n = 0; n < 46; n++) {
        const x = -60 + rnd() * 104
        const top = -58 - 104 * Math.sqrt(1 - (Math.min(73, Math.abs(x)) / 74) ** 2)
        const long = 3 + (Math.abs(x) / 60) * 16 * rnd() + rnd() * 6
        for (let v = 0; v < long; v++)
          d(v < 3 ? '#35646c' : '#2a4f5e', x + S(v * 0.4 + x), top + v, v < 3 ? 3 : 1)
      }
    },
    176,
  )
  return {
    act: {
      name: 'sleeper',
      hear(it, name) {
        if (['thud', 'bell', 'crack', 'roar', 'knock'].includes(name)) it.woken = 5
      },
      begin(it) {
        it.woken = it.lid = 0
      },
      step(it, w, dt) {
        it.woken = Math.max(0, it.woken - dt)
        it.lid = toward(it.lid, it.woken ? 6 : 0, dt * 5)
      },
      paint(it, b, s) {
        const { ctx, d } = b
        // Four seconds in, four seconds out. The whole hill rises by two pixels.
        const breath = S(s.t * 0.78)
        const y = it.y + 5
        const lid = R(it.lid / 2) * 2
        const { x } = it
        face(ctx, x, y - R(1 + breath), lid)
        d(air.shade, x - 92, y - 3, 184, 4)
        if (lid > 2) {
          const goal = it.hint ? behindOf(it, s.w, it.hint) : behindOf(it, s.w, s.w.hero)
          const look = Math.max(-4, Math.min(4, (goal.x - x) / 26))
          const up = y - 78 - R(1 + breath)
          b.disk('#0f1229', x + 22 + look, up, 3, Math.min(5, lid - 1))
          d('#ffe4a0', x + 19 + look, up - lid + 2, 2, 2)
          s.shine(x + 22, up, 18, '#ffcc87', 0.4)
        }
        // Warm breath rolls out over the ground and thins.
        const out = (s.t * 0.78 + Math.PI / 2) % (Math.PI * 2)
        for (let n = 0; n < 6; n++) {
          const age = (out - n * 0.16) / Math.PI
          if (age <= 0 || age > 1) continue
          const u = 12 + age * 58 + n * 5
          d(
            air.rim + (age < 0.55 ? '70' : '34'),
            x - 6 - u,
            y - 44 + age * 26 + 3 * S(n * 2 + age * 4),
            9 - n * 0.6,
            3,
          )
        }
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

/**
 * Something long that comes out of one hole in the wall and goes into another. The holes are always
 * there; give it a layer with a `rockface`. `to` is the second hole in the world, `long` its length,
 * `time` how many seconds it takes.
 * `sag` bends its way downwards, or upwards when negative.
 */
export function threader({
  to,
  long = 620,
  time = 11,
  sag = 60,
  thick = 9,
  skin = ['#2a4f63', '#3f7783', '#9fd8c8'],
  air = airs.deep.near,
  ...rest
}) {
  const hole = poses(
    60,
    50,
    ({ d, disk, rnd }) => {
      disk(air.body, 0, -20, 23, 18)
      disk(air.shade, 1, -20, 20, 15)
      disk('#0b0f22', 2, -19, 17, 13)
      for (let n = 0; n < 16; n++) {
        const a = 3 + rnd() * 3.4
        d(air.rim, 21 * Math.cos(a), -20 + 17 * S(a), 2 + rnd() * 3)
      }
    },
    49,
  )
  // Its body is laid out of round slices: first all their edges, then all
  // their flesh, then the light along the top. The head has a flat snout.
  const [flesh, light, spot] = skin
  const slices = [
    ({ disk }, r) => disk('#0f1229', 0, -16, r + 1),
    ({ disk }, r) => disk(flesh, 0, -16, r, r - 0.5),
    ({ disk }, r) => disk(light, 0, -17 - r * 0.35, r * 0.62, r * 0.34),
    ({ d }, r) => d(spot, -1, -15, r > 5 ? 3 : 2, 2),
    ({ d }, r) => {
      for (let j = 0; j < 7; j++) d(j < 2 ? '#0f1229' : light, -j * 0.8, -15 - r - j, 4 - j * 0.45)
    },
  ].map((paint) => poses(38, 38, (b, r) => paint(b, r)))
  return {
    act: {
      name: 'threader',
      large: true,
      fade: 0.2,
      start(it) {
        it.endX = to.x * it.layer.rate
        it.endY = to.y * it.layer.rate
        it.way = Math.hypot(it.endX - it.homeX, it.endY - it.homeY) * 1.12
      },
      begin(it, w) {
        it.head = 0
        sound(it, w, 'slither', { duration: time })
      },
      hold(it) {
        it.head = it.way * 0.8
      },
      step(it, _w, dt) {
        it.head += ((it.way + long) / time) * dt
        if (it.head > it.way + long) it.over = true
      },
      stay(it, b) {
        hole(b.ctx, it.homeX, it.homeY + 20)
        hole(b.ctx, it.endX, it.endY + 20)
      },
      paint(it, { ctx, d }, s) {
        const at = (m) => {
          const u = m / it.way
          const sway = 7 * S(u * 9 - s.t * 1.7) * S(u * Math.PI)
          return [
            it.homeX + (it.endX - it.homeX) * u,
            it.homeY + (it.endY - it.homeY) * u + 4 * sag * u * (1 - u) + sway,
          ]
        }
        const gap = 3
        const from = Math.max(0, it.head - long)
        const end = Math.min(it.way, it.head)
        const width = (back) =>
          R(thick * Math.min(1, 0.82 + back / 90) * Math.min(1, (long - back) / 220 + 0.12))
        for (const [n, slice] of slices.entries())
          for (let m = from; m < end; m += gap) {
            // Marks stay with the body, not with the wall.
            const k = Math.floor((it.head - m) / gap)
            const r = width(it.head - m)
            if ((n === 3 && k % 5 !== 4) || (n === 4 && (k % 14 !== 9 || r < 5))) continue
            const [x, y] = at(m)
            slice(ctx, x, y + 16, r)
          }
        if (it.head < it.way) {
          const [x, y] = at(it.head)
          const side = Math.sign(it.endX - it.homeX)
          const look = Math.sign(behindOf(it, s.w, s.w.hero).x - x)
          d('#0f1229', x + side * 2 - 2, y - 6, 6, 5)
          d('#ffe4a0', x + side * 2 - 1, y - 5, 4, 3)
          d('#0f1229', x + side * 2 + (look > 0 ? 1 : 0), y - 5, 2, 3)
          d('#0f1229', x + side * 2 + (side > 0 ? 0 : -6), y + 4, 7, 1)
          s.shine(x, y - 4, 14, '#ffe4a0', 0.35)
        }
        // Only what is outside shows: the near lip of each hole covers it again.
        for (const [x, y] of [
          [it.homeX, it.homeY],
          [it.endX, it.endY],
        ]) {
          for (let n = -17; n <= 17; n += 2)
            d(air.shade, x + n, y + 14 * Math.sqrt(Math.max(0, 1 - (n / 21) ** 2)), 2, 4)
        }
      },
    },
    comes: seldom,
    ...rest,
  }
}
