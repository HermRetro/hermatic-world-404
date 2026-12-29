import { ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { people } from '../texts.js'

// The sheep counts whoever jumps over her rail. At seven she is asleep, and from then on she murmurs how many are
// on board, and is always right about it.
const many = 7
const rail = still(38, 26, ({ d }, w, h) => {
  for (const x of [3, w - 8]) {
    d(ink, x, 2, 5, h - 2)
    d('#a85c50', x + 1, 3, 3, h - 4)
    d(peach, x + 1, 3, 1, h - 4)
  }
  for (const y of [5, 14]) {
    d(ink, 0, y, w, 5)
    d('#d4825f', 1, y + 1, w - 2, 3)
    d('#ffcc87', 1, y + 1, w - 2, 1)
  }
})

/** Everybody one can be introduced to, and nobody twice. */
const passengers = [
  'inspector',
  'burl',
  'pipkin',
  'sheep',
  'hodge',
  'odile',
  'bear',
  'marten',
  'delve',
  'amble',
  'cal',
  'wyn',
]

/** How many are aboard: all she has met, and one more, until everybody has been outside once. */
export function aboard(w, land) {
  const met = passengers.filter((name) => w.found.has(land.id + '/' + name + '/met')).length
  return met + (w.on(land, 'arrival') ? 0 : 1)
}

const kind = {
  layer: 1,
  start(it) {
    it.was = null
    it.shiver = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const { land } = it
    it.shiver = Math.max(0, it.shiver - dt * 2)
    const side = Math.sign(h.x - it.x)
    const high = !h.ground && !h.hold && !h.ride && h.y < it.y - 12 && h.y > it.y - 80
    const over = it.was && side && side !== it.was && high
    if (side) it.was = side
    if (!over || w.on(land, 'counted')) return
    const n = Math.min(many, land.kept.jumps + 1)
    land.kept.jumps = n
    it.shiver = 1
    it.sheep ??= land.things.find((one) => one.name === 'sheep')
    if (it.sheep && !it.sheep.away) w.say(people.sheep.jumps[n - 1], it.sheep, { murmur: n > 4 })
    if (n === many) done(w, it, { y: it.y - 20 })
    else w.save()
  },
  paint(it, b, w) {
    const x = it.x + (w.reduced ? 0 : Math.round(it.shiver * Math.sin(it.shiver * 20)))
    rail(b.ctx, x, it.y)
    for(let n=0;n<many;n++) b.d(n<it.land.kept.jumps?'#fff3bb':ink,x-13+4*n,it.y-11,2,2)
  },
}

export const countingRail = (more = {}) => ({
  kind,
  id: 'counting-rail',
  sets: 'counted',
  era: 'now',
  w: 38,
  h: 26,
  free: true,
  ...more,
})
