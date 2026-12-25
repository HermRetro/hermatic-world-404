import { airs } from '../tones.js'
import { poses, rolling } from '../marks.js'

// What people and machines have left standing in the dark.
const R = Math.round
const S = Math.sin
const C = Math.cos
const period = 1280

/**
 * Great pipes, tanks and valves of a waterworks nobody runs any more. `tanks` and `pipes` say how many.
 * A few gauges are still lit.
 */
export function works({
  air = airs.ember.mid,
  tanks = 5,
  pipes = 7,
  up = 330,
  down = 170,
  seed = 0,
} = {}) {
  function pipe({ d, rnd }, x, r, from, to) {
    for (let u = -r; u < r; u++) {
      const c = u < -r * 0.55 ? air.rim : u < r * 0.3 ? air.body : air.shade
      d(u === -r ? air.shade : c, x + u, from, 1, to - from)
    }
    for (let y = from + 20 + rnd() * 30; y < to; y += 46 + rnd() * 50) {
      d(air.shade, x - r - 3, y, 2 * r + 6, 9)
      d(air.body, x - r - 3, y, 2 * r + 5, 6)
      d(air.rim, x - r - 3, y, 2 * r + 2)
      for (let u = -r; u < r; u += 5) d(air.shade, x + u, y + 3, 2, 2)
    }
  }
  function level({ d, rnd }, y, r, from, to) {
    for (let v = -r; v < r; v++)
      d(v < -r * 0.4 ? air.rim : v < r * 0.35 ? air.body : air.shade, from, y + v, to - from)
    d(air.shade, from, y - r - 1, to - from)
    for (let x = from + 12 + rnd() * 20; x < to - 8; x += 50 + rnd() * 40) {
      d(air.shade, x, y - r - 3, 8, 2 * r + 6)
      d(air.body, x, y - r - 3, 6, 2 * r + 5)
      d(air.rim, x, y - r - 3, 6)
      // Hangers hold it to whatever is above.
      if (rnd() < 0.6) {
        d(air.shade, x + 2, -up, 2, y - r + up)
        d(air.rim, x + 2, -up, 1, y - r + up)
      }
    }
  }
  function tank({ d, disk, rnd }, x, r, tall) {
    const top = -tall
    const legs = 26
    for (const u of [-0.75, 0, 0.7]) {
      d(air.shade, x + u * r - 3, -legs - 4, 7, legs + 12)
      d(air.rim, x + u * r - 3, -legs, 1, legs)
    }
    disk(air.shade, x, top, r, r * 0.42)
    disk(air.body, x - 2, top + 1, r * 0.94, r * 0.38)
    disk(air.shade, x, -legs, r, r * 0.22)
    for (let y = top; y < -legs; y++) {
      d(air.shade, x - r, y, 2 * r)
      d(air.body, x - r, y, 1.35 * r)
      d(air.rim, x - r + 3, y, 2)
      if ((y - top) % 34 < 5) {
        d((y - top) % 34 ? air.shade : air.rim, x - r - 1, y, 2 * r + 2)
        if ((y - top) % 34 === 2) for (let u = -r + 3; u < r; u += 7) d(air.rim, x + u, y, 2)
      }
    }
    // A gauge, and what ran down below it.
    const gy = top + 44
    disk(air.shade, x - 3, gy, 11)
    disk(air.rim, x - 3, gy, 9)
    disk(rnd() < 0.55 ? air.lamp : air.shade, x - 3, gy, 7)
    d(air.shade, x - 3, gy - 5, 1, 6)
    d(air.shade, x - 3, gy, 4)
    for (let n = 0; n < 5; n++)
      d(air.shade, x - r * 0.7 + rnd() * r, top + 40 + rnd() * 30, 1, 14 + rnd() * 30)
    d(air.body, x - 5, top - r * 0.42 - 13, 10, 15)
    d(air.rim, x - 8, top - r * 0.42 - 14, 16, 2)
  }
  return {
    period,
    seed,
    up,
    down,
    over: null,
    under: air.shade,
    ground: () => 0,
    *paint(b) {
      const { d, disk, rnd } = b
      for (let n = 0; n < pipes; n++) pipe(b, ((n + rnd()) * period) / pipes, 5 + rnd() * 8, -up, 4)
      yield
      for (const y of [-232, -178]) level(b, y + rnd() * 20, 7 + rnd() * 5, 0, period)
      yield
      for (let n = 0; n < tanks; n++) {
        const x = ((n + 0.25 + rnd() * 0.5) * period) / tanks
        const r = 32 + rnd() * 24
        const tall = 104 + rnd() * 66
        tank(b, x, r, tall)
        // Its outlet goes to the next one along the floor, past a wheel.
        level(b, -14, 6, x + r - 3, x + r + 70)
        disk(air.shade, x + r + 34, -32, 11)
        disk(air.rim, x + r + 34, -32, 9)
        disk(air.shade, x + r + 34, -32, 7)
        d(air.rim, x + r + 26, -32, 17)
        d(air.rim, x + r + 34, -40, 1, 24)
      }
      d(air.shade, 0, 0, period, down)
      d(air.body, 0, 0, period, 9)
      d(air.rim, 0, 0, period, 1)
      yield
      for (let x = 0; x < period; x += 16) d(air.shade, x, 2, 1, 7)
    },
  }
}

/**
 * A city below the ground: towers that stand on the floor and others that hang from the roof, with
 * windows. `lit` is how many of them have somebody in. `blackout` can put them out one by one.
 */
export function city({
  air = airs.deep.mid,
  towers = 19,
  lit = 0.2,
  hanging = 6,
  up = 330,
  down = 220,
  seed = 0,
} = {}) {
  const panes = []
  function windows({ d, rnd }, x, y0, y1, w) {
    const kind = Math.floor(rnd() * 3)
    const [pw, ph, gx, gy] = [
      [3, 5, 8, 12],
      [4, 4, 9, 11],
      [2, 6, 6, 13],
    ][kind]
    for (let y = y0; y < y1 - ph; y += gy) {
      // Whole floors stand empty.
      const floor = rnd() < 0.3 ? 0.1 : 1.35
      for (let u = x - w + 5; u < x + w - pw - 2; u += gx) {
        const on = rnd() < lit * floor
        d(on ? air.lamp : air.shade, u, y, pw, ph)
        if (on) {
          d('#fff3bb', u, y, pw, 1)
          panes.push({ u: ((u % period) + period) % period, v: y, w: pw, h: ph })
        }
      }
    }
  }
  // Nobody sees a light that has another house before it.
  function cover(x, r, top) {
    for (let n = panes.length - 1; n >= 0; n--) {
      const away = (((panes[n].u - x + r) % period) + period) % period
      if (away < 2 * r && panes[n].v > top - 6) panes.splice(n, 1)
    }
  }
  function tower(b, x, w, tall) {
    const { d, rnd } = b
    const steps = 1 + Math.floor(rnd() * 3)
    let top = -tall
    let r = w * 0.55
    for (let n = 0; n < steps + 1; n++) {
      const end = n === steps ? down : top + 14 + rnd() * tall * 0.24
      cover(x, r, top)
      d(air.body, x - r, top, 2 * r, end - top)
      d(air.shade, x + r * 0.45, top, r * 0.55, end - top)
      d(air.rim, x - r, top, 1, Math.min(end, 0) - top)
      d(air.rim, x - r, top, 2 * r * 0.9)
      windows(b, x, top + 8, Math.min(end, 60), r)
      if (n === steps) break
      top = end
      r = Math.min(w, r * (1.2 + rnd() * 0.3))
    }
    const roof = rnd()
    if (roof < 0.35) {
      for (let n = 0; n < 15; n++) d(air.body, x - n * 0.62, -tall - 15 + n, 1.24 * n + 1)
      d(air.rim, x, -tall - 24, 1, 10)
    } else if (roof < 0.7) {
      // A tank on legs, like on every old roof.
      d(air.body, x - 7, -tall - 15, 13, 10)
      d(air.rim, x - 7, -tall - 15, 11)
      for (const u of [-6, 4]) d(air.body, x + u, -tall - 5, 2, 6)
    } else d(air.body, x + 3, -tall - 18, 2, 18)
  }
  return {
    period,
    seed,
    up,
    down,
    over: null,
    under: air.body,
    ground: () => 60,
    panes,
    *paint(b) {
      const { d, rnd } = b
      panes.length = 0
      for (let n = 0; n < hanging; n++) {
        const x = ((n + rnd() * 0.8) * period) / hanging
        const w = 15 + rnd() * 17
        const tall = 40 + rnd() * 90
        d(air.body, x - w, -up, 2 * w, tall)
        d(air.shade, x + w * 0.4, -up, w * 0.6, tall)
        d(air.rim, x - w, -up, 1, tall)
        for (let j = 0; j < 12; j++)
          d(air.body, x - w * 0.6 * (1 - j / 12), -up + tall + j, w * 1.2 * (1 - j / 12) + 1)
        windows(b, x, -up + 8, -up + tall - 2, w)
      }
      // Low roofs crowd together at the feet of the towers.
      yield
      for (let x = 0; x < period;) {
        const w = 14 + rnd() * 30
        const y = 6 + rnd() * 40
        d(air.shade, x, y, w, down - y)
        d(air.rim, x, y, w - 2)
        if (rnd() < 0.4) d(air.shade, x + w * 0.6, y - 9, 4, 10)
        x += w
      }
      const order = Array.from({ length: towers }, (_, n) => (n * 7) % towers)
      yield
      for (const n of order) {
        tower(b, ((n + rnd() * 0.7) * period) / towers, 17 + rnd() * 21, 26 + rnd() ** 1.5 * 170)
        yield
      }
      // Lines of washing and wire between the roofs.
      yield
      for (let n = 0; n < 9; n++) {
        const x = rnd() * period
        const y = -20 - rnd() * 70
        const long = 40 + rnd() * 40
        for (let u = 0; u < long; u++)
          d(air.shade, x + u, y + ((12 * u * (long - u)) / (long * long)) * 2)
      }
    },
  }
}

const teeth = 16
/** A gear in the poses of one tooth; after that it looks the same again. */
export function cog(r, air, turns = 8) {
  const size = 2 * r + 14
  return poses(
    size,
    size,
    ({ d, disk, line }, n) => {
      const a = ((n / turns) * 2 * Math.PI) / teeth
      for (let i = 0; i < teeth; i++) {
        const b = a + (i * 2 * Math.PI) / teeth
        const t = Math.max(2, r * 0.11)
        for (let k = -1; k <= 4; k += 1.5)
          d(air.body, (r + k) * C(b) - t, (r + k) * S(b) - t, 2 * t, 2 * t)
        d(air.rim, (r + 4) * C(b) - t, (r + 4) * S(b) - t, S(b) < 0.2 ? t * 1.4 : 0, 1)
      }
      disk(air.body, 0, 0, r)
      disk(air.shade, 1, 1, r * 0.76)
      disk(air.body, 0, 0, r * 0.68)
      const hole = r * 0.62
      disk(air.shade, 0, 0, hole)
      disk('#0f122966', 0, 0, hole)
      const spokes = 8
      for (let i = 0; i < spokes; i++) {
        const b = a + (i * 2 * Math.PI) / spokes
        const w = Math.max(2, r * 0.1)
        line(air.shade, 0, 0, hole * C(b) + 1, hole * S(b) + 1, w)
        line(air.body, 0, 0, hole * C(b), hole * S(b), w)
      }
      disk(air.shade, 0, 0, r * 0.24)
      disk(air.body, 0, -1, r * 0.2)
      disk(air.rim, -1, -1, r * 0.08)
      for (let v = -r * 0.99; v < r * 0.2; v++) {
        const w = Math.sqrt(r * r - v * v)
        if (S(v * 0.9) > -0.6) d(air.rim, -w, v, 1)
      }
    },
    size >> 1,
  )
}

/**
 * The inside of a clock as large as a hill: gears between beams. `turn` is how many teeth go by in a
 * second; 0 keeps it still.
 */
export function clockwork({
  air = airs.ember.mid,
  many = 8,
  turn = 0.6,
  up = 330,
  down = 170,
  seed = 0,
} = {}) {
  const radii = [26, 40, 58]
  const show = radii.map((r) => cog(r, air))
  const floor = rolling(period, [[2, 0]])
  const wheels = Array.from({ length: many }, (_, n) => {
    const r = [2, 0, 1, 2, 1, 0][(n + seed) % 6]
    const x = R(((n + 0.5) * period) / many)
    return { x, y: -60 - ((n * 83) % 170), r, way: n % 2 ? -1 : 1 }
  })
  return {
    period,
    seed,
    up,
    down,
    over: null,
    under: air.shade,
    ground: floor,
    *paint(b) {
      const { d, line, rnd } = b
      const beam = (x, w) => {
        d(air.shade, x - w, -up, 2 * w, up + 4)
        d(air.body, x - w, -up, w * 1.4, up + 4)
        d(air.rim, x - w, -up, 1, up)
        for (let y = -up + 10; y < 0; y += 34) {
          d(air.shade, x - w - 2, y, 2 * w + 4, 5)
          d(air.rim, x - w - 2, y, 2 * w)
        }
      }
      for (let y = -250; y < -20; y += 94) {
        d(air.shade, 0, y, period, 12)
        d(air.body, 0, y, period, 8)
        d(air.rim, 0, y, period)
        for (let x = 0; x < period; x += 40) {
          line(air.shade, x, y + 10, x + 20, y + 32, 3)
          line(air.shade, x + 40, y + 10, x + 20, y + 32, 3)
        }
        d(air.shade, 0, y + 31, period, 5)
        d(air.body, 0, y + 31, period, 3)
      }
      yield
      for (const { x, y, r } of wheels) {
        // Each axle rests in a beam of its own.
        beam(x, 6)
        d(air.shade, x - 13, y - 13, 26, 26)
        d(air.body, x - 13, y - 13, 24, 24)
        d(air.rim, x - 13, y - 13, 24)
        if (r === 2) beam(x + 84, 4 + rnd() * 3)
      }
      d(air.shade, 0, 0, period, down)
      d(air.body, 0, 0, period, 8)
      d(air.rim, 0, 0, period)
    },
    live({ ctx }, s) {
      const first = Math.floor((s.left - 80) / period) * period
      for (let at = first; at < s.right + 80; at += period)
        for (const { x, y, r, way } of wheels) {
          const u = at + x
          if (
            u < s.left - 80 ||
            u > s.right + 80 ||
            s.foot + y < s.top - 80 ||
            s.foot + y > s.bottom + 80
          )
            continue
          const n = Math.floor(((s.t * turn * 24) / radii[r]) * 8) % 8
          show[r](ctx, u, s.foot + y, way > 0 ? n : (8 - n) % 8)
        }
    },
  }
}

/**
 * Shelves without beginning or end, in every direction. Mostly books; here and there a jar, a lamp, a
 * gap, a ladder. Nothing stands in front of them, so put a floor of your own before them.
 */
export function shelves({ air = airs.ember.mid, row = 40, lamps = 5, seed = 0 } = {}) {
  const high = row * 12
  const bay = 160
  const spines = ['#6a4150', '#58405e', '#3f4a68', '#75504f', '#4a3657', '#35506a']
  return {
    period,
    seed,
    endless: true,
    up: high,
    down: 0,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      const { d, disk, rnd } = b
      d(air.shade, 0, -high, period, high)
      for (let y = -high; y < 0; y += row) {
        for (let x = 0; x < period;) {
          const what = rnd()
          const w = what < 0.08 ? 10 + rnd() * 14 : 3 + R(rnd() * 5)
          const foot = y + row - 5
          if (what > 0.16) {
            const tall = 15 + rnd() * 14
            const color = spines[Math.floor(rnd() * spines.length)]
            d('#0f1229', x, foot - tall - 1, w + 1, tall + 1)
            d(color, x, foot - tall, w, tall)
            d(air.rim, x, foot - tall, 1, tall)
            if (w > 5) d(air.shade, x + 1, foot - tall + 4, w - 2, 1)
            if (w > 5) d(air.lamp + '88', x + 2, foot - tall * 0.5, w - 4, 2)
          } else if (what > 0.12) {
            // One that leans, and what it leans on.
            for (let v = 0; v < 22; v++) d(spines[1], x + v * 0.3, foot - 22 + v, 5)
            x += 8
          } else if (what > 0.08) {
            disk('#33566a', x + 6, foot - 7, 6, 7)
            d(air.rim, x + 2, foot - 11, 2, 5)
            d(air.body, x + 3, foot - 16, 7, 3)
            x += 9
          }
          x += w + 1
        }
        d('#0f1229', 0, y + row - 5, period, 5)
        d(air.body, 0, y + row - 5, period, 4)
        d(air.rim, 0, y + row - 5, period)
      }
      yield
      for (let x = 0; x < period; x += bay) {
        d('#0f1229', x - 6, -high, 13, high)
        d(air.body, x - 5, -high, 10, high)
        d(air.rim, x - 5, -high, 1, high)
        d(air.shade, x + 2, -high, 3, high)
      }
      yield
      for (let n = 0; n < 2; n++) {
        const x = 80 + n * 640 + rnd() * 300
        for (let y = -high; y < 0; y += 8) d(air.lamp + '99', x, y, 17, 2)
        for (const u of [0, 15]) {
          d('#0f1229', x + u - 1, -high, 4, high)
          d(air.rim, x + u, -high, 2, high)
        }
      }
      yield
      for (let n = 0; n < lamps; n++) {
        const x = (n * 3 * bay + bay * (n % 2 ? 2 : 1)) % period
        const y = -high + row * (1 + ((n * 5) % 11)) + 8
        for (const [r, a] of [
          [34, '12'],
          [22, '1c'],
          [12, '30'],
        ])
          disk(air.lamp + a, x, y + 6, r)
        d('#0f1229', x - 4, y, 9, 13)
        d(air.lamp, x - 2, y + 3, 5, 7)
        d('#fff3bb', x - 1, y + 4, 3, 4)
      }
    },
  }
}
