import { ink } from '../../../art/brush.js'
import { xOf } from '../line.js'
import { bag } from './mailbag.js'

// How the post goes: at the Crossing an iron arm hangs a bag on the hook of the Mail Van and takes the other
// one along, once round the whole country. On its way there it comes past Upper Lane first.
const size = 16
/** Where the bag hangs on the Crossing: pixels from its left edge, and from the top of the land. */
export const armAt = [478, 26 * size]
const hook = 159
const R = Math.round

const armX = (land) => xOf(land, 'c') + armAt[0]
/** Between the pole and the van the arm is empty once a bag has been left. */
const empty = (land, x) =>
  land.state.delivered && x > land.left + hook * size && x <= land.left + 195 * size

/** Part of the country: drawn behind the walls, like the rain. */
export function arm(b, land, left, right, still) {
  let x = armX(land)
  if (still) x = land.left + 640 * R((x - armAt[0] - land.left) / 640) + armAt[0]
  if (x < left - 60 || x > right + 40 || x < land.left || x > land.right) return
  const { d, line } = b
  const y = land.top + armAt[1]
  line(ink, x + 32, y + 18, x + 8, y - 6, 4)
  line('#5c344a', x + 32, y + 18, x + 8, y - 6, 2)
  d(ink, x - 4, y - 9, 40, 6)
  d('#8993ae', x - 3, y - 8, 38, 3)
  d('#c9d3e0', x - 3, y - 8, 38, 1)
  d(ink, x - 3, y - 5, 5, 6)
  if (!empty(land, x)) bag(b, R(x), y, 0)
}

const kind = {
  always: true,
  layer: 0,
  reach: 14,
  sign: { x: 0, y: -40 },
  start(it) {
    it.swing = 0
    it.before = null
  },
  step(it, w, dt) {
    const { land } = it
    it.swing = Math.max(0, it.swing - dt / 2.6)
    const x = armX(land)
    const { before } = it
    it.before = x
    if (before === null || before - x > 40) return
    // The country is drawn without asking for signals.
    if (w.on(land, 'lane')) land.state.delivered = true
    if (!(before > it.x && x <= it.x)) return
    it.swing = 1
    w.call('clank', it.x, it.y - 100, it, 260)
    w.noise('paper', it.x, it.y - 80)
  },
  prompt: () => 'Read',
  use(it, w) {
    w.read(it.paper)
    return 'read'
  },
  paint(it, b, w, t) {
    const { d, line } = b
    const [x, y] = [R(it.x), it.land.top + armAt[1]]
    const wall = x - 24
    line(ink, wall, y + 22, x - 2, y - 6, 4)
    line('#4d5a86', wall, y + 22, x - 2, y - 6, 2)
    d(ink, wall, y - 9, 30, 6)
    d('#8993ae', wall + 1, y - 8, 28, 3)
    d('#c9d3e0', wall + 1, y - 8, 28, 1)
    d(ink, x - 2, y - 5, 5, 6)
    bag(b, x, y, w.reduced ? 0 : it.swing * Math.sin(t * 7) * 1.4)
  },
}

/** The hook of the van with the outgoing bag; `paper` is what sticks out of it. */
export const outgoing = ({ paper, ...more }) => ({
  kind,
  id: 'outgoing',
  era: 'now',
  w: 26,
  h: 100,
  free: true,
  paper,
  ...more,
})
