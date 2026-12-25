import { engraved, tablet } from '../look/tablet.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { sizeOf, wrap, write } from '../../kit/text/write.js'

// It hung over the stairs of the stump and has come down on its edge. What is below the ground stays there.
const R = Math.round
const wide = 82

const kind = {
  layer: -3,
  step: (it, w) => mention(it, w, it.text),
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const top = y - it.h
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - wide, top - 1, 2 * wide, it.h + 1)
    ctx.clip()
    it.stone(ctx, x, top + it.whole)
    const { leading } = sizeOf('plain')
    for (const [n, line] of wrap(it.text, 74, 'plain').entries())
      write(b, line, x, top + 9 + n * leading, { align: 'center', color: engraved })
    ctx.restore()
    // Rubble along its foot.
    for (const [u, r] of [
      [-41, 4],
      [-30, 2],
      [26, 3],
      [39, 5],
    ]) {
      b.d(engraved, x + u - r - 1, y - r - 1, 2 * r + 3, r + 1)
      b.d('#c99e78', x + u - r, y - r, 2 * r + 1, r)
      b.d('#ffe3a3', x + u - r, y - r, 2 * r, 1)
    }
  },
}

/** Stands in the ground up to its middle: `shows` pixels of it are to be seen. */
export function warning({ text, shows = 25, ...more }) {
  const whole = 18 + wrap(text, 74, 'plain').length * sizeOf('plain').leading
  return { kind, id: 'warning', text, whole, stone: tablet(wide, whole), w: wide, h: shows, ...more }
}
