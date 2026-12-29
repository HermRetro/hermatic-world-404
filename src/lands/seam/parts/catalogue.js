import { still } from '../../kit/paint/decor.js'
import { book } from '../../kit/parts/notes/book.js'
import { ink, paper, wood } from '../look/tones.js'
import { dry } from './line.js'

// The card catalogue. Every drawer is one card, and the cards say what a book does once it is wet. One drawer is
// longer than the others.
const R = Math.round
const cols = 4
const rows = 4

const cabinet = still(62, 54, ({ d }, w, h) => {
  d(ink, 1, 6, w - 2, h - 6)
  d(ink, 0, 4, w, 5)
  d(wood.rim, 1, 5, w - 2, 1)
  d(wood.light, 1, 6, w - 2, 2)
  d(wood.shade, 2, 9, w - 4, h - 14)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const [x, y] = [4 + c * 14, 11 + r * 9]
      d(ink, x - 1, y - 1, 13, 9)
      d(wood.face, x, y, 11, 7)
      d(wood.light, x, y, 11, 1)
      // A label in a frame, and a knob.
      d(paper.face, x + 3, y + 2, 5, 2)
      d('#d6a066', x + 5, y + 5, 2, 1)
    }
  d(ink, 2, h - 4, 5, 4)
  d(ink, w - 7, h - 4, 5, 4)
  // Cards that wait to be put back.
  d(ink, 9, 0, 14, 5)
  for (let n = 0; n < 5; n++) d(n % 2 ? paper.face : paper.light, 10 + n * 2, 1 + (n % 2), 2, 4)
})

export function catalogue({ cards, ...more }) {
  const made = book({ id: 'catalogue', look: 'notice', on: 'shelf', leaves: cards })
  const plain = made.kind
  return {
    ...made,
    page: dry,
    w: 44,
    h: 48,
    ...more,
    kind: {
      ...plain,
      layer: -1,
      reach: 6,
      prompt: () => 'Look up',
      paint(it, b, w) {
        cabinet(b.ctx, it.x, it.y)
        const leaf = it.open?.leaf
        if (leaf === undefined) return
        // The drawer she has read last stands open a little.
        const [x, y] = [R(it.x) - 27 + (leaf % cols) * 14, R(it.y) - 43 + (leaf >> 2) * 9]
        b.d(ink, x - 1, y - 1, 13, 11)
        b.d(paper.light, x + 1, y, 9, 2)
        b.d(wood.light, x, y + 2, 11, 7)
        b.d(paper.light, x + 3, y + 4, 5, 2)
      },
    },
  }
}

// ---- the last drawer
const long = 3
const drawer = {
  layer: 1,
  touchedBy:{bobbin:true},
  reach: 8,
  start(it) {
    it.pulled = 0
    it.busy = false
  },
  step(it, w, dt) {
    if (!it.busy) it.pulled = Math.max(0, it.pulled - dt * 1.5)
  },
  prompt: () => 'Pull',
  use(it, w, h, tool) {
    it.busy = true
    h.vx = 0
    h.hold = {
      kind: 'drawer',
      stance: 'hold',
      prompt: () => 'Pull',
      step(her, input, dt) {
        // Somebody who only tries it finds a drawer that sticks. It is just very long.
        const before = it.pulled
        const pull = tool ? input.holdTool : input.holdUse
        it.pulled = Math.min(1, it.pulled + (pull ? dt / long : 0))
        if (R(before * 12) !== R(it.pulled * 12)) w.noise('scrape', it.x, it.y - 20)
        const there = it.pulled === 1
        if (!there && pull) return
        her.hold = null
        it.busy = false
        if (!there) return
        w.keep(it)
        w.read(it.card)
      },
    }
    return 'operate'
  },
  paint(it, b) {
    const out = R(it.pulled * 34)
    const [x, y] = [R(it.x) - 16, R(it.y) - 20]
    // A length of brass is already showing when the rest sticks.
    b.d(ink,x+4,y+2,11,5)
    b.d(wood.gold,x+4,y+3,10,2)
    b.d(paper.light,x+12,y+1,2,6)
    if (out) {
      b.d(ink, x, y - 1, out + 4, 9)
      b.d(wood.shade, x, y, out + 2, 7)
      b.d(wood.light, x, y + 5, out + 2, 1)
      for (let u = 2; u < out - 1; u += 3) b.d(u % 2 ? paper.face : paper.light, x + u, y - 2, 2, 4)
    }
    b.d(ink, x + out - 1, y - 2, 6, 11)
    b.d(wood.gold, x + out, y - 1, 4, 9)
    b.d(paper.light, x + out + 1, y + 1, 2, 3)
    b.d('#d6a066', x + out + 4, y + 4, 2, 2)
  },
}
/** Beside the cabinet, on its right side. */
export const lastDrawer = ({ card, ...more }) => ({
  kind: drawer,
  card,
  w: 14,
  h: 30,
  page: dry,
  ...more,
})
