import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// A plate of enamel on a stake: how the arm is meant to be used. Somebody has scratched the rest below it.

const face = ({ d }, x, y) => {
  // Blue enamel, chipped to the iron at two corners.
  d(ink, x, y, 26, 24)
  d('#e9dfc4', x + 1, y + 1, 24, 22)
  d('#24607f', x + 2, y + 2, 22, 20)
  d('#4f5a72', x + 1, y + 19, 4, 4)
  d('#4f5a72', x + 22, y + 1, 3, 2)
  // A lantern, a ring below it, and an arrow down.
  d(cream, x + 11, y + 3, 4, 1)
  d('#ffcc87', x + 10, y + 4, 6, 5)
  d(cream, x + 12, y + 5, 2, 3)
  d('#ef9954', x + 9, y + 11, 8, 1)
  d('#ef9954', x + 9, y + 14, 8, 1)
  d('#ef9954', x + 8, y + 12, 1, 2)
  d('#ef9954', x + 17, y + 12, 1, 2)
  d(cream, x + 12, y + 16, 2, 2)
  d(cream, x + 11, y + 18, 4, 1)
  d(cream, x + 12, y + 19, 2, 1)
}

const plate = still(28, 38, (b) => {
  b.d(ink, 12, 22, 4, 16)
  b.d('#4f5a72', 13, 22, 2, 16)
  b.d('#8da0c0', 13, 22, 1, 16)
  face(b, 1, 0)
  b.d(peach, 2, 1, 20, 1)
})

/** The same large, for whoever reads it. */
const art = (pen, width) => {
  const x = width >> 1
  const tone = '#24607f'
  pen.from(x).use(tone).disk(0, 22, 13).use(cream).disk(0, 22, 9).use('#c57351').disk(0, 22, 5)
  pen.use(tone).line(-6, 8, -6, 12).line(6, 8, 6, 12).line(-6, 8, 6, 8)
  pen.ring(0, 54, 14).ring(0, 54, 12)
  pen.line(0, 72, 0, 86).line(-6, 80, 0, 86).line(6, 80, 0, 86)
}

/** @param {{ id: string, text: string, shows: string }} options */
export const enamel = ({ text, shows, ...more }) => ({
  w: 26,
  h: 38,
  ...more,
  kind: {
    layer: -3,
    reach: 6,
    prompt: () => 'Read',
    use(it, w) {
      w.read({ look: 'notice', leaves: [{ art, tall: 92, shows, text }] })
      return 'read'
    },
    paint: (it, b) => plate(b.ctx, it.x, it.y),
  },
})
