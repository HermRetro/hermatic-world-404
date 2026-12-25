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
            else if (far > r - 4 && side > 0.35 + (r - far) * 0.09) b.d('#fff6dc', x + u, y + v)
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
    tall: 84,
    art(pen, width) {
      const [x, y] = [25, 24]
      pen.glue(0, 0, (b) => {
        // As far as the water came.
        const wet = (u, v) =>
          u / 66 + v / 66 + 0.09 * Math.sin(u * 0.17) + 0.08 * Math.sin(v * 0.21 + 1) - 1
        for (let v = 0; v < 84; v++)
          for (let u = 0; u < width; u++) {
            const how = wet(u, v)
            if (how < 0) continue
            b.d(how < 0.035 ? '#a58f8c' : how < 0.4 ? '#dcc5a8' : '#d0bba6', u, v)
          }
        for (let row = 0; row < 11; row++)
          for (let u = 1; u < width - 2; u++) {
            const v = 3 + row * 7
            const gap = (u * 7 + row * 31) % 23 < 3 || Math.abs(u - (width >> 1) - 8) < 3
            if (gap || Math.hypot(u - x, v - y) < 27 || wet(u, v) < 0) continue
            b.d('#6f6580', u, v)
            // What was a line of news is now several.
            const runs = Math.round(Math.min(1, wet(u, v) * 1.6) * (3 + ((u * u * 3 + row * 17) % 11)))
            for (let i = 1; i <= runs && v + i < 84; i++)
              if ((u * 5 + row) % 3 || i < 2)
                b.d(i < 3 ? '#8c7f92' : '#ab9a9f', u + (i > 5 ? 1 : 0), v + i)
          }
      })
      pen.use('#eaa53c').disk(x, y, 10)
      pen.use('ink').ring(x, y, 10)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        const [c, s] = [Math.cos(a), Math.sin(a)]
        const long = i % 2 ? 17 : 21
        pen.line(
          x + Math.round(c * 13),
          y + Math.round(s * 13),
          x + Math.round(c * long),
          y + Math.round(s * long),
        )
      }
    },
  },
  // It sings best with nobody there.
  cave: {
    look: 'child',
    tall: 92,
    art(pen, width) {
      const x = Math.max(0, Math.round(width / 2) - 62)
      const ground = 86
      pen.use('second').fill([x + 64, 28, x + 34, 38, x + 28, 52, x + 36, 64, x + 66, 72])
      pen.use('ink').line(1, ground, width - 4, ground)
      pen.curve([x + 4, ground, x + 5, 52, x + 14, 30, x + 34, 18, x + 54, 20, x + 64, 27])
      pen.curve([x + 64, 28, x + 34, 38, x + 28, 52, x + 36, 64, x + 66, 72])
      pen.line(x + 66, 72, x + 65, ground).line(x + 66, 72, x + 65, ground)
      pen.fill([x + 42, 35, x + 50, 32, x + 47, 43]).fill([x + 53, 31, x + 60, 29, x + 57, 39])
      pen.fill([x + 45, 67, x + 53, 69, x + 50, 59])
      pen.dot(x + 42, 28, 2)
      // A tree, so that one sees how large it is.
      pen.line(x + 23, 24, x + 23, 14)
      pen.use('second').ring(x + 23, 7, 5)
      for (const [n, u] of [75, 86, 99].entries())
        pen.use(n % 2 ? 'second' : 'ink').ring(x + u, 50, 3 + n, 8 + n * 6)
      if (width > 130) pen.use('second').ring(x + 115, 50, 7, 27)
    },
  },
}
