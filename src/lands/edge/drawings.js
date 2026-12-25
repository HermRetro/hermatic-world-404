import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names.
export default {
  // Nobody drew this. The cup was full.
  lodger: {
    tall: 64,
    art(pen, width) {
      const x = Math.round(width / 2) + 12
      const y = 30
      pen.glue(0, 0, (b) => {
        for (let v = -28; v <= 28; v++)
          for (let u = -30; u <= 30; u++) {
            const far = Math.hypot(u, v)
            const a = Math.atan2(v, u)
            const wide = 2.2 + 1.3 * Math.sin(a + 0.6) + 0.5 * Math.sin(a * 5)
            const off = Math.abs(far - 23)
            if (off > wide) continue
            b.d(off > wide - 1 ? '#a8693f' : '#cf9a62', x + u, y + v)
          }
      })
      // Wet still: it shines, and one drop has set off by itself.
      pen.use(cream).arc(x, y, 23, 20, 52).arc(x, y, 23, 100, 112).arc(x, y, 23, 236, 254)
      pen
        .use('#a8693f')
        .disk(x - 38, 51, 4, 3)
        .disk(x - 49, 43, 2)
        .dot(x - 29, 58)
        .dot(x - 28, 58)
        .dot(x - 29, 57)
      pen
        .use('#cf9a62')
        .disk(x - 38, 51, 3, 2)
        .dot(x - 49, 43, 2)
      pen
        .use(cream)
        .dot(x - 39, 50)
        .dot(x - 38, 50)
        .dot(x - 50, 42)
    },
  },
  ninth: {
    tall: 40,
    art(pen, width) {
      const step = Math.min(14, Math.floor((width - 16) / 9))
      const from = Math.round((width - step * 8) / 2)
      for (let i = 0; i < 9; i++) {
        const x = from + i * step
        const [lean, y] = [[0, 1, 0, -1, 1, 0, -1, 1, 0][i], 12 + (i % 3)]
        pen.use('ink').fill([x + lean, y, x + lean + 2, y, x + 2, y + 16, x, y + 16])
      }
      const last = from + 8 * step
      pen.use('second').ring(last, 20, 8, 14)
      pen.arc(last + 1, 20, 8, 200, 420, 15)
    },
  },
  wing: {
    tall: 84,
    art(pen, width) {
      const x = Math.round(width / 2)
      // A plane from above, nose to the left, still showing how it was folded.
      const [nose, tail, y] = [x - 53, x + 50, 42]
      pen.use(cream).fill([nose, y, tail, 2, tail - 6, y, tail, 82])
      pen.use('faint').fill([nose, y, tail - 5, y - 8, tail - 6, y, tail - 5, y + 8])
      pen.use('ink').path([nose, y, tail, 2, tail - 6, y, tail, 82, nose, y])
      pen
        .use('second')
        .line(nose, y, tail - 5, y - 8)
        .line(nose, y, tail - 5, y + 8)
      pen.use('ink')
      let u = nose + 26
      for (const letter of 'GONE UP. BACK DOWN.') {
        if (letter !== ' ') pen.words(letter, u, y + 2 + Math.round((u - nose) * 0.085))
        u += { ' ': 2, '.': 2, W: 6, N: 5 }[letter] ?? 4
      }
    },
  },
  // The one who sees to falling stars.
  stars: {
    look: 'night',
    tall: 106,
    art(pen, width) {
      const x = 27
      const ground = 88
      pen.use('faint').curve([0, 98, 22, 88, 50, 91, 80, 99, width - 3, 104])
      pen.use('ink')
      pen
        .disk(x, ground - 27, 7, 7)
        .fill([x - 4, ground - 20, x + 5, ground - 20, x + 8, ground - 5, x - 7, ground - 5])
      pen.line(x - 3, ground - 5, x - 4, ground).line(x + 3, ground - 5, x + 4, ground)
      pen
        .use('#13162d')
        .dot(x + 2, ground - 28)
        .dot(x + 5, ground - 28)
        .line(x + 2, ground - 24, x + 4, ground - 24)
      pen.use('ink')
      for (const v of [0, 1]) {
        pen.line(x - 4, ground - 17 + v, x - 11, ground - 12 + v)
      }
      // The bucket hangs from the other hand.
      pen.use('second').arc(x - 13, ground - 9, 5, 180, 360, 4)
      pen.fill([x - 19, ground - 9, x - 7, ground - 9, x - 9, ground, x - 17, ground])
      pen
        .use('ink')
        .star(x - 15, ground - 11)
        .dot(x - 10, ground - 10, 1)
      // An arm at full reach, a hand that has just opened, and one handful.
      const [hand, high] = [x + 12, ground - 28]
      for (const u of [0, 1, 2]) pen.line(x + 3 + u, ground - 17, hand - 1 + u, high)
      pen.disk(hand, high, 2, 2)
      const thrown = [
        [-62, 13],
        [-36, 12],
        [-8, 14],
        [-68, 25],
        [-47, 24],
        [-26, 26],
        [-4, 30],
        [-60, 40],
        [-40, 38],
        [-21, 42],
        [-52, 53],
        [-32, 52],
      ]
      const wide = Math.min(1.5, (width - 6 - hand) / 58)
      for (const [n, [angle, far]] of thrown.entries()) {
        const a = (angle / 180) * Math.PI
        const at = (r) => [Math.round(hand + Math.cos(a) * r * wide), Math.round(high + Math.sin(a) * r)]
        if (far > 30) pen.use('faint').line(...at(far - 10), ...at(far - 5))
        pen.use(n % 3 === 1 ? 'second' : 'ink')
        if (far < 20) pen.dot(...at(far))
        else pen.star(...at(far))
      }
    },
  },
}
