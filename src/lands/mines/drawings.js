import { cream, crease } from '../kit/text/tints.js'

// What is drawn beside the papers of texts.js, by the same names.
export default {
  sandwiches: {
    tall: 64,
    art(pen, width) {
      const x = Math.round(width / 2) + 6
      const [y, fold] = [32, 37]
      pen.glue(0, 0, (b) => {
        b.disk('#ead09c', x, y, 27, 30)
        b.d(crease, 0, fold, width)
        b.d(cream, 0, fold + 1, width)
        b.disk('#d9a63d', x, y, 18, 25)
        b.disk('#f3cf5e', x, y, 17, 24)
        // The lines of a thumb go round something a little off its middle.
        for (let v = -24; v <= 24; v++)
          for (let u = -17; u <= 17; u++) {
            if ((u / 16) ** 2 + (v / 23) ** 2 > 1) continue
            const far = Math.hypot(u + 1 + v * 0.08, (v - 2) * 0.68)
            const cut = (u * 3 + v * 5 + 400) % 29 < 2
            if (Math.floor(far) % 4 < 2 && !cut) b.d('#bd8227', x + u, y + v)
          }
        b.d('#fff0a8', x - 13, y - 12, 2, 5)
        b.d('#a8743a', x - 17, fold, 35)
      })
    },
  },
  // On the squares of the counting book, with one that does not fit in.
  tally: {
    look: 'ledger',
    tall: 62,
    art(pen, width) {
      const margin = width - 27
      const step = Math.min(11, Math.floor((margin - 5) / 10))
      const from = Math.round((margin - step * 10) / 2) + 1
      const tick = (x, y) =>
        pen.glue(x, y, (b) => {
          const rows = [4, 5, 6, 5, 3, 1]
          for (const [u, v] of rows.entries()) b.d(tone, u, v, 1, 2)
        })
      let tone = '#2c3f68'
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 10; i++)
          tick(from + i * step, 5 + row * 14 + ((i * 3 + row) % 4 === 0 ? 1 : 0))
      tone = '#a8404c'
      tick(margin + 12, 47)
    },
  },
}
