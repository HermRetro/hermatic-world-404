import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names.
export default {
  // Where a sum belongs there is only the place where the change has been.
  change: {
    tall: 58,
    art(pen, width) {
      const [x, y] = [width - 28, 37]
      const r = 15
      pen.glue(0, 0, (b) => {
        for (const v of [17, 30, 43, 56])
          for (let u = 0; u < width; u++) {
            const far = Math.hypot(u - x, (v - y) * 1.1) / (r + 5)
            const sag = far < 1 ? Math.round(5 * (1 - far * far)) : 0
            b.d('#cfa982', u, v + (v > y ? -sag : sag) * (v === y ? 0.6 : 1))
          }
        // Light comes from above on the left, so that side lies in the shade.
        for (let v = -r; v <= r; v++)
          for (let u = -r; u <= r; u++) {
            const far = Math.hypot(u, v)
            if (far > r) continue
            const side = (u + v) / (r * 1.42)
            if (side < (far - r) * 0.13 - 0.05)
              b.d(far > r - 2 ? '#9a6f5c' : far > r - 5 ? '#c29a77' : '#d8b78f', x + u, y + v)
            else if (far > r - 4 && side > 0.35 + (r - far) * 0.09) b.d(cream, x + u, y + v)
          }
      })
      pen
        .use('ink')
        .words('TOLL', 3, 8)
        .words('0', width - 30, 8)
      pen.words('CHANGE', 3, 34)
    },
  },
  // By the one who put the stove there. The pipe is straight.
  skis: {
    tall: 86,
    art(pen, width) {
      const x = Math.round(width / 2)
      const floor = 68
      pen.use('ink').line(1, floor, width - 2, floor)
      // The stove stands before the wall on three feet.
      const stove = x - 26
      const solid = (tone, points) => pen.use(tone).fill(points)
      const paper = '#f3e0bb'
      solid('ink', [stove - 4, 1, stove + 5, 1, stove + 5, 24, stove - 4, 24])
      solid(paper, [stove - 3, 1, stove + 4, 1, stove + 4, 24, stove - 3, 24])
      solid('ink', [stove - 5, 12, stove + 6, 12, stove + 6, 14, stove - 5, 14])
      pen.use('ink').arc(stove, 48, 17, 0, 360, 22)
      solid('ink', [stove - 13, 24, stove + 14, 24, stove + 14, 29, stove - 13, 29])
      solid('ink', [stove - 13, 67, stove + 14, 67, stove + 14, 71, stove - 13, 71])
      for (const u of [-10, 8])
        solid('ink', [stove + u, 71, stove + u + 3, 71, stove + u + 3, 77, stove + u, 77])
      solid('ink', [stove - 9, 38, stove + 10, 38, stove + 10, 56, stove - 9, 56])
      solid('#efb552', [stove - 7, 40, stove + 8, 40, stove + 8, 54, stove - 7, 54])
      solid('second', [stove - 6, 54, stove - 4, 46, stove - 1, 50, stove + 2, 42, stove + 6, 54])
      for (const u of [-3, 3])
        solid('ink', [stove + u, 40, stove + u + 1, 40, stove + u + 1, 54, stove + u, 54])
      for (const u of [x + 18, x + 42]) {
        pen.use('#8fb0bd').disk(u, 78, 10, 5)
        pen
          .use('#dcebe8')
          .dot(u - 6, 77)
          .dot(u - 5, 77)
          .dot(u - 6, 78)
        solid('ink', [u - 4, 78, u - 4, 12, u, 3, u + 1, 3, u + 5, 12, u + 5, 78])
        solid('second', [u - 3, 77, u - 3, 13, u, 5, u + 1, 5, u + 4, 13, u + 4, 77])
        pen.use(paper).dotted([u, 12, u, 40], 1).dotted([u, 52, u, 75], 1)
        solid('ink', [u - 5, 43, u + 6, 43, u + 6, 49, u - 5, 49])
      }
    },
  },
  newspaper: {
    tall: 88,
    art(pen, width, tall) {
      const [x, y] = [25, 24]
      // As far as the water came.
      const wet = (u, v) =>
        u / 64 + v / 60 + 0.09 * Math.sin(u * 0.17) + 0.08 * Math.sin(v * 0.21 + 1) - 1
      pen.glue(0, 0, (b) => {
        for (let v = 0; v < tall; v++)
          for (let u = 0; u < width; u++) {
            const how = wet(u, v)
            if (how > 0) b.d(how < 0.035 ? '#a58f8c' : '#dcc5a8', u, v)
          }
        // Two lines of large print and a few of small, and below every word its ink on the way down.
        const rows = [
          [6, 7, 13, 5],
          [22, 7, 17, 5],
          [38, 2, 9, 3],
          [47, 2, 12, 3],
          [57, 2, 10, 3],
          [68, 2, 14, 3],
        ]
        for (const [n, [top, high, word, space]] of rows.entries())
          for (let u = 2; u < width - 2; u++) {
            const at = (u + n * 5) % (word + space)
            const dry = wet(u, top)
            if (at >= word || dry < 0.02 || Math.hypot(u - x, top - y) < 26) continue
            // A gap between the letters, as long as one could still have read them.
            if (dry < 0.5 && high > 2 && at % 5 === 4) continue
            b.d('#5d5474', u, top, 1, high)
            const run = (u * 13 + n * 29) % 17
            if (run > 6) continue
            const long = Math.round(Math.min(1, dry + 0.25) * (8 + run * 4))
            const end = Math.min(tall - 3, top + high + long)
            b.d('#7d7189', u, top + high, 1, end - top - high)
            if (run < 4) b.d('#7d7189', u - 1, end - 2, 3, 3)
          }
      })
      pen.use('#eaa53c').disk(x, y, 10)
      pen.use('ink').ring(x, y, 10)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        const at = (r) => [x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r)]
        pen.line(...at(13), ...at(i % 2 ? 17 : 21))
      }
    },
  },
  // It sings best with nobody there.
  cave: {
    look: 'child',
    tall: 92,
    art(pen, width) {
      const x = Math.max(0, (width >> 1) - 60)
      const ground = 88
      const [brown, green, dark] = ['#8f5f43', '#6f9a58', '#4b3a63']
      // The mountain goes on past the paper. Its mouth is open as far as it will go.
      const mouth = [x + 64, 34, x + 42, 38, x + 32, 50, x + 32, 64, x + 42, 76, x + 66, 80]
      const top = [0, 32, x + 14, 25, x + 24, 29, x + 36, 21, x + 52, 24, x + 60, 28]
      pen.use('#e9c9a6').fill([...top, ...mouth, x + 66, ground, 0, ground])
      pen.use(dark).fill(mouth)
      pen
        .use(brown)
        .path([...top, x + 64, 34])
        .path(mouth)
      pen.line(x + 66, 80, x + 68, ground).line(x + 32, 50, x + 32, 64)
      // Teeth of stone, from above and from below.
      pen.use('#e9c9a6')
      pen.fill([x + 43, 38, x + 51, 36, x + 47, 48]).fill([x + 54, 36, x + 62, 34, x + 58, 45])
      pen.fill([x + 48, 78, x + 57, 79, x + 53, 67])
      pen.use(brown)
      for (const [u, v] of [
        [6, 44],
        [16, 58],
        [5, 72],
        [20, 77],
      ])
        pen.path([u, v + 4, u + 2, v, u + 8, v, u + 10, v + 4])
      for (const [u, v] of [
        [x + 14, 25],
        [x + 40, 22],
      ])
        pen
          .use(brown)
          .line(u, v, u, v - 9)
          .use(green)
          .disk(u, v - 13, 6, 6)
      pen.use(green).line(0, ground, width - 4, ground)
      for (const [n, u] of [74, 85, 98].entries())
        pen.use(n % 2 ? 'second' : 'ink').ring(x + u, 57, 3 + n, 8 + n * 6)
      if (width > 130) pen.use('second').ring(x + 113, 57, 7, 27)
    },
  },
}
