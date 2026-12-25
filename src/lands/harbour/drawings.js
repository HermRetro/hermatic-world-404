import { placed } from '../kit/text/sketch.js'
import { cream, slate } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names.

/** A hand balloon with its string. `y` is the middle of the silk. */
function balloon(pen, x, y, flat = 0) {
  pen.use('#e0823a').disk(x, y, 7 + flat, 8 - flat)
  pen.use('ink').ring(x, y, 7 + flat, 8 - flat)
  pen.fill([x - 1, y + 9 - flat, x + 2, y + 9 - flat, x + 2, y + 11 - flat, x - 1, y + 11 - flat])
}

function puffin(pen, x, y, way = 1) {
  pen
    .use('ink')
    .disk(x, y - 6, 3, 5)
    .disk(x, y - 11, 3)
  pen
    .use(cream)
    .disk(x + way, y - 5, 1, 3)
    .disk(x + way, y - 12, 1, 1)
  pen.use('ink').dot(x + way, y - 12)
  pen.use('#e0823a').fill([x + way * 3, y - 13, x + way * 6, y - 11, x + way * 3, y - 9])
  pen.dot(x - 1, y).dot(x + 2, y)
}

/** Something round and long, such as a finger. */
function limb(pen, tone, x, y, X, Y, r) {
  const steps = Math.max(Math.abs(X - x), Math.abs(Y - y))
  for (const [name, wide] of [
    ['ink', r + 1],
    [tone, r],
  ])
    for (let i = 0; i <= steps; i++)
      pen
        .use(name)
        .disk(x + Math.round(((X - x) * i) / steps), y + Math.round(((Y - y) * i) / steps), wide)
}

export default {
  signals: {
    tall: 52,
    art(pen, width) {
      const step = Math.min(36, Math.floor(width / 4))
      const [wide, high] = [step - 3, 48]
      const left = Math.round((width - 4 * step) / 2) + 1
      const [up, down, crowd, empty] = [0, 1, 2, 3].map((n) => {
        pen.use('ink').box(left + n * step, 1, wide, high)
        return left + n * step + (wide >> 1)
      })
      const y = 48
      balloon(pen, up, 14)
      pen.use('ink').curve([up, 25, up + 2, 31, up, 38])
      // The other one is on its way down.
      pen.use('second').dotted([down, 7, down, 24], 4)
      balloon(pen, down, y - 12, 1)
      pen.use('ink').curve([down, y - 3, down + 3, y - 1, down + 8, y - 2])
      // Everybody but one: kite, ship, kettle, crew.
      pen.use('#4f7f9a').fill([crowd - 5, 3, crowd, 9, crowd - 5, 15, crowd - 10, 9])
      pen.use('ink').fill([crowd - 8, 25, crowd + 10, 25, crowd + 7, 30, crowd - 5, 30])
      pen.line(crowd + 3, 25, crowd + 3, 14).fill([crowd + 5, 15, crowd + 10, 22, crowd + 5, 22])
      const apart = Math.min(11, (wide >> 1) - 4)
      puffin(pen, crowd - apart, y - 1)
      puffin(pen, crowd + apart, y - 1, -1)
      pen
        .use('second')
        .disk(crowd, y - 4, 3, 2)
        .fill([crowd - 2, y - 9, crowd + 3, y - 9, crowd + 3, y - 8, crowd - 2, y - 8])
      pen
        .dot(crowd + 4, y - 5)
        .dot(crowd - 3, y - 7)
        .dot(crowd + 3, y - 7)
      // Nobody. One lamp.
      pen.use('ink').fill([empty + 1, 17, empty + 9, 17, empty + 9, 26, empty + 1, 26])
      pen.use('#f2ae3f').fill([empty + 2, 18, empty + 8, 18, empty + 8, 25, empty + 2, 25])
    },
  },
  // Pressed into what was left of the biscuits.
  catLedge: {
    look: 'torn',
    tall: 60,
    art(pen, width) {
      const x = Math.round(width / 2)
      const pads = [
        [0, 37, 9, 7],
        [-13, 24, 4, 5],
        [-5, 15, 4, 6],
        [6, 15, 4, 6],
        [14, 24, 4, 5],
      ]
      pen.glue(0, 0, (b) => {
        for (let v = -28; v <= 28; v++)
          for (let u = -46; u <= 46; u++) {
            const y = 30 + v
            const far = (u / 46) ** 2 + (v / 28) ** 2
            if ((((u + 50) * 73 + (v + 50) * 151 + u * v * 7) % 17) / 17 > 1.05 - far) continue
            if (pads.some(([a, c, r, h]) => ((u - a) / (r + 1)) ** 2 + ((y - c) / (h + 1)) ** 2 < 1))
              continue
            b.d((u * 5 + v * 3) % 7 ? '#b07a4a' : '#8f5a3c', x + u, y)
          }
      })
      for (const [a, c, r, h] of pads) pen.use('ink').arc(x + a, c, r, 180, 330, h)
    },
  },
  log: {
    look: 'old',
    tall: 74,
    art(pen, width) {
      const x = Math.round(width / 2)
      const quay = 34
      const step = Math.min(27, Math.floor((width - 18) / 5))
      const light = '#cfd9a0'
      pen.use('faint').fill([0, quay, width, quay, width, 74, 0, 74])
      pen.use('ink').fill([0, quay, width, quay, width, quay + 3, 0, quay + 3])
      for (let n = 0; n < 6; n++) {
        const u = x + Math.round((n - 2.5) * step)
        pen.use('ink').fill([u - 1, 15, u + 1, 15, u + 1, quay, u - 1, quay])
        pen.fill([u - 2, 1, u + 2, 1, u + 7, 6, u + 4, 17, u - 4, 17, u - 7, 6])
        pen.use(light).fill([u - 4, 7, u + 4, 7, u + 2, 15, u - 2, 15])
        // The same lamp hangs head down in the sea, and every small wave pushes a slice of it aside.
        const row = (v, half, tone) => {
          const slip = [0, 1][Math.floor((v + 1) / 5) % 2]
          pen.use(tone).dotted([u - half + slip, v, u + half + slip - 1, v], 1)
        }
        for (let v = quay + 4; v < 54; v++) if (v % 3) row(v, 1, 'second')
        for (let v = 0; v < 17; v++) {
          if (v === 4 || v === 9) continue
          const half = v < 11 ? 4 + Math.round(v * 0.27) : 7 - (v - 10)
          row(54 + v, half, 'second')
          if (v > 1 && v < 10) row(54 + v, half > 5 ? 4 : 3, light)
        }
      }
    },
  },
  // From above, as the kite saw it go.
  tail: {
    tall: 74,
    art(pen, width) {
      const x = Math.round(width / 2) - 6
      const skin = '#e9b48b'
      limb(pen, skin, x - 5, 52, x - 7, 72 - 6, 6)
      for (const [u, v, a, c] of [
        [-15, 40, -21, 26],
        [-10, 38, -12, 19],
        [-3, 37, -2, 17],
        [4, 40, 8, 21],
      ])
        limb(pen, skin, x + u, v, x + a, c, 3)
      limb(pen, skin, x + 4, 53, x + 17, 45, 3)
      pen
        .use('ink')
        .disk(x - 5, 48, 13, 11)
        .use(skin)
        .disk(x - 5, 48, 12, 10)
      for (const [u, v] of [
        [-14, 39],
        [-10, 37],
        [-3, 37],
        [4, 40],
        [6, 52],
      ])
        pen.disk(x + u, v, 3)
      pen.use('#4f7f9a').fill([x - 17, 64, x + 5, 64, x + 6, 74, x - 18, 74])
      pen
        .use('ink')
        .line(x - 17, 64, x + 5, 64)
        .line(x - 17, 64, x - 18, 73)
        .line(x + 5, 64, x + 6, 73)
      // Twice round the finger, and away.
      pen.use('#b8323a')
      for (const v of [33, 28]) pen.fill([x + 1, v, x + 12, v - 4, x + 12, v - 2, x + 1, v + 2])
      for (const v of [0, 1])
        pen.curve([
          x + 12,
          24 + v,
          x + 19,
          24 + v,
          x + 24,
          16 + v,
          x + 18,
          10 + v,
          x + 14,
          16 + v,
          x + 25,
          20 + v,
          x + 38,
          12 + v,
          x + 50,
          1 + v,
        ])
    },
  },
  storm: {
    look: 'slate',
    tall: 106,
    art(pen, width) {
      const x = Math.round(width / 2)
      const y = 97
      // A rock for two small feet.
      pen.use('ink').curve([x - 50, 104, x - 32, 99, x - 14, y, x + 14, y, x + 34, 100, x + 50, 104])
      for (const side of [-1, 1]) {
        const foot = x + side * 5
        pen.fill([foot - 1, 86, foot + 2, 86, foot + 2, y, foot - 1, y])
        pen.fill([foot + side, y - 2, foot + side * 5, y - 2, foot + side * 5, y, foot + side, y])
        // The arms go round outside, up to the knobs.
        for (const v of [0, 1, 2]) pen.line(x + side * 5, 66 + v, x + side * 24, 46 + v)
        for (const u of [0, 1, 2]) pen.line(x + side * (22 + u), 47, x + side * (20 + u), 20)
      }
      pen.fill([x - 6, 62, x + 7, 62, x + 13, 88, x - 12, 88])
      // Hair on end, eyes shut, teeth together.
      for (const [u, v] of [
        [-17, 46],
        [-15, 38],
        [-8, 35],
        [8, 35],
        [15, 38],
        [17, 46],
      ])
        pen.fill([x, 44, x + u, v, x + Math.sign(u) * 6, 58])
      pen.disk(x, 51, 12, 12).use(slate).disk(x, 53, 9, 9)
      pen.use('ink')
      for (const side of [-1, 1])
        pen.line(x + side * 7, 49, x + side * 3, 51).line(x + side * 7, 53, x + side * 3, 51)
      pen.fill([x - 4, 56, x + 5, 56, x + 5, 60, x - 4, 60])
      pen.use(slate).dotted([x - 3, 58, x + 4, 58], 1)
      // The lids lean together like cymbals and have not met yet.
      for (const side of [-1, 1]) {
        const lid = (points) =>
          placed(
            points.map((n, i) => (i % 2 ? n : n * side)),
            x + side * 5,
            17,
            side * -8,
          )
        const dome = [2, -13, 7, -11, 11, -5, 11, 5, 7, 11, 2, 13]
        pen
          .use('second')
          .fill(lid([0, -17, 3, -17, 3, 17, 0, 17]))
          .fill(lid(dome))
        pen.fill(lid([10, -2, 15, -2, 15, 2, 10, 2]))
        pen
          .use(slate)
          .ruler()
          .path(lid([3, -14, 3, 14]))
          .ruler(false)
        pen.use('ink').disk(...lid([17, 0]), 3, 4)
      }
    },
  },
}
