import { drift, speck } from '../../kit/paint/raster.js'
import { at, wide } from './size.js'

// Every piece has kept the evening it was cut out of. None of them knows of the others, so the light, and
// whatever stood in the sky, ends at the seam.

/** Paints with less than full strength. */
function faint({ ctx }, power, paint) {
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * power
  paint()
  ctx.globalAlpha = before
}

// A flat cloud: puffs above, nearly straight below and in rags at both ends, lit from under its belly.
function cloud(b, x, y, long, high, [dark, light], seed) {
  for (let u = 0; u < long; u += 2) {
    const n = u / long
    const swell = Math.sin(Math.PI * n) ** 0.5
    const top = Math.round(high * swell * (0.45 + 0.55 * drift(u * 0.045, seed, 31)))
    const under = Math.round(5 * drift(u * 0.028, seed + 4, 31) * swell) - 2
    b.d(dark, x + u, y - top, 2, top + 2 + under)
    if (top < 6) continue
    const deep = Math.round(4 * drift(u * 0.07, seed + 9, 31) - 0.6)
    if (deep > 0) b.d(light, x + u, y + 2 + under - deep, 2, deep)
  }
}

const skies = {
  // The sun has been going down behind Little Wanting for as long as anybody can remember.
  h(b, c) {
    const [x, y, r] = [322, at(19.4), 84]
    faint(b, 0.16, () => {
      for (const more of [54, 30, 12]) b.disk(c.glow, x, y, r + more)
    })
    for (let v = -r; v <= r; v++) {
      // The lower it is, the wider the bars of haze before it.
      const n = (v + r) / (2 * r)
      if (n > 0.42 && (v + r) % 15 < 1 + 9 * (n - 0.42)) continue
      const half = Math.round(Math.sqrt(r * r - v * v))
      b.d(n < 0.3 ? '#ffd79a' : n < 0.55 ? '#ffb878' : '#ee8a5c', x - half, y + v, 2 * half, 1)
    }
    for (const [u, row, long, high] of [
      [20, 8.4, 190, 13],
      [420, 6.6, 170, 16],
      [470, 13, 130, 9],
    ])
      cloud(b, u, at(row), long, high, [c.dusk, '#ee8a5c'], u)
  },
  // Whoever counts here has something to count above as well.
  s(b, c) {
    faint(b, 0.62, () => {
      for (let n = 0; n < 9; n++) {
        const x = 26 + n * 70
        const y = at(6.4) + Math.round(38 * Math.sin(n * 0.8 + 0.6))
        for (const [u, v, r] of [
          [0, 0, 9],
          [11, -3, 11],
          [24, -1, 10],
          [34, 1, 7],
        ]) {
          b.disk(c.slope, x + u, y + v + 1, r)
          b.disk(c.fleece, x + u - 1, y + v - 2, r - 3)
        }
        b.disk(c.fleece, x - 10, y - 2, 5, 4)
        for (const u of [2, 9, 23, 30]) b.d(c.slope, x + u, y + 9, 3, 7)
      }
    })
  },
  // Curtains of green light, as they hang where it is very cold.
  w(b, c) {
    for (const [n, [row, long, seed]] of [
      [3.2, 120, 1],
      [5.4, 150, 2],
      [9.4, 110, 3],
    ].entries())
      for (let x = 0; x < wide; x += 3) {
        const y =
          at(row) + Math.round(26 * Math.sin(x * 0.013 + n * 2) + 10 * Math.sin(x * 0.041 + seed))
        const ray = drift(x * 0.09, seed, 32)
        const deep = Math.round(long * (0.35 + 0.65 * ray))
        for (let k = 0; k < 5; k++)
          faint(b, (0.34 - k * 0.062) * (0.4 + 0.8 * ray), () =>
            b.d(k < 2 ? '#a8e0a8' : c.glow, x, y + Math.round((deep * k) / 5), 3, Math.ceil(deep / 5)),
          )
      }
  },
  // Long bars of cloud, all drawn with the same ruler as the wires.
  p(b, c) {
    for (let n = 0; n < 11; n++) {
      const y = at(4.6) + n * 21 + Math.round(6 * drift(n * 2.7, 1, 33))
      const [x, long] = [
        Math.round(-60 + 380 * speck(n, 2, 33)),
        Math.round(210 + 260 * speck(n, 3, 33)),
      ]
      cloud(b, x, y, long, 5 + n * 0.5, [c.dusk, n > 5 ? '#f0a068' : c.glow], n + 40)
    }
  },
  // It rains into the tank, and nowhere else.
  a(b, c) {
    faint(b, 0.5, () => {
      for (let x = 60; x < 560; x += 4) {
        const long = 190 + Math.round(120 * drift(x * 0.05, 4, 34))
        for (let v = Math.round(40 * speck(x, 1, 34)); v < long; v += 26)
          b.d(c.edge, x + 60 - Math.round(v * 0.34), at(5.6) + v, 1, 13)
      }
    })
    cloud(b, 40, at(5.8), 540, 48, ['#1b2348', c.slope], 7)
    cloud(b, 100, at(6.6), 380, 40, ['#232c56', c.edge], 8)
  },
  t() {},
  // Over the pond there is a second one. A boat lies on it, keel up from here.
  o(b, c) {
    const [x, y] = [222, at(8.4)]
    faint(b, 0.55, () => {
      for (const [n, r] of [40, 66, 100, 142, 192, 250, 316].entries())
        for (let a = 0; a < 6.283; a += 1.2 / r)
          if (drift(a * 9, n, 35) > 0.2 + n * 0.035)
            b.d(n % 2 ? c.edge : '#a9d8c0', x + Math.cos(a) * r, y + Math.sin(a) * r * 0.27, 3, 1)
    })
    b.d('#11172f', x - 34, y - 3, 68, 9)
    b.d('#a85c50', x - 32, y + 2, 64, 3)
    b.d('#5c344a', x - 28, y - 2, 56, 4)
    b.line('#d4825f', x - 10, y + 8, x + 22, y - 6, 2)
  },
  m(b, c) {
    for (const [x, row, long, high] of [
      [10, 13.5, 150, 10],
      [470, 8, 160, 12],
      [250, 17.5, 260, 9],
    ])
      cloud(b, x, at(row), long, high, [c.slope, c.edge], x)
  },
  // The stars have been going round the stones for so long that they have left tracks.
  r(b, c) {
    const [x, y] = [318, at(13)]
    for (let n = 0; n < 46; n++) {
      const r = 26 + n * 8
      let a = 6.283 * speck(n, 1, 36)
      const long = 0.5 + 1.5 * speck(n, 2, 36)
      const tone = ['#e8dcf0', c.glow, '#8fa0d0', c.edge][n % 4]
      for (let s = 0; s < 3; s++) {
        faint(b, 0.3 + 0.5 * speck(n, s + 3, 36), () => {
          for (let u = 0; u < long; u += 1 / r)
            b.d(tone, x + Math.cos(a + u) * r, y + Math.sin(a + u) * r)
        })
        a += 2.09
      }
    }
  },
  // Red towers, lit from below by lamps that are always on.
  c(b, c) {
    for (const [x, row, long, high, dark] of [
      [330, 13.5, 270, 150, c.slope],
      [-20, 15, 250, 120, c.dusk],
      [420, 16.5, 200, 96, c.dusk],
      [130, 17.5, 260, 60, c.slope],
    ])
      cloud(b, x, at(row), long, high, [dark, '#ff9a6c'], x + 90)
  },
  // The last light comes in rays from behind the hill, as on a very cheap postcard.
  g(b, c) {
    const [x, y] = [452, at(24)]
    for (let n = 0; n < 15; n++) {
      const a = Math.PI + 0.1 + n * 0.21
      faint(b, 0.13 + 0.05 * (n % 3), () => {
        for (let r = 40; r < 560; r += 3)
          b.d(
            c.glow,
            x + Math.cos(a) * r - r * 0.05,
            y + Math.sin(a) * r,
            Math.ceil(r * 0.1 * Math.max(0.35, Math.abs(Math.sin(a)))),
            3,
          )
      })
    }
    faint(b, 0.9, () => b.disk('#ffe0a0', x, y - 34, 46))
  },
  // Somebody has ploughed it.
  f(b, c) {
    for (let row = 0; row < 11; row++) {
      const y = at(3.2) + Math.round(168 * (1 - (1 - row / 11) ** 1.7))
      const size = 25 - row * 2
      faint(b, 0.62 - row * 0.025, () => {
        for (let x = -30 + (row % 2) * size; x < wide; x += size * 1.9) {
          if (drift(x * 0.013, row * 0.4, 37) < 0.3) continue
          b.disk(c.dusk, x, y, size * 0.8, size * 0.28)
          b.d(c.edge, x - size * 0.6, y + size * 0.2, size * 1.2, 2)
        }
      })
    }
  },
}

/** Paints the sky of a piece. Towards its upper edge everything gets thinner, so that no line is cut off there. */
export function evening(b, letter, c) {
  const { ctx } = b
  const d = (tone, x, y, w, h) => {
    const before = ctx.globalAlpha
    if (y < 100) ctx.globalAlpha = before * Math.max(0, y / 100)
    b.d(tone, x, y, w, h)
    ctx.globalAlpha = before
  }
  skies[letter]({ ...b, d }, c)
}
