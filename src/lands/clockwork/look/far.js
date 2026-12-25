import { speck } from '../../kit/paint/raster.js'
import { rolling } from '../../kit/behind/marks.js'
import { beaten, gear, meshed, toothOn } from './gear.js'

// Country inside the clock. Where other lands have hills there are wheels here, as large as hills, one behind the
// other down to a glow that must come from somewhere below. People live on the towers that carry their axles.
const R = Math.round
const S = Math.sin

/** The air: dark above, and down below the light of a fire nobody has ever seen. */
export function glow({ tones, high = 520, low = 200, every = 58 }) {
  const period = 1280
  const line = rolling(period, [
    [1, 9],
    [3, 5],
    [7, 3],
  ])
  return {
    period,
    up: high,
    down: low,
    over: tones[0],
    under: tones.at(-1),
    ground: () => 0,
    *paint({ d }) {
      d(tones[0], 0, -high, period, high + low)
      for (const [n, tone] of tones.slice(1).entries()) {
        for (let x = 0; x < period; x += 2) {
          const y = R(low - 90 - (tones.length - 2 - n) * every + line(x + n * 230))
          d(tone, x, y, 2, low - y)
          for (let j = 0; j < 6; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
        }
        yield
      }
    },
  }
}

// The floors of a tower and the windows on them, `[x, y, row]`.
function* windowsOf({ x, y, r }, down) {
  for (let v = y + 24, row = 0; v < down - 6; v += 19, row++) {
    const wide = towerAt(r, v - y)
    for (let u = -wide + 6; u < wide - 6; u += 11) yield [x + u, v, row]
  }
}
const towerAt = (r, v) => R(12 + r * 0.1) + R(v * 0.05)

const tooth = (r) => Math.max(3, R(r * 0.09))

/**
 * A range of wheels. `chain` is a list of `[teeth, angle]`: each wheel lies at that angle, in degrees, from the one
 * before and fits into it. `size` is how many pixels of radius there are to a tooth. Towers carry the axles. `worn` is
 * the number of a wheel whose teeth are set in one by one; the layer says with `lost(w, tooth)` which colours one of
 * them has instead, or null for none at all, and with `beat(w)` how far everything has gone.
 */
export function range({
  tones,
  chain,
  start,
  size,
  long = 1280,
  high = 420,
  down = 420,
  lamps = 0.4,
  seed = 0,
  worn = -1,
}) {
  const wheels = []
  let [x, y] = start
  let way = 1
  for (const [n, [teeth, degrees]] of chain.entries()) {
    const r = teeth * size
    let phase = 0
    if (n) {
      const last = wheels[n - 1]
      const angle = (degrees * Math.PI) / 180
      const far = last.r + r + tooth(r) * 0.7
      x += far * Math.cos(angle)
      y += far * S(angle)
      phase = meshed(last, teeth, angle)
    }
    wheels.push({
      x: R(x),
      y: R(y),
      r,
      teeth,
      way,
      phase,
      show: gear({ r, teeth, tones, arms: teeth / 4, bare: n === worn }),
    })
    way = -way
  }
  return {
    period: long,
    seed,
    up: high,
    down,
    over: null,
    under: tones.shade,
    ground: () => 0,
    wheels,
    *paint({ d, disk, rnd }) {
      const beam = (u, v, w) => {
        d(tones.shade, 0, v, long, w)
        d(tones.body, 0, v, long, w - 3)
        d(tones.rim, 0, v, long, 1)
        for (let n = u; n < long; n += 36) d(tones.shade, n, v + 3, 2, w - 5)
      }
      for (const wheel of wheels) {
        // A tower up to the axle, with floors in it, and light on some of them.
        const { x, y, r } = wheel
        for (let v = y; v < down; v++) {
          const wide = towerAt(r, v - y)
          d(tones.shade, x - wide, v, 2 * wide)
          d(tones.body, x - wide, v, R(1.35 * wide))
          d(tones.rim, x - wide, v, 1)
        }
        for (let v = y + 24; v < down - 6; v += 57) {
          const wide = towerAt(r, v - y)
          d(tones.rim, x - wide - 2, v - 5, 2 * wide + 3, 1)
        }
        for (const [u, v] of windowsOf(wheel, down)) {
          const on = speck(u, v, 3 + seed) < lamps * 0.5
          d(on ? tones.lamp : tones.shade, u, v, 4, 7)
          if (on) d('#fff3bb', u, v, 4, 2)
        }
        yield
      }
      beam(9, 0, 13)
      // Roofs stand along the edge of everything.
      for (let u = 0; u < long; u += 16 + rnd() * 60) {
        const [w, h] = [10 + rnd() * 16, 8 + rnd() * 18]
        d(tones.body, u, -h, w, h)
        d(tones.rim, u, -h, w, 1)
        d(tones.shade, u + w * 0.7, -h + 1, w * 0.3, h - 1)
        for (let n = 0; n < w / 2; n++) d(tones.body, u + n, -h - n * 0.7, w - 2 * n, 1)
        if (rnd() < 0.6) d(tones.lamp, u + w * 0.3, -h + 5, 3, 4)
        if (rnd() < 0.4) d(tones.body, u + w * 0.7, -h - 9, 3, 9)
      }
      d(tones.shade, 0, 13, long, down)
      disk(tones.shade, 0, 0, 1)
      yield
    },
    /** All windows of all towers, for whoever wants to light them. */
    windows: () => wheels.flatMap((one) => [...windowsOf(one, down)]),
    live(b, s, layer) {
      const { ctx, d } = b
      const first = Math.floor(s.left / long) * long
      const beat = layer.beat?.(s.w) ?? beaten(s.w, layer.pace ?? 1)
      for (let at = first - long; at < s.right + long; at += long)
        for (const [n, { x, y, r, teeth, way, phase, show }] of wheels.entries()) {
          const [u, v, far] = [at + x, s.foot + y, r + 24]
          if (u + far < s.left || u - far > s.right || v + far < s.top || v - far > s.bottom) continue
          const pose = phase + way * beat
          if (n === worn)
            for (let k = 0; k < teeth; k++) {
              const a = ((k + 0.5 + pose / 4) / teeth) * 2 * Math.PI
              const [p, q] = [u + r * Math.cos(a), v + r * S(a)]
              if (p < s.left - 24 || p > s.right + 24 || q < s.top - 24 || q > s.bottom + 24) continue
              const own = layer.lost ? layer.lost(s.w, k) : tones
              if (own) toothOn(b, { r, teeth }, u, v, k, pose, own)
            }
          show(ctx, u, v, pose)
          // The house on the axle does not turn.
          d(tones.shade, u - 9, v - 11, 18, 20)
          d(tones.body, u - 8, v - 10, 14, 18)
          d(tones.rim, u - 9, v - 11, 18, 1)
          d(tones.lamp, u - 3, v - 5, 5, 7)
          d('#fff3bb', u - 3, v - 5, 5, 2)
        }
    },
  }
}

/** Rods, chains and one governor with two balls, near and nearly black. */
export function rods({ tones, long = 1600, high = 700, down = 500 }) {
  return {
    period: long,
    seed: 5,
    up: high,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint({ d, rnd }) {
      for (const [x, w] of [
        [120, 9],
        [560, 14],
        [1010, 7],
        [1330, 11],
      ]) {
        d(tones.shade, x - w, -high, 2 * w, high + down)
        d(tones.body, x - w, -high, w, high + down)
        d(tones.rim, x - w, -high, 1, high + down)
        for (let y = -high + rnd() * 90; y < down; y += 130) {
          d(tones.shade, x - w - 5, y, 2 * w + 10, 16)
          d(tones.body, x - w - 5, y, w + 8, 14)
          d(tones.rim, x - w - 5, y, 2 * w + 8, 1)
        }
      }
      yield
      for (const x of [260, 300, 820, 1190, 1500])
        for (let y = -high; y < down; y += 9) {
          d(tones.body, x, y, 5, 5)
          d(tones.shade, x + 2, y + 5, 1, 4)
        }
    },
  }
}
