import { corner } from '../../lattice.js'
import { speck } from '../../../kit/paint/raster.js'
import { coarse, fine } from '../../rooms/index.js'

// Something lives in the solid rock. It is one block of it that is a little warmer than the others and never where it
// was before. It is fond of company: it comes to wherever somebody stands still over it, and knocks.
const block = 32
const R = Math.round
const slides = 0.45
const full = (col, row) => {
  for (const [c, r] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ])
    // prettier-ignore
    for (const map of [coarse, fine])
      if (!/[#&@%]/.test(map[row * 2 + r]?.[col * 2 + c] ?? '.')) return false
  return true
}
const at = (n, from) => from + n * block
/** @type {(x: number, y: number) => any} */
const cellOf = (x, y) => [Math.floor((x - corner[0]) / block), Math.floor((y - corner[1]) / block)]

/** @returns {any} */
function next(it, w) {
  const { cell, within } = it
  const h = w.hero
  const [hc, hr] = cellOf(h.x, h.y + 4)
  const near = Math.abs(h.x - it.x) < 330 && Math.abs(h.y - it.y) < 260
  const called = it.called && w.time < it.called.until ? cellOf(it.called.x, it.called.y) : null
  const goal = called ?? (near && h.ground && Math.abs(h.vx) < 20 ? [hc, hr] : null)
  const ways = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
    .map(([c, r]) => [cell[0] + c, cell[1] + r])
    .filter(
      ([c, r]) => c >= within[0] && c <= within[2] && r >= within[1] && r <= within[3] && full(c, r),
    )
  if (!ways.length) return null
  it.turns++
  if (!goal) return ways[Math.floor(speck(it.turns, it.within[0], 3) * ways.length) % ways.length]
  /** @param {any} cell */
  const far = ([c, r]) => Math.abs(c - goal[0]) + Math.abs(r - goal[1])
  const best = ways.sort((p, q) => far(p) - far(q))[0]
  return far(best) < far(cell) ? best : null
}

const kind = {
  always: true,
  layer: -1,
  start(it) {
    it.cell = cellOf(it.homeX, it.homeY - 4)
    it.was = it.cell
    it.spent = slides
    it.wait = 1
    it.turns = 0
    it.knocks = 0
    it.bump = -9
    it.called = null
    settle(it)
  },
  hear(it, w, { name, x, y, by }) {
    if (by === it || !/^(knock|thud|tune:|bell)/.test(name) || Math.hypot(x - it.x, y - it.y) > 420)
      return
    it.called = { x, y: y + 24, until: w.time + 6 }
    it.wait = Math.min(it.wait, 0.3)
  },
  step(it, w, dt) {
    if (it.spent < slides) {
      it.spent = w.reduced ? slides : it.spent + dt
      return settle(it)
    }
    it.wait -= dt
    if (it.wait > 0) return
    const to = next(it, w)
    if (to) {
      it.was = it.cell
      it.cell = to
      it.spent = 0
      it.wait = 0.9 + speck(it.turns, 7, it.within[0]) * 1.6
      it.knocks = 0
      if (Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 220)
        w.noise('scrape', it.x, it.y, { quiet: true, volume: 0.4 })
      return
    }
    // As near as it gets. Twice, and then again after a while.
    const near = Math.abs(w.hero.x - it.x) < 40 && Math.abs(w.hero.y - (it.y - block)) < 40
    it.knocks++
    it.wait = it.knocks % 2 ? 0.35 : 3.6
    if (!near) return
    it.bump = w.time
    w.noise('knock', it.x, it.y - 20)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x) - 16, R(it.y) - block]
    const bump = !w.reduced && w.time - it.bump < 0.15 ? 2 : 0
    b.d('#6b5160', x + 1, y + 1 - bump, block - 2, block - 2)
    b.d('#84614f', x + 1, y + 1 - bump, block - 2, 3)
    b.d('#4a3a52', x + 1, y + block - 5 - bump, block - 2, 4)
    // One dot is of another colour and always on the side she is on.
    const side = Math.sign(w.hero.x - it.x) || 1
    const shut = !w.reduced && w.time % 5.1 < 0.2
    if (!shut) b.d('#ffcc87', x + 12 + side * 8, y + 10 - bump, 8, 8)
    else b.d('#ffcc87', x + 12 + side * 8, y + 14 - bump, 8, 2)
  },
}
function settle(it) {
  const u = Math.min(1, it.spent / slides)
  const mix = (n) => it.was[n] + (it.cell[n] - it.was[n]) * u * u * (3 - 2 * u)
  it.x = at(mix(0), corner[0]) + block / 2
  it.y = at(mix(1), corner[1]) + block
}
/** `within` the first and the last block it may go to: left, top, right, bottom. */
export const tenant = (options) => ({ kind, w: block, h: block, free: true, ...options })
