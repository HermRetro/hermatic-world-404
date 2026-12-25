import { cream } from '../kit/text/tints.js'

// Drafts by a hand that gave up on most of them. What was thrown away is pencil on cream paper, what was
// kept lies on the desk in white on blue. Guide lines run on past the thing, dotted.
import portrait from '../../character/portrait.json' with { type: 'json' }

const guide = '#7fb0de'
const crease = '#d3b287'
const night = '#1b3263'
const white = '#f4f1e6'

/** The folds of a sheet that has been a ball. */
const crumpled = (pen, width, tall, ...folds) => {
  pen.use(crease)
  for (const [x, y, X, Y] of folds)
    pen.line(
      Math.round(x * (width - 1)),
      Math.round(y * (tall - 1)),
      Math.round(X * (width - 1)),
      Math.round(Y * (tall - 1)),
    )
  return pen.use()
}

/** Small dotted arcs with a clear end: how far a thing swings. */
const swing = (pen, x, y, r, reach) => {
  const points = []
  for (let a = 90 - reach; a <= 90 + reach; a += 4) {
    const t = (a / 180) * Math.PI
    points.push(x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r))
  }
  return pen.dotted(points, 3)
}

/** Drawn in one line that never closes: the belly is open. `x` is behind, `belly` how high it stands. */
const dog = (pen, x, floor, belly) => {
  const y = floor - belly
  pen.path([x + 3, y, x, y - 3, x, y - 11, x - 5, y - 17])
  pen.path([x, y - 11, x + 24, y - 11, x + 26, y - 20, x + 29, y - 24, x + 31, y - 20])
  pen.path([x + 31, y - 20, x + 39, y - 17, x + 39, y - 13, x + 31, y - 12, x + 28, y, x + 25, y])
  pen.dot(x + 32, y - 17, 1)
  if (belly > 3) for (const u of [3, 8, 21, 26]) pen.line(x + u, y, x + u, floor)
  return pen
}

/** White paper, held by one pin, with a corner that has been turned over often. */
const whitePaper = (pen, width, tall) => {
  const [right, foot] = [width - 7, tall - 3]
  pen.use(night).fill([8, 7, right + 2, 7, right + 2, foot + 2, 8, foot + 2])
  pen.use(white).fill([6, 5, right, 5, right, foot - 9, right - 9, foot, 6, foot])
  pen.use('#cfd3cd').fill([right - 9, foot - 9, right, foot - 9, right - 9, foot])
  pen.use('#a85c50').disk(width >> 1, 7, 3)
  pen.use('second').disk(width >> 1, 6, 2)
  return pen.use(night)
}

const lines = (rows) => rows.trim().split('\n')
const zero = lines(`
.##.##.
#######
##...##
##...##
##...##
##...##
##...##
#######
.#####.`)

export default {
  // Two thirds of one thing, drawn apart.
  folded: {
    tall: 62,
    look: 'blue',
    art(pen, width, tall) {
      const [left, right] = [Math.round(width / 3), Math.round((width * 2) / 3)]
      pen.use('#5a86b8')
      for (const x of [left, right]) pen.line(x, 0, x, tall - 1)
      const x = (left >> 1) - 1
      // A door in a frame. It opens on nothing.
      pen.use(night).fill([x - 8, 15, x + 9, 15, x + 9, 49, x - 8, 49])
      pen
        .use()
        .ruler()
        .box(x - 9, 14, 18, 35)
      pen.path([x + 9, 14, x - 1, 18, x - 1, 54, x + 9, 49]).ruler(false)
      pen.dot(x + 1, 37, 1).line(x - 13, 49, x - 9, 49)
      pen.use(guide).dotted([x + 12, 49, x + 12, 58], 3)
      // A small room with a light, and no way in.
      const u = (right + width) >> 1
      pen.use(night).fill([u - 14, 15, u + 14, 15, u + 14, 49, u - 14, 49])
      pen
        .use()
        .ruler()
        .box(u - 14, 14, 28, 35)
        .ruler(false)
      pen.line(u, 15, u, 21).path([u - 5, 26, u - 2, 21, u + 2, 21, u + 5, 26])
      pen.use('second').fill([u - 3, 27, u + 4, 27, u + 7, 34, u - 6, 34])
      pen
        .use()
        .line(u - 8, 40, u + 8, 40)
        .line(u - 6, 40, u - 6, 48)
        .line(u + 6, 40, u + 6, 48)
      // Between them only this.
      const m = width >> 1
      pen.curve([m - 7, 24, m - 5, 17, m + 1, 15, m + 7, 19, m + 6, 26, m, 31, m, 38])
      pen.fill([m - 1, 43, m + 2, 43, m + 2, 46, m - 1, 46])
    },
  },
  jugs: {
    tall: 72,
    look: 'letter',
    art(pen, width) {
      const m = width >> 1
      const foot = 64
      for (const way of [-1, 1]) {
        const at = (points) => points.map((n, i) => (i % 2 ? n : m + way * n))
        const neck = [0, 34, 5, 28, 9, 22, 9, 10]
        const body = [...neck, 25, 10, 25, 22, 34, 34, 37, 46, 33, 57, 26, foot, 0, foot]
        pen.use('#6d9fd0').fill(at(body))
        pen.use('#a9cdf0').fill(at([9, 11, 9, 14, 25, 14, 25, 11]))
        // Each has its own neck, lip and handle.
        pen
          .use()
          .path(at(body))
          .path(at([9, 10, 5, 6, 12, 9]))
        pen.curve(at([25, 14, 37, 12, 45, 21, 45, 32, 37, 40]))
      }
      // But they have only one side between them, and one ring.
      pen.line(m, 34, m, foot)
      const x = m - 18
      pen.use('#fffdf2').disk(x, 44, 6)
      pen
        .use()
        .ring(x, 44, 5)
        .line(x - 3, 44, x + 3, 44)
        .line(x, 41, x, 47)
      pen.line(m - 50, foot + 1, m + 50, foot + 1)
    },
  },
  firstSheet: {
    tall: 40,
    look: 'old',
    art(pen, width) {
      const m = width >> 1
      const y = 28
      pen.use('second')
      for (let u = m % 4; u < width; u += 4) pen.line(u, y + 3, u, y + ((u - m) % 40 ? 4 : 7))
      pen.use().line(0, y, width - 1, y)
      for (let u = m - 80; u < width; u += 40) {
        if (u < 6 || u > width - 7) continue
        pen
          .line(u - 2, y - 1, u - 4, y - 4)
          .line(u, y - 1, u, y - 6)
          .line(u + 2, y - 1, u + 4, y - 5)
      }
    },
  },

  // Out of the Curl. Each of them has been a ball.
  shop: {
    tall: 60,
    art(pen, width, tall) {
      const m = width >> 1
      crumpled(pen, width, tall, [1, 0.1, 0.94, 0.4], [0.94, 0.4, 0.7, 0.3], [0.94, 0.4, 1, 0.8])
      const foot = 56
      pen
        .path([m - 44, foot, m - 44, 24])
        .path([m - 4, foot, m - 4, 24])
        .box(m - 47, 21, 46, 3)
      pen.box(m - 4, 40, 50, 3).line(m + 43, 43, m + 43, foot)
      pen.use('second')
      for (let u = m - 36; u < m - 5; u += 8) pen.line(u, 26, u, foot - 2)
      for (let u = m + 4; u < m + 42; u += 8) pen.line(u, 45, u, foot - 2)
      pen.use()
      // A bell for the tall ones, and a jar of something for the short.
      pen
        .arc(m - 26, 19, 5, 180, 360)
        .line(m - 32, 19, m - 20, 19)
        .dot(m - 26, 13, 1)
      pen.box(m + 16, 31, 9, 8).line(m + 15, 30, m + 26, 30)
      for (const [u, v] of [
        [19, 37],
        [22, 36],
        [20, 34],
      ])
        pen.dot(m + u, v, 1)
      pen.line(m - 51, foot + 1, m + 51, foot + 1)
      pen.dotted([m - 47, 18, m - 47, 3, m + 46, 3, m + 46, 38], 4)
    },
  },
  water: {
    tall: 66,
    art(pen, width, tall) {
      const m = width >> 1
      crumpled(
        pen,
        width,
        tall,
        [0.98, 0.5, 0.93, 0.75],
        [0.93, 0.75, 0.98, 0.98],
        [0.93, 0.75, 0.8, 0.98],
      )
      const w = Math.min(m - 2, 64)
      const [near, far] = [m - w + 20, m + w - 18]
      pen.path([m - w, 15, near - 3, 15, near + 1, 22, near + 3, 44, near + 14, 60])
      pen.path([near + 14, 60, far - 12, 61, far - 3, 46, far, 20, far + 4, 15, m + w, 15])
      for (const [x, way] of [
        [near - 8, -1],
        [far + 8, 1],
      ])
        pen.line(x, 14, x, 10).line(x + way * 3, 14, x + way * 5, 11)
      pen.use('#5b8fc4')
      const x = near + 21
      pen.water(near + 4, 24, x - near - 14).water(x + 11, 24, far - x - 19)
      pen.water(near + 26, 36, 14).water(far - 26, 44, 14)
      // Only the head is above it, and it has a long way to go.
      pen.use().disk(x, 18, 8, 7)
      pen.use(cream).fill([x - 3, 17, x + 7, 17, x + 6, 22, x + 3, 25, x - 1, 25, x - 3, 22])
      pen
        .use()
        .dot(x, 20, 1)
        .dot(x + 4, 20, 1)
      pen.use('#5b8fc4')
      pen.line(x - 9, 25, x + 9, 25)
    },
  },
  moons: {
    tall: 66,
    art(pen, width, tall) {
      const m = (width >> 1) + 8
      crumpled(pen, width, tall, [0, 0.3, 0.22, 0.45], [0.22, 0.45, 0.1, 1], [0.22, 0.45, 0.3, 0])
      for (const [r, thin] of [
        [30, 0.38],
        [17, 0.45],
      ]) {
        for (let v = 1 - r; v < r; v++) {
          const half = Math.sqrt(r * r - v * v)
          const from = m - Math.round(half)
          pen.fill([from, 33 + v, from + Math.max(1, Math.round(half * thin)), 33 + v, from, 34 + v])
        }
      }
    },
  },
  corridor: {
    tall: 66,
    art(pen, width, tall) {
      const m = width >> 1
      crumpled(pen, width, tall, [0, 0.15, 0.12, 0.4], [0.12, 0.4, 0, 0.9], [1, 0.2, 0.9, 0.7])
      const [x, y] = [m + 3, 31]
      const at = (u, v, near) => [x + Math.round(u * near), y + Math.round(v * near)]
      pen.ruler()
      for (const [u, v] of [
        [-48, -28],
        [46, -28],
        [46, 32],
        [-48, 32],
      ])
        pen.line(...at(u, v, 1), ...at(u, v, 0.07))
      pen.box(...at(-48, -28, 1), 94, 60)
      // Doors on both sides, less and less of them.
      for (const [u, near, far] of [
        [-48, 0.86, 0.66],
        [46, 0.74, 0.56],
        [-48, 0.5, 0.39],
        [46, 0.4, 0.31],
        [-48, 0.28, 0.21],
        [46, 0.21, 0.16],
      ])
        pen.path([...at(u, 32, near), ...at(u, -14, near), ...at(u, -14, far), ...at(u, 32, far)])
      pen.use('second')
      for (const near of [0.8, 0.6, 0.45, 0.33, 0.24])
        pen.line(...at(-20, 32, near), ...at(18, 32, near))
      pen.use().fill([x, y, x + 2, y, x + 2, y + 3, x, y + 3])
    },
  },
  angry: {
    tall: 44,
    art(pen, width, tall) {
      const m = width >> 1
      const x = m + 47
      // Everything runs towards the hole.
      crumpled(pen, width, tall, [1, 0, (x - 2) / width, 0.4], [0.75, 1, (x - 5) / width, 0.6])
      pen.words('Somebody angry', m - 5, 13, { font: 'plain', align: 'center' })
      pen.use('second')
      pen.line(m - 51, 17, x - 6, 17).line(m - 51, 18, x - 6, 18)
      pen.use(cream).fill([x - 9, 16, x - 3, 10, x + 5, 12, x + 6, 22, x + 1, 30, x - 6, 26])
      pen.use('#241c37').fill([x - 6, 17, x - 2, 12, x + 3, 14, x + 4, 21, x, 27, x - 4, 23])
    },
  },
  ladders: {
    tall: 84,
    art(pen, width, tall) {
      const m = width >> 1
      const fold = 20
      pen.use(crease).line(0, fold, width - 1, fold)
      pen.use(cream).line(0, fold + 1, width - 1, fold + 1)
      crumpled(pen, width, tall, [0, 0.9, 0.2, 0.5], [0.2, 0.5, 0.05, fold / tall])
      const ladder = (x, foot, h, lean) => {
        for (const u of [0, 13]) pen.line(x + u, foot, x + u + lean, foot - h)
        for (let v = 5; v < h - 1; v += 6) {
          const u = x + Math.round((lean * v) / h)
          pen.line(u + 1, foot - v, u + 12, foot - v)
        }
      }
      ladder(m - 26, 80, 34, 6)
      ladder(m - 12, 53, 30, 5)
      ladder(m + 2, 30, 29, 5)
      // Tied where one takes over from the other.
      pen.use('second')
      for (const [x, y] of [
        [m - 10, 50],
        [m + 5, 27],
      ])
        pen.box(x - 2, y - 2, 4, 3).line(x + 2, y + 2, x + 4, y + 6)
      pen.use().line(m - 44, 81, m + 40, 81)
    },
  },
  weather: {
    tall: 74,
    art(pen, width, tall) {
      const m = width >> 1
      crumpled(pen, width, tall, [0.95, 0, 0.88, 0.4], [0.88, 0.4, 1, 0.7])
      const x = m - 34
      pen.use('#e9d2a8').fill([x, 8, x + 48, 8, x + 48, 38, x, 38])
      pen
        .use()
        .box(x, 8, 48, 30)
        .line(x + 24, 8, x + 24, 38)
        .line(x, 22, x + 48, 22)
      // Curtains, so this is the inside.
      pen.line(x - 7, 4, x + 55, 4)
      pen.use('second')
      for (const [u, way] of [
        [x - 4, 1],
        [x + 52, -1],
      ]) {
        pen.use('#c98a7a').fill([u, 5, u + way * 13, 5, u + way * 9, 20, u + way * 3, 30, u, 30])
        pen.use('second').path([u, 5, u, 30, u + way * 3, 30, u + way * 9, 20, u + way * 13, 5])
      }
      // The gutter, its pipe, and a pail that is nearly full.
      pen.use().path([x - 8, 42, x - 8, 45, x - 5, 47, x + 58, 49, x + 62, 47, x + 62, 43])
      pen.line(x - 8, 42, x + 62, 43)
      for (const u of [x + 4, x + 44]) pen.line(u, 39, u, 47)
      pen.path([x + 56, 49, x + 56, 57, x + 62, 60]).path([x + 61, 49, x + 61, 54, x + 66, 57])
      pen
        .use('#5b8fc4')
        .line(x + 68, 59, x + 68, 61)
        .line(x + 68, 64, x + 68, 65)
      pen.line(x + 63, 65, x + 74, 65)
      for (const u of [x + 6, x + 20, x + 33, x + 48]) pen.line(u, 40, u, 42)
      pen.use().path([x + 62, 63, x + 64, 71, x + 73, 71, x + 75, 63])
      pen.line(m - 51, 72, m + 51, 72)
    },
  },
  horse: {
    tall: 72,
    art(pen, width, tall) {
      const m = width >> 1
      crumpled(pen, width, tall, [0, 0.2, 0.3, 0.25], [0.3, 0.25, 0.42, 0], [0.3, 0.25, 0.2, 0.6])
      const floor = 68
      // First as he was, then the same line again on longer legs.
      pen.use('#b79a86')
      dog(pen, m - 44, floor, 3)
      pen.use()
      dog(pen, m + 8, floor, 38)
      pen.use('second').dotted([m + 1, floor - 4, m + 1, floor - 47], 3)
      pen.line(m - 1, floor - 1, m + 3, floor - 1).line(m - 1, floor - 49, m + 3, floor - 49)
      pen.use().line(m - 51, floor + 1, m + 51, floor + 1)
    },
  },
  ending: {
    tall: 54,
    art(pen, width, tall) {
      crumpled(pen, width, tall, [0.62, 0, 0.55, 0.5], [0.55, 0.5, 0, 0.75], [0.55, 0.5, 1, 0.8])
      // Here the pencil stood for a long time.
      pen.dot(4, 9, 2).dotted([8, 10, 13, 10], 3)
    },
  },
  snake: {
    tall: 70,
    art(pen, width, tall) {
      const m = width >> 1
      crumpled(pen, width, tall, [0, 0.6, 0.2, 0.45], [0.2, 0.45, 0.36, 0.55])
      const w = Math.min(m - 6, 60)
      const long = [m + 4, 38, m + 14, 35, m + 26, 38, m + w - 8, 35, m + w, 44, m + w - 10, 55]
      long.push(m + 20, 52, m + 4, 57, m - 14, 52, m - 30, 57, m - w + 6, 53, m - w, 38)
      long.push(m - w + 2, 20, m - w + 14, 10, m - 22, 14, m - 6, 8, m + 10, 13, m + 24, 10, m + 32, 17)
      long.push(m + 28, 24, m + 17, 25)
      for (const v of [-1, 0, 1]) pen.curve(long.map((n, i) => (i % 2 ? n + v : n)))
      pen.use('second')
      for (let i = 4; i < long.length - 4; i += 2) pen.dot(long[i], long[i + 1], 1)
      // He is pleased with how far he goes.
      const [x, y] = [m + 13, 26]
      pen.use().disk(x, y, 8, 6)
      pen
        .use(cream)
        .disk(x - 2, y - 2, 2)
        .path([x - 7, y + 2, x - 4, y + 4, x, y + 3])
      pen.use().dot(x - 3, y - 2, 1)
      pen
        .use('second')
        .path([x - 8, y + 2, x - 11, y + 4, x - 12, y + 7])
        .line(x - 11, y + 4, x - 14, y + 4)
    },
  },
  tomorrow: {
    tall: 46,
    art(pen, width, tall) {
      crumpled(pen, width, tall, [0, 0.5, 0.35, 0.62], [0.35, 0.62, 0.5, 1], [0.35, 0.62, 0.7, 0])
      const x = Math.round(width * 0.68)
      pen.use('second').path([x, 24, x + 2, 27, x + 7, 19])
    },
  },

  // On the desk of the loft.
  lake: {
    tall: 80,
    look: 'blue',
    art(pen, width) {
      const m = width >> 1
      const [far, deck] = [24, 58]
      const shore = [m - 21, 79, m - 22, 62, m - 40, 50, m - 50, 38, m - 44, 28, m - 26, far]
      const other = [m + 26, far, m + 44, 28, m + 50, 38, m + 40, 50, m + 22, 62, m + 21, 79]
      pen.use('#2f659f').fill([...shore, ...other])
      pen.use().curve(shore).curve(other)
      // The low sun over the far side, and what the water makes of it.
      pen.use('second').fill([m - 11, far, m - 9, 17, m - 4, 13, m + 5, 13, m + 10, 17, m + 12, far])
      for (const [v, half] of [
        [28, 9],
        [32, 6],
        [36, 8],
        [41, 4],
      ])
        pen.line(m - half, v, m + half, v)
      pen.use().path([m - 26, far, m + 26, far])
      for (const [x, h] of [
        [-45, 24],
        [-35, 18],
        [35, 19],
        [45, 25],
      ])
        pen.tree(m + x, 28, h)
      // Two posts with a light on each, and boards on ropes between them.
      for (const way of [-1, 1]) {
        const x = m + way * 29
        pen.line(x, deck + 12, x, deck - 19).line(x, deck - 18, x - way * 8, deck - 18)
        const u = x - way * 8
        pen.use('second').fill([u - 2, deck - 16, u + 3, deck - 16, u + 3, deck - 10, u - 2, deck - 10])
        pen.use().line(x, deck, m + way * 50, deck)
      }
      pen.curve([m - 29, deck, m - 14, deck + 5, m, deck + 7, m + 14, deck + 5, m + 29, deck])
      pen.curve([m - 29, deck - 12, m - 14, deck - 6, m, deck - 4, m + 14, deck - 6, m + 29, deck - 12])
      for (let u = -24; u <= 24; u += 8) {
        const sag = Math.round(7 * (1 - (u / 29) ** 2))
        pen.line(m + u, deck - 11 + sag, m + u, deck + sag)
      }
    },
  },
  pines: {
    tall: 100,
    look: 'blue',
    art(pen, width) {
      const m = width >> 1
      const foot = 94
      pen.use(guide).dotted([m, 0, m, 4], 2)
      const half = (y) => Math.round(5 + (y - 14) * 0.13)
      // Only the boughs are left whole. The trunk is sawn open from top to bottom.
      pen.use('#2d6a72')
      const layers = [
        [5, 26, 15],
        [20, 42, 25],
        [36, 59, 35],
        [53, 76, 45],
      ]
      for (const [top, low, out] of [...layers].reverse()) pen.fill([m, top, m + out, low, m - out, low])
      pen.use()
      for (const [top, low, out] of layers)
        for (const way of [-1, 1]) {
          const from = top > 5 ? Math.max(3, Math.round(((top + 6 - (top - 9)) / 22) * out * 0.5)) : 0
          pen.line(m + way * from, top > 5 ? top + 6 : top, m + way * out, low)
          pen.line(m + way * out, low, m + way * (half(low) + 1), low - 3)
        }
      const [a, z] = [half(20), half(foot)]
      const trunk = [m - a, 20, m + a, 20, m + z, foot - 8, m + z + 6, foot, m - z - 6, foot]
      pen.use(night).fill([...trunk, m - z, foot - 8])
      pen.use().path([m - a, 20, m - z, foot - 8, m - z - 7, foot])
      pen.path([m + a, 20, m + z, foot - 8, m + z + 7, foot])
      // The stairs, one flight over the other.
      let [x, y, way] = [m - 10, foot, 1]
      const stair = [x, y]
      while (y > 27) {
        const room = half(y) - 3
        for (; (way > 0 ? x < m + room : x > m - room) && y > 27; x += way * 3) {
          stair.push(x, y - 3, x + way * 3, y - 3)
          y -= 3
        }
        way = -way
      }
      pen.use('second').ruler().path(stair).ruler(false)
      pen.use().line(m - 51, foot + 1, m + 51, foot + 1)
    },
  },
  bells: {
    tall: 92,
    look: 'blue',
    art(pen, width) {
      const m = width >> 1
      const [eaves, foot] = [28, 86]
      // The roof as it stands over the ruins, with its ball on top.
      const slope = []
      for (let i = -44; i <= 44; i += 4)
        slope.push(m + i, eaves - Math.round((1 - Math.abs(i) / 44) ** 1.5 * 21))
      pen.use(night).fill([...slope, m + 44, eaves + 3, m - 44, eaves + 3])
      pen
        .use()
        .path(slope)
        .box(m - 44, eaves, 88, 3)
        .disk(m, 4, 2)
      for (const way of [-1, 1]) {
        const x = m + way * 34
        pen.line(x - 2, eaves + 4, x - 2, foot).line(x + 2, eaves + 4, x + 2, foot)
        pen.line(x - way * 3, eaves + 22, m + way * 16, eaves + 4)
        pen.line(x - 5, 66, x + 5, 66)
        // A small one under each end of the roof.
        const u = m + way * 42
        pen.path([
          u - 2,
          eaves + 9,
          u - 1,
          eaves + 5,
          u + 1,
          eaves + 5,
          u + 2,
          eaves + 9,
          u - 2,
          eaves + 9,
        ])
      }
      const bell = (lean) => {
        // `lean` turns it about the beam it hangs from.
        const t = (lean / 180) * Math.PI
        const points = [-3, 9, -7, 14, -8, 24, -12, 30, 12, 30, 8, 24, 7, 14, 3, 9]
        const out = []
        for (let i = 0; i < points.length; i += 2) {
          const [u, v] = [points[i], points[i + 1]]
          out.push(Math.round(m + u * Math.cos(t) - v * Math.sin(t)))
          out.push(Math.round(eaves + 4 + u * Math.sin(t) + v * Math.cos(t)))
        }
        return [...out, out[0], out[1]]
      }
      pen.use(guide).dotted(bell(38), 2).dotted(bell(-38), 2)
      swing(pen, m, eaves + 4, 42, 44)
      pen.use('second').fill(bell(0))
      pen
        .use()
        .path(bell(0))
        .line(m, eaves + 4, m, eaves + 13)
        .disk(m, eaves + 37, 2)
      pen.line(m - 51, foot + 1, m + 51, foot + 1)
    },
  },
  fair: {
    tall: 78,
    look: 'blue',
    art(pen, width) {
      const m = width >> 1
      const x = m + 19

      const floor = 66
      const posts = [-18, -6, 6, 18]
      // Where it stood before. The posts were pulled out, the holes were not.
      pen.use(guide)
      for (const u of posts) pen.ring(m - 31 + u, floor + 5, 3, 2)
      pen.use(night).fill([x, 9, x + 31, 27, x - 30, 27])
      pen
        .use()
        .path([x - 31, 27, x, 9, x + 31, 27])
        .line(x, 9, x, 2)
      pen.use('second').fill([x + 1, 2, x + 9, 4, x + 1, 7])
      pen.use().line(x - 31, 27, x + 31, 27)
      for (let u = -25; u <= 25; u += 10) pen.arc(x + u, 28, 5, 0, 180, 4)
      pen.line(x, 10, x - 12, 26).line(x, 10, x + 12, 26)
      for (const [n, u] of posts.entries()) {
        pen.line(x + u, 33, x + u, floor - 4)
        if (n % 2) continue
        // A horse, going round.
        const y = n ? 47 : 51
        pen.use('second').fill([x + u - 6, y - 2, x + u + 5, y - 2, x + u + 5, y + 2, x + u - 6, y + 2])
        pen.fill([x + u - 9, y - 8, x + u - 4, y - 7, x + u - 3, y, x + u - 6, y, x + u - 10, y - 5])
        pen.line(x + u - 5, y + 2, x + u - 8, y + 6).line(x + u + 4, y + 2, x + u + 7, y + 6)
        pen.line(x + u + 5, y - 2, x + u + 8, y + 1).use()
      }
      pen.box(x - 30, floor - 4, 60, 4)
      pen.line(x - 31, floor + 1, m + 51, floor + 1)
    },
  },
  street: {
    tall: 62,
    look: 'blue',
    art(pen, width) {
      const m = width >> 1
      const foot = 55
      const w = 16
      const from = m - 3 * w
      pen.use(guide).dotted([0, foot, width - 1, foot], 4)
      pen.dotted([0, 25, width - 1, 25], 4)
      pen
        .use()
        .ruler()
        .line(from - 4, foot, from + 6 * w + 4, foot)
      // One line, six fronts, and six ideas about roofs.
      const heights = [30, 22, 34, 26, 40, 24]
      const roofs = [
        [0, 0, w >> 1, -12, w, 0],
        [0, 0, 0, -3, w, -3, w, 0],
        [0, 0, 4, -6, 12, -6, w, 0],
        [0, 0, 0, -4, 4, -4, 4, -8, 12, -8, 12, -4, w, -4, w, 0],
        [0, 0, w >> 1, -8, w, 0],
        [0, 0, w, -10, w, 0],
      ]
      for (const [n, roof] of roofs.entries()) {
        const h = heights[n]
        const x = from + n * w
        pen
          .use()
          .line(x, foot + 2, x, foot - h - 2)
          .line(x + w, foot + 2, x + w, foot - h - 2)
        pen.line(x - 1, foot - h, x + w + 1, foot - h)
        pen.path(roof.map((u, i) => (i % 2 ? foot - h : x) + u))
        const door = n % 2 ? x + 9 : x + 3
        pen.box(door, foot - 9, 4, 9)
        const other = n % 2 ? x + 3 : x + 10
        pen.box(other, foot - 9, 3, 4)
        for (let v = foot - 18; v > foot - h + 2; v -= 9) pen.box(x + 3, v, 3, 4).box(x + 10, v, 3, 4)
      }
    },
  },
  zero: {
    tall: 82,
    look: 'blue',
    art(pen, width) {
      const s = 8
      const x = (width >> 1) - 28
      const y = 7
      const stone = (i, j) => zero[j]?.[i] === '#'
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 7; i++)
          if (stone(i, j)) {
            const [u, v] = [x + i * s, y + j * s]
            pen.use('#35659c').fill([u, v, u + s, v, u + s, v + s, u, v + s])
          }
      pen.ruler()
      for (let j = 0; j <= 9; j++)
        for (let i = 0; i <= 7; i++) {
          const [u, v] = [x + i * s, y + j * s]
          const here = stone(i, j)
          // Where two stones meet the line is thin.
          for (const [there, X, Y] of [
            [stone(i - 1, j), u, v + s],
            [stone(i, j - 1), u + s, v],
          ])
            if (here || there) pen.use(here && there ? 'faint' : 'ink').line(u, v, X, Y)
        }
      // One stone was missing. Somebody found it a good size.
      const u = x + 3 * s
      pen.use('second').fill([u + 1, y - 3, u + s, y - 3, u + s, y + 5, u + 1, y + 5])
      pen
        .use(night)
        .dot(u + 3, y, 1)
        .dot(u + 6, y, 1)
      pen
        .use('second')
        .line(u + 2, y + 6, u + 2, y + 7)
        .line(u + 6, y + 6, u + 6, y + 7)
    },
  },
  girl: {
    tall: 82,
    look: 'blue',
    // The only thing here that was finished when it came: not one guide line.
    art(pen, width) {
      const m = width >> 1
      pen.use().line(m - 30, 79, m + 30, 79)
      pen.glue(m - 21, 3, (b) => {
        for (const [y, row] of portrait.entries())
          for (const [x, cell] of [...row].entries())
            if (cell !== '.') b.d(cell === 'W' ? '#ffffff' : '#05060f', x, y)
      })
    },
  },
  hill: {
    tall: 70,
    look: 'blue',
    art(pen, width) {
      const m = width >> 1
      const top = 36
      // The same hill, tried further left and further right.
      const hill = (x, tone) => {
        const points = []
        for (let u = -50; u <= 50; u += 5)
          if (m + x + u >= 0 && m + x + u < width)
            points.push(m + x + u, top + Math.round(26 * Math.sin((u / 100) * Math.PI) ** 2))
        return tone ? pen.use(tone).dotted(points, 3) : pen.use().path(points)
      }
      hill(-13, guide)
      hill(13, guide)
      hill(0)
      pen.line(m - 15, top - 7, m + 5, top - 7).line(m - 14, top - 13, m + 4, top - 13)
      pen.line(m - 15, top - 5, m + 5, top - 5).line(m - 14, top - 9, m + 4, top - 9)
      pen.line(m - 14, top - 15, m - 14, top).line(m + 4, top - 15, m + 4, top)
      pen.line(m + 16, top, m + 16, top - 23)
      pen.use('second').fill([m + 13, top - 31, m + 20, top - 31, m + 19, top - 24, m + 14, top - 24])
      for (const [u, v, U, V] of [
        [9, -28, 6, -28],
        [23, -28, 26, -28],
        [10, -33, 8, -35],
        [22, -33, 24, -35],
      ])
        pen.line(m + u, top + v, m + U, top + V)
      pen.use().line(m + 12, top - 32, m + 20, top - 32)
    },
  },
  hand: {
    tall: 74,
    look: 'blue',
    art: whitePaper,
  },
  stamped: {
    tall: 74,
    look: 'blue',
    art(pen, width, tall) {
      whitePaper(pen, width, tall)
      const [x, y] = [(width >> 1) - 1, 46]
      pen.use('#2b4f8e')
      pen.fill([x - 9, y - 6, x + 9, y - 8, x + 11, y + 6, x + 5, y + 14, x - 6, y + 14, x - 10, y + 6])
      for (const [u, v, U, V] of [
        [-8, -8, -12, -22],
        [-3, -9, -4, -28],
        [3, -10, 4, -27],
        [8, -9, 12, -21],
        [10, 6, 19, -6],
      ])
        pen.fill([x + u - 2, y + v + 2, x + U - 1, y + V, x + U + 3, y + V, x + u + 3, y + v + 2])

      // Where her hand is hollow the paper stayed white.
      pen
        .use(white)
        .path([x - 7, y + 3, x - 1, y, x + 6, y + 1])
        .line(x - 4, y + 8, x + 3, y + 7)
    },
  },
}
