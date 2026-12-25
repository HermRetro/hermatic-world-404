import { ink } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { prompts } from '../../words.js'

// The mouse of the mill has two holes and one suitcase. Whenever the stones turn it packs and moves to the other
// one, where it is quieter. It has not yet found out that the noise comes along.
const R = Math.round
const colors = { h: '#978677', H: '#6d6262', q: '#c5b6b1', S: '#9f514b', Y: '#ffcc87' }
const walks = [
  [
    '............KK......',
    '...........KhqK.....',
    '......KKKKKKhhhK....',
    '.....KhhhhhhhKhhK...',
    'KKK.KHhhhhhhhhhhqK..',
    '...KKHHhhhhhhhKK....',
    '.....KKhKKKhKK......',
    '......KK..KK........',
  ],
  [
    '............KK......',
    '...........KhqK.....',
    '......KKKKKKhhhK....',
    'KKK..KhhhhhhhKhhK...',
    '...KKHhhhhhhhhhhqK..',
    '....KHHhhhhhhhKK....',
    '.....KhKKKKhKK......',
    '.....KK....KK.......',
  ],
].map((rows) => pose(rows, { colors }))
const sits = pose(
  [
    '..KK.KK...',
    '.KhqKqhK..',
    '.KhhhhhK..',
    '.KhKhhKhK.',
    '.KhhhhqqK.',
    '.KHhhqqK..',
    '.KHhqqhK..',
    'KKHHhhKK..',
  ],
  { colors },
)
const pace = 30
const packs = 1.1
const again = 34

const kind = {
  layer: 1,
  reach: 12,
  keen: 170,
  start: (it) => Object.assign(it, { at: 0, goes: null, x0: it.x, dir: 1, since: 0, out: -9, gait: 0 }),
  hear(it, w, { name }) {
    if (name === 'stone') moves(it, w)
  },
  prompt: (it, w) => (it.goes || w.time - it.out < 2 ? null : prompts.knock),
  use(it, w) {
    it.out = w.time
    w.noise('knock', it.x, it.y - 6, { volume: 0.5 })
    w.noise('mouse', it.x, it.y - 6)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.goes) {
      // Once the mill runs for good there is no end to it.
      if (w.on(it.land, 'waterworks/main') && w.time - it.since > again) moves(it, w)
      return
    }
    if (w.time - it.goes < packs) return
    const goal = it.x0 + (it.at ? it.other : 0)
    it.dir = Math.sign(goal - it.x) || it.dir
    const step = Math.min(Math.abs(goal - it.x), pace * dt)
    it.x += it.dir * step
    it.gait += step
    if (it.x !== goal) return
    it.goes = null
    it.since = w.time
    w.noise('settle', it.x, it.y, { volume: 0.4 })
  },
  paint(it, b, w) {
    const y = R(it.y)
    for (const x of [it.x0, it.x0 + it.other]) hole(b, R(x), y)
    const x = R(it.x)
    if (!it.goes) {
      const shown = w.time - it.out < 2 ? 8 : 4
      sits(b, x, y, Math.sign(w.hero.x - x) || 1, undefined, shown)
      if (shown < 8) return
      return suitcase(b, x + 11, y)
    }
    const busy = w.time - it.goes < packs
    if (busy) {
      const hop = w.reduced ? 0 : R(Math.abs(Math.sin((w.time - it.goes) * 9)) * 2)
      sits(b, x, y - hop, it.dir)
      return suitcase(b, x + 11, y, true)
    }
    walks[Math.floor(it.gait / 5) % 2](b, x, y, it.dir)
    suitcase(b, x - it.dir * 13, y - 1)
  },
}
function moves(it, w) {
  if (it.goes || w.time - it.since < 4) return
  it.goes = w.time
  it.at = 1 - it.at
  w.noise('mouse', it.x, it.y - 6)
}
function hole(b, x, y) {
  for (let v = 0; v < 10; v++) {
    const half = R(7 * Math.sqrt(1 - Math.max(0, (v - 3) / 7) ** 2))
    b.d('#6d6262', x - half - 1, y - v - 1, 2 * half + 2, 1)
    b.d(ink, x - half, y - v - 1, 2 * half, 1)
  }
}
function suitcase(b, x, y, open = false) {
  b.d(ink, x - 5, y - 7, 11, 7)
  b.d('#9f514b', x - 4, y - 6, 9, 5)
  b.d('#c57351', x - 4, y - 6, 9, 1)
  b.d('#ffcc87', x, y - 4, 1, 2)
  if (open) {
    b.d(ink, x - 5, y - 13, 11, 6)
    b.d('#c57351', x - 4, y - 12, 9, 4)
  } else b.d(ink, x - 2, y - 9, 5, 2)
}

/** `other` is how many pixels away its second hole is. */
export const millMouse = (options) => ({ id: 'mill-mouse', kind, w: 14, h: 10, ...options })
