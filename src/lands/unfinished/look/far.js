import { rolling } from '../../kit/behind/marks.js'
import { ink } from '../../../art/brush.js'

// What lies behind the paper: more of it, very large, in the light of one lamp.
const R = Math.round
const S = Math.sin

// How far over the ground of its layer the lamp hangs.
const lampAt = -112

/** Dusk with the shade of a desk lamp in place of a sun. `middle` is how far right of the seam it hangs. */
export function dusk({ tones, period = 1280, high = 420, low = 160 }) {
  const wave = rolling(period, [
    [1, 6],
    [3, 3],
    [7, 2],
  ])
  return {
    period,
    up: high,
    down: low,
    over: tones[0],
    under: tones.at(-1),
    ground: () => 0,
    *paint({ d, disk, line }) {
      d(tones[0], 0, -high, period, high + low)
      const every = (high + low) / tones.length
      for (const [n, tone] of tones.slice(1).entries())
        for (let x = 0; x < period; x += 2) {
          const y = R(-high + (n + 1) * every + wave(x + n * 210))
          d(tone, x, y, 2, low - y)
          for (let j = 0; j < 5; j++)
            if ((x / 2 + j) % (j < 2 ? 2 : 4) === 0) d(tone, x, y - 2 - j * 3, 2, 1)
        }
      yield
      for (const x of [420, 1060]) {
        const y = lampAt
        for (const [r, tone] of [
          [58, tones[3]],
          [46, tones[4]],
          [36, tones[5]],
        ])
          for (let v = -r; v <= r; v++) {
            const half = R(Math.sqrt(r * r - v * v) / 2) * 2
            for (let u = -half; u < half; u += 2)
              if (r < 40 || (u / 2 + v) % 2 === 0) d(tone, x + u, y + v, 2, 1)
          }
        // Its shade and its arm, which comes from somewhere above everything.
        for (let v = -52; v < -6; v++) {
          const half = R((v < -40 ? 9 : 9 + (v + 40) * 0.95) / 2) * 2
          d(ink, x - half, y + v, 2 * half, 1)
          d(tones[6], x - half, y + v, 2, 1)
          d(tones[2], x - half + 4, y + v, R(half / 3) * 2, 1)
        }
        for (const [[a, z], [u, v]] of [
          [
            [0, -50],
            [66, -104],
          ],
          [
            [66, -104],
            [-30, -300],
          ],
        ])
          line(ink, x + a, y + z, x + u, y + v, 5)
        disk(ink, x + 66, y - 104, 7)
        disk('#c9d4dc', x, y, 27)
        disk('#fff3bb', x - 3, y - 3, 21)
      }
    },
  }
}

/** Hills that are only an outline, one behind the other, with a road and houses nobody has filled in. */
export function country({ period = 1920, down = 420, tones }) {
  const [back, front] = [
    rolling(
      period,
      [
        [2, 26],
        [5, 12],
        [9, 4],
      ],
      4,
    ),
    rolling(
      period,
      [
        [3, 18],
        [4, 14],
        [11, 3],
      ],
      9,
    ),
  ]
  const [far, near, thin, line] = tones
  const house = (b, x, y, w) => {
    const h = R(w * 0.8)
    b.d(near, x, y - h, w, h)
    for (const [a, z] of [
      [
        [x, y],
        [x, y - h],
      ],
      [
        [x + w, y],
        [x + w, y - h],
      ],
      [
        [x - 2, y - h],
        [x + w / 2, y - h - w / 2],
      ],
      [
        [x + w / 2, y - h - w / 2],
        [x + w + 2, y - h],
      ],
      [
        [x, y - h],
        [x + w, y - h],
      ],
    ])
      b.line(line, ...a, ...z, 1)
    b.d(thin, x + R(w * 0.3), y - R(h * 0.7), 3, 4)
  }
  return {
    period,
    up: 110,
    down,
    over: null,
    under: near,
    ground: front,
    *paint(b) {
      for (let x = 0; x < period; x++) {
        const y = R(back(x)) - 44
        b.d(far, x, y, 1, down - y)
        b.d(x % 17 < 13 ? thin : far, x, y)
      }
      yield
      for (let x = 0; x < period; x++) {
        const y = R(front(x))
        b.d(near, x, y, 1, down - y)
        b.d(line, x, y)
        if (x % 23 < 14) b.d(thin, x, y + 7 + R(3 * S(x * 0.05)))
      }
      yield
      for (const [x, w] of [
        [210, 17],
        [236, 13],
        [262, 20],
        [840, 14],
        [862, 18],
        [1490, 22],
        [1530, 13],
      ])
        house(b, x, R(front(x)) + 3, w)
      // Trees as a child draws them, and the crooked tower on its hill.
      for (let n = 0; n < 26; n++) {
        const x = (n * 311 + 60) % period
        const y = R(front(x))
        b.line(thin, x, y, x, y - 9, 1)
        for (let i = 0; i < 12; i++)
          b.d(thin, x + R(5 * S(i * 0.52)), y - 13 + R(5 * Math.cos(i * 0.52)))
      }
      const [x, y] = [1180, R(front(1180)) + 2]
      for (const [a, z] of [
        [
          [0, 0],
          [4, -46],
        ],
        [
          [17, 0],
          [16, -46],
        ],
        [
          [1, -46],
          [20, -46],
        ],
        [
          [1, -46],
          [13, -66],
        ],
        [
          [13, -66],
          [20, -46],
        ],
        [
          [2, -24],
          [17, -23],
        ],
      ])
        b.line(line, x + a[0], y + a[1], x + z[0], y + z[1], 1)
      b.d('#ffcc87', x + 8, y - 38, 4, 5)
    },
  }
}

/** Great pages on strings, a little turned, each with something begun on it. */
export function pages({ period = 1600, tones, high = 520 }) {
  const [face, shade, line, rim] = tones
  const all = [
    [120, -250, 150, 96, 0.05],
    [420, -120, 110, 140, -0.04],
    [690, -300, 190, 110, 0.03],
    [1010, -170, 130, 88, -0.06],
    [1290, -260, 120, 150, 0.04],
  ]
  return {
    period,
    up: high,
    down: 40,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      for (const [n, [x, y, w, h, lean]] of all.entries()) {
        for (const u of [w * 0.14, w * 0.86]) {
          b.d(line, x + u, -high, 1, high + y + u * lean + 3)
          b.d(ink, x + u - 2, y + u * lean - 3, 5, 9)
          b.d('#c57351', x + u - 1, y + u * lean - 2, 3, 7)
        }
        for (let u = 0; u < w; u++) {
          const top = R(y + u * lean)
          const curl = u > w - 18 ? R(((u - w + 18) / 18) ** 2 * 9) : 0
          b.d(face, x + u, top, 1, h - curl)
          b.d(rim, x + u, top)
          b.d(shade, x + u, top + h - curl - 3, 1, 3)
        }
        const px = (u, v) => [x + u * w, y + v * h + u * w * lean]
        const stroke = (...points) => {
          for (let i = 1; i < points.length; i++)
            b.line(line, ...px(...points[i - 1]), ...px(...points[i]), 1)
        }
        if (n === 0) stroke([0.1, 0.75], [0.3, 0.4], [0.45, 0.7], [0.62, 0.3], [0.9, 0.78], [0.1, 0.75])
        if (n === 1) stroke([0.3, 0.9], [0.3, 0.35], [0.5, 0.15], [0.7, 0.35], [0.7, 0.9], [0.3, 0.9])
        if (n === 2)
          for (let i = 0; i < 6; i++)
            stroke([0.1, 0.2 + i * 0.11], [0.5 + ((i * 7) % 5) * 0.09, 0.2 + i * 0.11])
        if (n === 3) stroke([0.2, 0.2], [0.8, 0.2], [0.5, 0.8], [0.2, 0.2])
        if (n === 4)
          for (let i = 0; i < 40; i++) {
            const [a, z] = [i / 5, (i + 1) / 5]
            stroke(
              [0.5 + a * 0.045 * S(a), 0.5 + a * 0.04 * Math.cos(a)],
              [0.5 + z * 0.045 * S(z), 0.5 + z * 0.04 * Math.cos(z)],
            )
          }
        yield
      }
    },
  }
}

/** Pencils and pins as tall as pines, stuck in whatever is down there. */
export function pines({ period = 1440, tones, down = 420 }) {
  const [body, light, rim, tip] = tones
  const line = rolling(
    period,
    [
      [2, 14],
      [5, 6],
      [13, 3],
    ],
    2,
  )
  return {
    period,
    up: 260,
    down,
    over: null,
    under: body,
    ground: line,
    *paint(b) {
      for (const [n, [x, tall, lean]] of [
        [70, 170, 0.05],
        [330, 96, -0.1],
        [560, 200, -0.03],
        [820, 120, 0.12],
        [1090, 150, -0.06],
        [1300, 84, 0.08],
      ].entries()) {
        const foot = R(line(x)) + 14
        for (let v = 0; v < tall; v++) {
          const u = x + R(v * lean)
          const y = foot - v
          if (n % 2) {
            b.d(body, u, y, 3, 1)
            b.d(light, u, y)
            continue
          }
          const half = v > tall - 26 ? R(((tall - v) / 26) * 8) + 1 : 9
          const cone = v > tall - 26
          b.d(cone ? (v > tall - 9 ? body : tip) : body, u - half, y, 2 * half, 1)
          b.d(cone ? light : light, u - half + 2, y, Math.max(1, R(half * 0.5)), 1)
          b.d(rim, u - half, y)
        }
        const [u, y] = [x + R(tall * lean), foot - tall]
        if (n % 2) {
          b.disk(body, u + 1, y, 12, 10)
          b.disk(light, u - 1, y - 2, 8, 6)
          b.d(rim, u - 5, y - 6, 6, 1)
        }
        yield
      }
      for (let x = 0; x < period; x++) {
        const y = R(line(x))
        b.d(body, x, y, 1, down - y)
        b.d(rim, x, y)
        if (x % 31 < 20) b.d(light, x, y + 5)
      }
    },
  }
}
