import { mirrored } from '../../kit/text/sketch.js'

// Nell's hand: a carpenter's sketch, dry and exact, with dots where it matters. What is solid is left
// white or tinted, so that the squares of her ledger do not run through it.
const bare = '#eef7f4'
const steel = '#7f9fb4'
const stone = '#cfd6de'
const skin = '#f2d2b6'
const brass = '#ddb871'
const bark = '#a97f6a'
const silk = '#e9a873'
const violet = '#c9b3dd'

/** Dots large enough to be followed over a tint. */
const trail = (pen, points, gap = 5) => {
  for (const shift of [0, 1])
    for (const drop of [0, 1])
      pen.dotted(
        points.map((n, i) => n + (i % 2 ? drop : shift)),
        gap,
      )
}

const back = (points) => {
  const turned = []
  for (let i = points.length - 2; i >= 0; i -= 2) turned.push(points[i], points[i + 1])
  return turned
}

const fir = (pen, x, y) => {
  const rows = [
    [-22, 4],
    [-16, 6],
    [-9, 8],
  ]
  for (const [v, half] of rows) pen.fill([x, v + y - 8, x + half + 1, v + y + 1, x - half, v + y + 1])
  return pen.line(x, y - 8, x, y)
}

export default {
  1: {
    tall: 68,
    art(pen, width, tall) {
      const x = (width >> 1) + 2
      const foot = tall - 2
      // The root, cut open: narrow on the left, wide below.
      const top = [x - 34, 11, x - 14, 8, x + 8, 8, x + 25, 13, x + 34, 27, x + 40, 46, x + 48, foot]
      const inner = [x - 34, 15, x - 14, 13, x + 7, 13, x + 21, 17, x + 29, 29, x + 34, 46, x + 41, foot]
      const lower = [x - 34, 31, x - 18, 31, x - 9, 35, x - 9, 48, x - 16, foot]
      const under = [x - 34, 35, x - 20, 36, x - 14, 39, x - 14, 48, x - 23, foot]
      pen.use(bare).fill([...inner, ...back(lower)])
      pen
        .use(bark)
        .fill([...top, ...back(inner)])
        .fill([...lower, ...back(under)])
      pen.use('ink').curve(top).curve(inner).curve(lower).curve(under)
      // Small roots, so that nobody takes it for a pipe.
      pen.curve([x + 10, 8, x + 16, 3, x + 25, 3]).curve([x + 34, 27, x + 42, 26, x + 47, 19])
      pen.curve([x - 14, 44, x - 24, 45, x - 29, 53]).curve([x - 10, 8, x - 16, 3, x - 23, 3])
      // The cork was driven in from the left.
      pen.ruler().shape([x - 48, 12, x - 28, 15, x - 28, 31, x - 48, 34], silk)
      pen
        .line(x - 44, 17, x - 42, 17)
        .line(x - 36, 20, x - 35, 20)
        .line(x - 41, 23, x - 39, 23)
      pen
        .line(x - 45, 28, x - 44, 28)
        .line(x - 35, 27, x - 33, 27)
        .ruler(false)
      // A fist from below, its thumb against the back of the cork.
      const hand = [
        x - 21,
        18,
        x - 25,
        21,
        x - 25,
        25,
        x - 21,
        28,
        x - 1,
        29,
        x - 1,
        47,
        x + 3,
        51,
        x + 3,
        foot,
      ]
      const wrist = [x + 23, foot, x + 23, 51, x + 26, 46, x + 25, 28, x + 18, 20, x + 8, 18]
      pen.shape([...hand, ...wrist], skin)
      pen.path([x - 24, 21, x - 18, 21, x - 18, 25, x - 24, 25])
      for (const v of [34, 39, 44]) pen.line(x, v, x + 11, v)
      pen.shape([x + 1, 55, x + 25, 55, x + 25, foot, x + 1, foot], 'second')
    },
  },
  2: {
    tall: 79,
    art(pen, width, tall) {
      const x = (width >> 1) - 4
      pen.ruler()
      // Pipe, handle and spout.
      pen.shape([1, 2, 5, 2, 5, 28, 1, 28], stone)
      pen.shape([5, 11, x + 4, 11, x + 10, 16, x + 10, 24, x - 6, 24, x - 6, 19, 5, 19], brass)
      pen.shape([x - 3, 5, x + 2, 5, x + 2, 11, x - 3, 11], brass)
      pen.shape([x - 14, 1, x + 13, 1, x + 13, 5, x - 14, 5], brass)
      // The glove hangs by its cuff, fingers down and the thumb to one side.
      const thumb = [x + 14, 31, x + 17, 38, x + 26, 45, x + 31, 53, x + 28, 59, x + 24, 57, x + 20, 50]
      const fingers = [x + 15, 49, x + 14, 61, x + 11, 64, x + 8, 61, x + 7, 54, x + 6, 66, x + 3, 68]
      const more = [x, 66, x, 54, x - 1, 66, x - 4, 68, x - 7, 66, x - 7, 54, x - 9, 61, x - 12, 63]
      pen.shape([x - 11, 31, ...thumb, ...fingers, ...more, x - 15, 60, x - 14, 40], 'second')
      pen.shape([x - 13, 22, x + 16, 22, x + 16, 31, x - 13, 31], bare)
      pen.use('second')
      for (let u = x - 10; u < x + 15; u += 4) pen.line(u, 24, u, 29)
      pen.use('#d98a86')
      for (let v = 35; v < 52; v += 4)
        for (let u = x - 9 + (v % 8 > 4 ? 3 : 0); u < x + 12; u += 6) pen.line(u, v, u + 1, v + 1)
      // The drop, and its saucer.
      pen
        .use('ink')
        .fill([x + 28, 60, x + 31, 65, x + 31, 68, x + 29, 70, x + 28, 70, x + 25, 68, x + 25, 65])
      pen.shape([x + 14, tall - 6, x + 42, tall - 6, x + 36, tall - 2, x + 20, tall - 2], bare)
      pen.line(x - 30, tall - 1, x + 50, tall - 1)
    },
  },
  3: {
    tall: 79,
    art(pen, width, tall) {
      const x = width >> 1
      // The sleeve comes down from the right, broken off up there. Its stones show.
      pen.shape([x + 50, 3, x - 4, 19, x - 4, 47, x + 50, 38], stone)
      pen.shape([x - 5, 16, x - 17, 20, x - 13, 52, x - 1, 49], stone)
      pen.use(steel)
      pen
        .line(x - 1, 34, x + 49, 22)
        .line(x + 16, 14, x + 17, 29)
        .line(x + 27, 28, x + 28, 41)
      pen.line(x + 6, 33, x + 7, 45)
      pen
        .use('ink')
        .dot(x - 11, 26, 2)
        .dot(x - 9, 45, 2)
      // The fist.
      pen.shape([x - 17, 24, x - 30, 22, x - 37, 26, x - 37, 43, x - 31, 47, x - 14, 45], stone)
      for (const v of [28, 33, 38]) pen.line(x - 37, v, x - 27, v)
      // The lamp hangs from it, dark as yet.
      const l = x - 32
      pen.ruler().line(l, 47, l, 52)
      pen.shape([l - 9, 57, l - 3, 52, l + 3, 52, l + 9, 57], steel)
      pen.shape([l - 8, 57, l + 8, 57, l + 11, 74, l - 11, 74], bare)
      pen.shape([l - 12, 74, l + 12, 74, l + 12, tall - 1, l - 12, tall - 1], steel)
      pen.line(l - 4, 57, l - 5, 74).line(l + 4, 57, l + 5, 74)
      // The socket, and the way from it to the lamp.
      pen
        .use(bare)
        .disk(x + 38, 18, 9)
        .use('ink')
        .ring(x + 38, 18, 9)
        .ring(x + 38, 18, 8)
      pen.dot(x + 35, 18, 2).dot(x + 41, 18, 2)
      pen.use('second')
      trail(pen, [x + 27, 21, x - 24, 34, l, 38, l, 70])
    },
  },
  4: {
    tall: 79,
    art(pen, width, tall) {
      const x = (width >> 1) + 24
      const foot = tall - 2
      pen.ruler().line(x - 22, tall - 1, x + 24, tall - 1)
      // Seven ladders, each with a width of its own, and as long as they are up there.
      const joins = [0]
      for (const long of [4, 8, 3, 9, 6, 5, 7]) joins.push(joins.at(-1) + long)
      const at = (n) => foot - Math.round((joins[n] * (foot - 1)) / 42)
      for (let n = 0; n < 7; n++) {
        const [low, high] = [at(n), at(n + 1)]
        const half = n % 2 ? 9 : 12
        for (let v = low - 3; v > high + 1; v -= 5) pen.line(x - half, v, x + half, v)
        // The upright poles of each go a little way past the one below.
        const [from, to] = [Math.min(foot, low + 2), Math.max(0, high - 2)]
        for (const u of [x - half, x + half - 2]) {
          pen.use('ink').fill([u - 1, to, u + 4, to, u + 4, from, u - 1, from])
          pen.use(brass).fill([u, to, u + 3, to, u + 3, from, u, from])
        }
        pen.use('ink')
      }
      for (let n = 1; n < 7; n++)
        for (const u of [x - 11, x + 10]) {
          const v = at(n)
          pen.use('second').fill([u - 3, v - 2, u + 4, v - 2, u + 4, v + 2, u - 3, v + 2])
          if (u > x) pen.line(u + 4, v, u + 8, v + 3).line(u + 4, v + 1, u + 6, v + 4)
        }
      pen.use('ink')
      // Her thumb, held up at the end of her arm.
      const t = x - 44
      const thumb = [t - 6, 40, t - 7, 26, t - 4, 20, t, 18, t + 4, 20, t + 7, 26, t + 6, 42]
      const fist = [t + 15, 43, t + 17, 47, t + 16, 62, t + 10, 66, t + 10, 70, t - 12, 70, t - 12, 65]
      pen.shape([...thumb, ...fist, t - 15, 58, t - 13, 46], skin)
      pen.shape([t - 14, 69, t + 12, 69, t + 12, tall - 1, t - 14, tall - 1], 'second')
      pen.path([t - 3, 30, t - 3, 24, t - 1, 22, t + 1, 22, t + 3, 24, t + 3, 30])
      for (const v of [48, 53, 58]) pen.line(t + 3, v, t + 16, v)
      pen.dotted([t + 6, 17, x - 17, 17], 4)
    },
  },
  5: {
    tall: 68,
    art(pen, width, tall) {
      const x = (width >> 1) - 53
      const foot = tall - 1
      pen.ruler().line(0, foot, width - 1, foot)
      pen.line(x, 1, x, foot).line(x + 1, 1, x + 1, foot)
      // The long one is striped, the one below it has the stair.
      const [a, z] = [x + 3, x + 66]
      const half = (u) => 7 - ((u - a) * 6) / (z - a)
      pen.shape([a, 2, z, 8, z, 10, a, 16], bare)
      for (let u = a + 7; u < z - 4; u += 14)
        pen.fill([u, 9 - half(u), u + 7, 9 - half(u + 7), u + 7, 10 + half(u + 7), u, 10 + half(u)])
      const f = 21
      pen.fill([a, f, a + 34, f, a + 34, f + 23, a, f + 23])
      const stair = [a + 4, f + 20, a + 4, f + 15, a + 13, f + 15, a + 13, f + 10, a + 22, f + 10]
      pen.use(bare).fill([...stair, a + 22, f + 4, a + 30, f + 4, a + 30, f + 20])
      // The balloon has lain down, its basket with it.
      const b = x + 60
      pen
        .use(silk)
        .disk(b, 49, 18, 17)
        .fill([b + 6, 33, b + 27, 45, b + 27, 54, b + 6, 65])
      pen
        .use('ink')
        .arc(b, 49, 18, 62, 298, 17)
        .line(b + 9, 34, b + 27, 45)
        .line(b + 9, 64, b + 27, 54)
      pen.line(b + 27, 45, b + 27, 54)
      pen.arc(b + 27, 49, 34, 146, 214, 26).curve([b - 18, 49, b + 6, 50, b + 27, 50])
      pen.shape([b - 3, 38, b + 9, 37, b + 10, 47, b - 2, 48], 'second')
      pen.line(b + 27, 46, b + 36, 54).line(b + 27, 53, b + 36, 64)
      pen.shape([b + 36, 53, b + 46, 55, b + 46, foot, b + 36, foot], brass)
      pen.line(b + 39, 54, b + 39, foot).line(b + 43, 55, b + 43, foot)
    },
  },
  6: {
    tall: 68,
    art(pen, width) {
      const x = width >> 1
      pen.ruler()
      pen.shape([0, 0, width - 1, 0, width - 1, 5, 0, 5], bark)
      pen.shape([x - 6, 5, x + 6, 5, x + 6, 10, x - 6, 10], steel)
      pen.from(x)
      pen.shape([-5, 58, 5, 58, 5, 63, 2, 67, -2, 67, -5, 63], steel)
      // Its rim is as high as her brush is wide.
      pen.shape(mirrored([8, 10, 19, 12, 25, 17, 28, 25, 34, 32, 46, 37, 50, 57, 53, 61]), brass)
      pen.line(-46, 37, 46, 37).line(-50, 57, 50, 57)
      // Twelve strokes of a brush. There was room for one more, and somebody has tried it in pencil.
      for (let n = 0; n < 12; n++) {
        const u = n * 7 - 44
        pen.fill([u, 41, u + 4, 41, u + 4, 54, u, 54])
      }
      pen.line(42, 41, 41, 53)
    },
  },
  7: {
    tall: 68,
    art(pen, width, tall) {
      const x = width >> 1
      const sea = 23
      const water = '#9cc3d4'
      pen.use(water).fill([0, sea, width, sea, width, tall, 0, tall])
      pen.use('ink').water(0, sea, width - 7)
      pen.use(bare)
      for (const [u, v] of [
        [5, 34],
        [12, 48],
        [3, 59],
      ])
        pen.line(u, v, u + 8, v).line(width - u - 12, v + 4, width - u - 4, v + 4)
      // The bucket is cut open. The water comes no higher in it than the rim.
      pen.ruler()
      pen.shape([x - 17, 2, x + 17, 2, x + 28, 54, x - 28, 54], steel)
      pen.shape([x - 13, 7, x + 13, 7, x + 23, 54, x - 23, 54], bare)
      pen.shape([x - 31, 51, x - 22, 51, x - 22, 55, x - 31, 55], steel)
      pen.shape([x + 22, 51, x + 31, 51, x + 31, 55, x + 22, 55], steel)
      pen.use(water).line(x - 21, 54, x + 21, 54)
      pen.use('ink').arc(x, 55, 27, 0, 180, 12)
      pen
        .ring(x - 9, 44, 5)
        .ring(x + 8, 37, 7)
        .arc(x + 8, 37, 4, 190, 260)
        .arc(x - 9, 44, 2, 190, 260)
    },
  },
  8: {
    tall: 79,
    art(pen, width) {
      const x = width >> 1
      const soil = [x + 46, 31, x + 42, 38, x + 29, 41, x + 20, 48, x + 8, 45, x - 10, 49, x - 23, 44]
      pen.shape([x - 46, 31, ...soil, x - 38, 41], '#d9c9b2')
      pen.curve([x - 20, 45, x - 22, 49, x - 19, 53]).curve([x + 17, 46, x + 20, 50, x + 18, 54])
      // The house, and who is in it.
      pen.ruler()
      pen.shape([x + 7, 2, x + 12, 2, x + 12, 12, x + 7, 12], bare)
      pen.shape([x - 17, 16, x + 17, 16, x + 17, 31, x - 17, 31], bare)
      pen.shape([x - 21, 16, x, 4, x + 21, 16], 'second')
      pen.box(x - 12, 20, 8, 6).box(x + 3, 20, 7, 11)
      pen
        .words('z', x - 24, 10)
        .words('z', x - 30, 5)
        .words('z', x - 36, 0)
      // One pin, right through.
      pen.shape([x - 2, 24 + 12, x + 2, 36, x + 2, 61, x - 2, 61], steel)
      pen.use('ink').ring(x, 67, 6).ring(x, 67, 5)
      // It wants to be turned a little, one way and the other.
      pen.use('second').arc(x, 50, 27, 40, 140).arc(x, 50, 28, 40, 140)
      for (const way of [-1, 1]) {
        const u = x + way * 20
        pen.fill([u + way * 6, 57, u + way * 5, 67, u - way * 4, 61])
      }
    },
  },
  9: {
    tall: 72,
    art(pen, width, tall) {
      const x = width >> 1
      const far = x - 2
      const grass = '#b5cdb0'
      const foot = tall - 2
      // Two torn pieces of country, their hills at one height.
      const left = [x - 6, 1, x - 8, 14, x - 5, 25, x - 7, 38, x - 5, 52, x - 7, foot]
      const right = [x + 6, 1, x + 5, 14, x + 8, 26, x + 6, 38, x + 8, 52, x + 6, foot]
      pen.shape([x - far, 1, ...left, x - far, foot], bare)
      pen.shape([x + far, 1, x + far, foot, ...back(right)], bare)
      const near = [x - far, 62, x - 38, 56, x - 22, 43, x - 7, 38]
      const next = [x + 6, 38, x + 21, 42, x + 34, 53, x + far, 57]
      pen.shape([...near, x - 5, 52, x - 7, foot, x - far, foot], grass)
      pen.shape([...next, x + far, foot, x + 6, foot, x + 8, 52], grass)
      fir(pen, x - 23, 44)
      fir(pen, x + 23, 43)
      // String, once round, and a bow.
      pen.ruler().use('second')
      for (const v of [47, 48]) pen.ring(x, v, 15, 5)
      pen
        .ring(x - 5, 56, 5, 3)
        .ring(x + 5, 56, 5, 3)
        .line(x - 1, 57, x - 5, 65)
        .line(x + 1, 57, x + 6, 64)
      pen.dot(x, 56, 2)
    },
  },
  10: {
    tall: 68,
    art(pen, width, tall) {
      const x = (width >> 1) - 8
      const foot = tall - 2
      pen.line(x - 40, foot, x + 48, foot)
      pen.ruler()
      pen.shape([x - 32, foot, x - 35, 53, x - 29, 43, x - 24, 53, x - 24, foot], violet)
      // A crystal with sloping shoulders, its point under the cap.
      pen.shape([x - 9, 20, x + 9, 20, x + 18, 38, x + 15, foot, x - 15, foot, x - 18, 38], violet)
      pen.path([x - 4, 22, x - 7, 40, x - 5, foot]).path([x - 18, 38, x - 7, 40, x + 18, 38])
      pen
        .use(bare)
        .line(x + 10, 44, x + 9, 58)
        .line(x + 13, 43, x + 12, 50)
      // The cap lies over to one side and reaches the ground.
      const over = [
        x - 10,
        17,
        x - 8,
        8,
        x - 1,
        2,
        x + 10,
        1,
        x + 23,
        6,
        x + 32,
        18,
        x + 36,
        36,
        x + 36,
        53,
      ]
      pen.shape([...over, x + 31, 53, x + 29, 38, x + 23, 25, x + 12, 17], 'second')
      pen.shape([x - 14, 17, x + 14, 17, x + 14, 23, x - 14, 23], bare)
      pen.shape([x + 31, 53, x + 36, 53, x + 41, 63, x + 38, foot, x + 29, foot, x + 26, 63], bare)
      pen.line(x + 32, 58, x + 31, foot).line(x + 35, 58, x + 36, foot)
    },
  },
}
