import { pattern } from '../../kit/parts/folk/figure.js'
import { write } from '../../kit/text/write.js'
import { slats } from '../country/slats.js'
import { edges } from '../country/ground.js'
import { prints } from '../texts.js'

// The windows of the Dining Car once there is heat in the pipes. They mist over, and one sees what somebody has
// drawn there with a finger years ago: all the hills in one line without a step, eight panes long, and over it
// somebody large, with a word of thanks.
const size = 16
const right = 'gomhcspwtarf'
// Columns and rows of the glass on both floors.
const low = [
  [209, 30, 5, 3],
  [216, 30, 5, 3],
  [223, 30, 5, 3],
]
const high = [
  [218, 21, 3, 4],
  [222, 21, 3, 4],
]
const R = Math.round
const wet = '#f0f6ee'

// Drawn by somebody who has only ever seen her back.
const beast = pattern(-24, -17, [
  '..............CCCCCCCCCC........................',
  '..........CCCC..........CCCC....................',
  '........CC..................CC..................',
  '......CC......................CC................',
  '.....C..........................C...CCCCC.......',
  '....C............................CCC.....CC.....',
  '...CC....................................C......',
  '..C.C.............................CCC.....C.....',
  '.C..C............................C...C..C.C.....',
  'C...C............................C...C....C.....',
  '....C............................C..C.....CC....',
  '....C......................C......CC......C.C...',
  '....C...CCC......CCCCCC...C.C.....C......C...C..',
  '....C..C...C....C......C.C...C...C.CCCCCC.....C.',
  '....C..C...C....C......C.C...C...C............C.',
  '....C..C...C....C......C.C...C...C...........C..',
  '....CCCC...CCCCCC......CCC...CCCCC.........CC...',
])

const kind = {
  layer: -3,
  start: (it) => (it.knocks = 3),
  step(it, w, dt) {
    if (Math.abs(w.hero.x - it.x) > 300) return
    it.knocks -= dt
    if (it.knocks > 0) return
    // The pipes say that they are working.
    it.knocks = it.count++ % 3 === 2 ? 14 : 0.34
    w.noise('knock', it.x - 90, it.y - 20, { soft: true })
  },
  paint(it, b) {
    const { ctx } = b
    const { left, top } = it.land
    const before = ctx.globalAlpha
    for (const [col, row, w, h] of [...low, ...high]) {
      const [x, y] = [left + col * size, top + row * size]
      ctx.globalAlpha = before * 0.34
      b.d('#c9d8e8', x, y, w * size, h * size)
      // A drop has run down here and there.
      ctx.globalAlpha = before * 0.3
      for (let n = 0; n < w * 2; n++)
        b.d('#1a2140', x + ((n * 29 + col * 7) % (w * size)), y + 8, 1, 6 + ((n * 17) % (h * size - 16)))
    }
    ctx.globalAlpha = before * 0.9
    hills(b, left, top)
    beast(b, left + 218 * size + 24, top + 21 * size + 24)
    write(b, prints.windows, left + 219 * size + 8, top + 23 * size + 3, {
      font: 'small',
      color: wet,
      align: 'center',
    })
    ctx.globalAlpha = before
  },
}

// Four pieces in every window, twenty pixels each, and over each its small sign.
function hills(b, left, top) {
  for (let n = 0; n < 12; n++) {
    const letter = right[n]
    const [[a], [z]] = edges[letter]
    const [col, row] = low[Math.floor(n / 4)]
    const x = left + col * size + (n % 4) * 20
    const y = top + (row + 3) * size - 8
    for (let u = 0; u < 20; u++) {
      const k = u / 19
      const bump = 3 * Math.sin(Math.PI * k) * (n % 2 ? 1 : 1.6)
      b.d(wet, x + u, R(y - 3 * (a + (z - a) * k) - bump), 1, 2)
    }
    slats[letter].small(b.ctx, x + 6, top + row * size + 6, 7)
  }
}

/** Its square is the middle of the car, on the floor. */
export const mist = (more = {}) => ({
  kind,
  id: 'mist',
  era: 'now',
  when: 'clockwork/heat',
  count: 0,
  w: 320,
  h: 200,
  free: true,
  ...more,
})
