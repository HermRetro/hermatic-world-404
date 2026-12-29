import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { px, py } from '../look/places.js'
import { brass } from '../pieces/metal.js'
import { levelOf, named } from './house.js'

// A chandelier that somebody has let down as a table, with a cloth over it. It hangs just over the water as it has
// stood for years, and goes up with it when it rises. There is a bell on it, and there are crusts for whoever comes.
const half = 32
const laid = still(76, 40, ({ d, disk }, w, h) => {
  const c = w / 2
  // The hoop with its candle holders, under a cloth that hangs over the edge.
  d(ink, 0, h - 9, w, 7)
  d(brass.light, 1, h - 8, w - 2, 5)
  d(brass.rim, 1, h - 8, w - 2, 1)
  for (const u of [3, w - 8]) (d(ink, u - 1, h - 17, 7, 9), d('#fff3bb', u + 1, h - 16, 3, 7))
  d(ink, 9, h - 12, w - 18, 10)
  d('#fff3bb', 10, h - 11, w - 20, 7)
  d('#e8c59a', 10, h - 6, w - 20, 1)
  for (let u = 11; u < w - 12; u += 6) (d('#fff3bb', u, h - 5, 4, 4), d('#c57351', u, h - 2, 4, 1))
  // A pot, a plate of crusts, two saucers.
  disk(ink, c - 14, h - 18, 7, 6)
  disk('#5fb7a2', c - 14, h - 18, 6, 5)
  d('#cfeadb', c - 18, h - 21, 5, 1)
  d(ink, c - 7, h - 21, 5, 3)
  d('#5fb7a2', c - 7, h - 20, 4, 1)
  d(ink, c - 16, h - 26, 4, 3)
  d(ink, c + 1, h - 14, 14, 3)
  d('#cfeadb', c + 2, h - 14, 12, 1)
  for (const u of [3, 7, 10]) (d('#7a4338', c + u, h - 17, 4, 3), d('#e8a86e', c + u, h - 17, 3, 2))
})
const chains = [-half + 2, half - 2]

const kind = {
  touchedBy:{bobbin:true, fork:true},
  layer: 1,
  always: true,
  reach: 16,
  start(it) {
    it.rung = -99
    it.crumb = null
    it.y = rest(it)
  },
  prompt: () => 'Ring',
  use(it, w) {
    const { land } = it
    it.rung = w.time
    w.call('handbell', it.x + 24, it.y - 24, it, 700)
    // Whoever has had lunch comes to tea. Before that he has a box to look after, and only looks round.
    if (land.kept.otter === 'n' && land.kept.n > 1) land.state.tea = { x: it.x - 14, until: w.time + 12 }
    return 'operate'
  },
  box: (it) => ({ left: it.x - half, right: it.x + half, top: it.y - 10, bottom: it.y, ledge: true }),
  step(it, w, dt) {
    const goal = rest(it)
    if (Math.abs(goal - it.y) > 0.2)
      w.glide(it, it.x, it.y + Math.sign(goal - it.y) * Math.min(Math.abs(goal - it.y), 60 * dt))
    const otter = named(it.land, 'otter')
    if (otter.atTea && !w.kept(it)) done(w, it, { y: it.y - 24 })
    // Now and then a crumb falls off it, and something under the water takes it.
    if (!w.reduced && w.time % 11 < dt) it.crumb = { at: w.time, x: it.x + 20 }
    if (!it.crumb) return
    const age = w.time - it.crumb.at
    const level = levelOf(it.land, 'n')
    if (it.y + 90 * age * age < Math.max(level, it.y + 8)) return
    w.noise('plip', it.crumb.x, level, { soft: true })
    if (level < py(60)) w.puff({ x: it.crumb.x, y: level, count: 3, spread: 14, vy: -26, life: 0.4, colors: ['#a5f3ee'] }) // prettier-ignore
    it.crumb = null
  },
  paint(it, b, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    for (const u of chains) {
      const top = py(23)
      b.d(ink, x + u - 1, top, 3, y - 8 - top)
      for (let v = top; v < y - 9; v += 6) b.d(v % 12 ? '#7a5358' : '#a85c50', x + u, v, 1, 4)
    }
    laid(b.ctx, x, y + 2)
    // The bell stands on the right, and rocks after it was rung.
    const age = w.time - it.rung
    const u = age < 1.2 && !w.reduced ? Math.round(Math.sin(age * 26) * 2 * (1 - age / 1.2)) : 0
    b.d(ink, x + 19 + u, y - 22, 9, 8)
    b.d('#ffcc87', x + 20 + u, y - 21, 7, 6)
    b.d('#fff3bb', x + 21 + u, y - 21, 2, 5)
    b.d(ink, x + 22 + u, y - 26, 3, 4)
    if (it.crumb) b.d('#e8a86e', it.crumb.x, it.y + 90 * (w.time - it.crumb.at) ** 2, 2, 2)
    emit(b.ctx, x, y - 24, 60, '#ffcc87', 0.35)
  },
}
const rest = (it) => Math.min(py(45) - 6, levelOf(it.land, 'n') - 2)

/** `named` so that the otter finds it. */
export const tray = (more = {}) => ({
  kind,
  id: 'tray',
  x: px(131) + 8,
  y: py(45),
  w: 76,
  h: 40,
  free: true,
  ...more,
})
