import { up as moleUp } from '../../kit/parts/creatures/mole.js'
import { pleases } from '../../kit/parts/creatures/being.js'
import { find } from '../../kit/parts/finds/find.js'
import { still } from '../../kit/paint/decor.js'

// A molehill on the third shelf, on a doily. Whoever sits beside it, or plays something, meets the one who made it.
// He is wearing a hat from below, sees where he has come out, and clears away what lay in his way.
const R = Math.round
const ink = '#17101c'
// When each of it is over, in seconds: he comes, he looks both ways, he pushes, he goes.
const [comes, looks, pushes, over] = [0.4, 2.2, 3.4, 3.9]

const doily = still(48, 7, ({ d }) => {
  d(ink, 0, 3, 48, 4)
  d('#f2e3c4', 1, 3, 46, 2)
  for (let u = 1; u < 47; u += 4) {
    d('#f2e3c4', u, 5, 3, 2)
    d(ink, u + 1, 5, 1, 1)
  }
})
const hill = still(30, 14, ({ d }) => {
  for (let v = 0; v < 13; v++) {
    const half = R(14 * Math.sqrt(v / 13)) + 1
    d(ink, 15 - half - 1, v, 2 * half + 2, 2)
    d('#603449', 15 - half, v + 1, 2 * half, 1)
    d(v < 5 ? '#bf7161' : '#8a4a43', 15 - half + 1, v + 1, R(half * 1.1), 1)
  }
  for (const [u, v] of [[9, 6], [17, 4], [20, 9], [12, 10]]) d('#ffcc87', u, v, 1, 1) // prettier-ignore
})

const wheel = (b, x, y, turn) => {
  b.disk(ink, x, y - 5, 5)
  b.disk('#d98a52', x, y - 5, 4)
  b.disk('#ffcc87', x, y - 5, 2)
  for (let n = 0; n < 4; n++) {
    const a = turn + (n * Math.PI) / 2
    b.d(ink, x + R(4 * Math.cos(a)), y - 5 + R(4 * Math.sin(a)), 1, 1)
  }
}

const kind = {
  layer: 1,
  start(it, w) {
    it.since = null
    it.rest = 0
    if (w.kept(it)) lay(it, w)
  },
  hear(it, w, call) {
    if (pleases(it, call.name)) rise(it, w)
  },
  step(it, w) {
    const h = w.hero
    if (w.quiet === 1 && Math.abs(h.x - it.x) < 70 && Math.abs(h.y - it.y) < 24) rise(it, w)
    if (it.since === null) return
    const age = w.time - it.since
    if (age < over) return
    it.since = null
    it.rest = w.time + 9
    w.noise('dig', it.x, it.y)
    if (w.kept(it)) return
    w.keep(it)
    w.event ??= 'secret'
    lay(it, w)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    doily(b.ctx, x, y + 2)
    const age = it.since === null ? null : w.time - it.since
    if (age !== null) {
      const out = Math.min(1, age / comes, (over - age) / 0.4)
      const rows = Math.max(1, R(12 * out))
      const dir = age < 1.2 ? -1 : age < looks ? 1 : -1
      moleUp(b, x, y - 11, dir, undefined, rows)
      // Too large for him, and very proud: somebody downstairs is one hat short.
      const top = y - 11 - rows
      b.d(ink, x - 5, top - 9, 11, 11)
      b.d('#9f514b', x - 4, top - 8, 9, 7)
      b.d('#ffcc87', x - 4, top - 1, 9, 1)
      b.d('#efa855', x - 1, top - 6, 3, 3)
      b.d('#fff3bb', x, top - 12, 2, 4)
    }
    hill(b.ctx, x, y + 1)
    if (w.kept(it)) return wheel(b, x + 40, y, 0)
    if (age !== null && age > looks) {
      const u = Math.min(1, (age - looks) / (pushes - looks))
      wheel(b, x + 12 + R(28 * u), y, u * 6)
    }
  },
}

function rise(it, w) {
  if (it.since !== null || w.time < it.rest) return
  it.since = w.time
  w.noise('mole', it.x, it.y)
}

// What lay under his hill: a button of tin that somebody else is missing.
function lay(it, w) {
  if (w.found.has('clockwork/mouse-button')) return
  w.add(it.land, {
    ...find({ id: 'mouse-button', look: 'button', way: undefined }),
    x: it.x - 26,
    y: it.y,
  })
}

export const doilyMole = (options) => ({ kind, w: 30, h: 14, ...options })
