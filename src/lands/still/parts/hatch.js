import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { square } from '../../kit/parts/squares/square.js'
import { emit } from '../../../lighting/lights.js'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { inBelfry } from '../tower/way.js'

// A building has an underside, and this one a hatch in it, over the market. It can only be reached while the
// belfry stands on her head. Behind it somebody has lived in peace until now.
const R = Math.round
const [ink, dark, mid, wood, light] = ['#2a2440', '#5a3142', '#8f4d49', '#c57351', '#ffcc87']
const column = 4
const deep = 16

/** Where its lower side is at a time, in pixels of the world. */
const underside = (land, t) => {
  const [col, row] = inBelfry(column + 0.5, 13, t)
  return [land.left + col * 16, land.top + row * 16]
}

const lid = still(18, 5, ({ d }) => {
  d(ink, 0, 0, 18, 5)
  d(mid, 1, 0, 16, 4)
  d(wood, 1, 0, 16, 2)
  d(ink, 9, 0, 1, 4)
  for (const u of [3, 14]) d(light, u, 1, 1, 1)
})

const settle = (it) => ([it.x, it.y] = underside(it.land, it.land.kept.t))
const kind = {
  always: true,
  layer: 1,
  start: settle,
  step: settle,
  reach: 32,
  touchedBy: { bobbin: (it, w) => kind.use(it, w) },
  toolPoint: (it) => ({ x: it.x + 1, y: it.y + 9 }),
  // An outstretched thread can take the ring a little earlier, from
  // the market side only. The solid floor blocks it from within.
  acceptsTool: (it, w) => !w.kept(it) && w.hero.y > it.y + 24 && it.y > it.land.top + 56 * 16,
  // Beside her, for her head is where the ring is.
  sign: { x: 24, y: 26 },
  // Seen as long as the light of the market comes under it, a little brighter the nearer she is.
  prompt: (it, w) => (w.kept(it) || !under(it, w) ? null : 'Open'),
  use(it, w) {
    w.noise('latch', it.x, it.y)
    w.call('creak', it.x, it.y, it, 120)
    it.opened = w.time
    done(w, it, { y: it.y })
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (!w.kept(it)) {
      // The ring folds flat before the building touches the market.
      if (it.land.top + 66 * 16 - y < 14) return
      const near = Math.max(0, 1 - Math.abs(it.y - w.hero.y) / 260)
      b.d(ink, x - 9, y - 1, 18, 1)
      lid(b.ctx, x, y + 4)
      // The ring.
      b.disk(ink, x + 1, y + 9, 5)
      b.disk(light, x + 1, y + 9, 4)
      b.disk(ink, x + 1, y + 9, 2)
      b.d(ink, x - 1, y + 3, 4, 3)
      if (near) emit(b.ctx, x, y + 9, 26, gold, 0.8 * near)
      return
    }
    // It hangs down on its hinge, and swings a little after it fell open. Lying on the paving it has folded up.
    const room = it.land.top + 66 * 16 - y
    b.d(ink, x - 8, y - deep, 16, deep)
    b.d(dark, x - 7, y - deep + 1, 14, deep - 1)
    const age = w.time - (it.opened ?? -9)
    const swing = w.reduced ? 0 : R(4 * Math.exp(-age * 2.4) * Math.sin(age * 11))
    for (let v = 0; v < Math.min(16, room); v++) {
      const u = x - 9 + R((swing * v) / 16)
      b.d(ink, u - 1, y + v, 5, 1)
      b.d(v % 15 ? wood : light, u, y + v, 3, 1)
    }
  },
}

// Her head is right below it, standing or in a jump. Sitting in the belfry over it is not enough.
function under(it, w) {
  const h = w.hero
  const gap = h.y - (h.low ? 20 : 34) - it.y
  return gap > -6 && gap < 32
}

// Until the land begins and T says where.
const somewhere = { x: 7600 + 98.5 * 16, y: 1284 + 60 * 16 }

/** In the floor of the belfry, seen from below. */
export const hatch = () => ({ kind, id: 'hatch', sets: 'hatch', free: true, ...somewhere, w: 16, h: 4 })

const [quick, hurry] = [420, 190]
const place = (w, it) => {
  const { land } = it
  const [x, y] = underside(land, land.kept.t)
  const dt = Math.min(0.05, w.time - (it.seen ?? w.time))
  it.seen = w.time
  const out = w.on(land, 'hatch')
  it.layer = out ? 0 : -5
  if (!out) return [x, y - 1]
  const ground = land.top + 66 * 16
  if (it.sinks === undefined) Object.assign(it, { sinks: 0, y })
  // Let down on it again, the belfry finds it at its hatch, running.
  const home = y > ground - 56 ? x : it.x
  const u = it.x + Math.max(-hurry * dt, Math.min(hurry * dt, home - it.x))
  if (y > ground - 17) return [x, Math.min(ground, y + 15)]
  it.sinks += quick * dt
  const v = Math.min(ground, Math.max(it.y, y) + it.sinks * dt)
  if (v === ground) {
    if (it.sinks > 60) w.call('knock', u, ground, it, 60)
    it.sinks = 0
  }
  return [u, v]
}

/** Lives over the hatch, falls out as it opens, and runs back into it when the belfry is let down again. */
export const lodger = () => ({
  ...square({ art: 'still-2', trust: 'hatch', place }),
  ...somewhere,
  free: true,
})
