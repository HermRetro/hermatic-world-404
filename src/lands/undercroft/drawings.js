import { cream } from '../kit/text/sketch.js'

// What is drawn beside the papers of texts.js, by the same names.
const dent = '#cfa982'

export default {
  // Nobody drew this. It is what the table did to the paper.
  table: {
    tall: 74,
    art(pen, width, tall) {
      const x = Math.round(width * 0.68)
      pen.ruler()
      for (const [tone, i] of [
        [dent, 0],
        [cream, 1],
      ])
        pen
          .use(tone)
          .line(0, 38 + i, width - 1, 38 + i)
          .line((width >> 1) + i, 0, (width >> 1) + i, tall - 1)
      pen.use('faint').disk(x, 38, 21)
      pen.use(dent)
      for (const r of [22, 21, 20]) pen.arc(x, 38, r, 110, 340)
      pen.use().arc(x, 38, 21, 150, 300)
      pen.use(cream)
      for (const r of [22, 21]) pen.arc(x, 38, r, -15, 105)
      // End grain, printed by the wood.
      pen
        .use(dent)
        .ring(x + 2, 39, 13)
        .ring(x + 3, 40, 7)
        .dot(x + 3, 40)
    },
  },

  // The bowl stood upside down on the paper, on a floury board.
  bowl: {
    tall: 70,
    art(pen, width) {
      pen.from(width >> 1).use(dent)
      for (const r of [24, 30]) pen.arc(0, 34, r, -28, 306)
      pen.use('#fffdf4')
      for (let r = 25; r < 30; r++) pen.arc(0, 34, r, -28, 306)
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4
        const r = 31 + ((i * 7) % 9) * 0.5
        if (Math.sin(a) < -0.5 && Math.cos(a) > 0.4) continue
        pen.use(i % 3 ? '#fffdf4' : dent)
        pen.dot(Math.round(Math.cos(a) * r * 1.15), 34 + Math.max(-33, Math.round(Math.sin(a) * r)))
      }
    },
  },

  // Drawn by the smallest, with a hard pencil and an arm round it.
  desk: {
    look: 'torn',
    tall: 62,
    art(pen, width) {
      pen.from(width >> 1)
      pen.line(5 - (width >> 1), 58, (width >> 1) - 6, 58)
      pen
        .use('#f6dfb1')
        .fill([-24, 12, 30, 12, 38, 28, -36, 28])
        .fill([-34, 30, 36, 30, 36, 42, -34, 42])
      pen
        .use()
        .path([-24, 12, 30, 12, 39, 27, -37, 27, -24, 12])
        .path([-37, 27, -37, 30, 39, 30, 39, 27])
      pen.path([-34, 30, -34, 42, 36, 42, 36, 30]).line(-37, 29, 39, 29)
      for (const x of [-32, 32]) pen.line(x, 42, x, 57).line(x + 2, 42, x + 2, 57)
      pen.line(-30, 50, 32, 50)
      pen.disk(22, 16, 3, 1).use('second').line(-12, 16, 10, 16).line(-12, 17, 10, 17)
    },
  },
}
