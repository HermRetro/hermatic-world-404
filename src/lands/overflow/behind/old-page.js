import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// A page as tall as a tower that goes by itself, upwards, line after line. One line stays where it is and is
// lit. Nobody can read it, but one sees how high its letters are and where it leaves a gap.
const R = Math.round
const [wide, tall, loop] = [212, 600, 540]
const pace = 6
const [paper, fold, text, blue] = ['#5a578c', '#4a497d', '#8279a8', '#6f86c8']

// Heights of the letters of the line: low, tall, a gap, and a low one with a dot over it.
const line = 'lltltl.i.tlll'
const letter = 13

let sheet = null
function drawn() {
  sheet = canvas(wide, loop)
  const b = brush(sheet.getContext('2d'), 5)
  let y = 6
  while (y < loop - 14) {
    const what = b.rnd()
    if (what < 0.14) {
      for (let u = 14; u < 120; u += 34) b.d(text, u, y, 28 - (u % 9), 9)
      y += 24
    } else if (what < 0.3 && y < loop - 80) {
      const x = b.rnd() < 0.5 ? 14 : 104
      b.d(fold, x, y, 92, 58)
      b.d(text, x, y, 92, 1)
      b.d(text, x, y, 1, 58)
      for (let n = 0; n < 4; n++)
        b.d(text, x === 14 ? 116 : 14, y + 6 + n * 13, 78 - (n === 3 ? 34 : 0), 3)
      y += 72
    } else {
      const many = 2 + Math.floor(b.rnd() * 4)
      for (let n = 0; n < many; n++) {
        const end = n === many - 1 ? 90 : 196
        for (let u = 14; u < end;) {
          const long = 8 + b.rnd() * 24
          b.d(b.rnd() < 0.08 ? blue : text, u, y, Math.min(long, end - u), 3)
          u += long + 5
        }
        y += 11
      }
      y += 12
    }
  }
}

function lit({ d }, x, y) {
  d('#7d7199', x + 8, y - 5, wide - 16, 26)
  d('#a995ae', x + 8, y - 5, wide - 16, 1)
  for (const [n, sign] of [...line].entries()) {
    const u = x + 20 + n * letter
    if (sign === '.') continue
    if (sign === 't') d('#f0cfae', u, y - 2, 4, 9)
    d('#f0cfae', u, y + 7, 10, 10)
    d('#7d7199', u + 4, y + 11, 3, 6)
    if (sign === 'i') d('#f0cfae', u + 3, y, 4, 4)
  }
}

export const oldPage = (more) => ({
  act: {
    name: 'old-page',
    paint(it, b, s) {
      if (!sheet) drawn()
      const { ctx } = b
      const [x, foot] = [R(it.x - wide / 2), R(it.y)]
      if (x > s.right || x + wide < s.left) return
      const alpha = ctx.globalAlpha
      const top = foot - tall
      const gone = R(s.t * pace) % loop
      const from = Math.max(top, R(s.top))
      const to = Math.min(foot, R(s.bottom))
      // Upwards it gets thinner, until it is only air.
      for (let y = from; y < to; y += 20) {
        const high = Math.min(20, to - y)
        ctx.globalAlpha = alpha * Math.min(0.62, 0.06 + (y - top) / 330)
        b.d(paper, x, y, wide, high)
        b.d(fold, x + wide - 5, y, 5, high)
        b.d(text, x, y, 1, high)
        const v = (y - top + gone) % loop
        const part = Math.min(high, loop - v)
        ctx.drawImage(sheet, 0, v, wide, part, x, y, wide, part)
        if (part < high) ctx.drawImage(sheet, 0, 0, wide, high - part, x, y + part, wide, high - part)
      }
      ctx.globalAlpha = alpha
      lit(b, x, foot - 214)
      s.shine(it.x, foot - 206, 70, '#ffe3b0', 0.2)
    },
  },
  ...more,
})
