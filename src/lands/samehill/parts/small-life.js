import { hare } from '../../kit/parts/creatures/hare.js'
import { mouse } from '../../kit/parts/creatures/mouse.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { keepNear } from '../fold.js'
import { turf } from '../turf.js'
import { touchable } from './touchable.js'

// What sits in the grass. In the dips it goes round with the hill like everything else, and must not give away
// that there is only one of it.
const size = 16
const R = Math.round

const colors = { K: '#11172f', k: '#4d6078', l: '#b3c4c0', w: '#fff3bb' }
const sits = pose(['......k.k.', '.....k.k..', '.K...KKK..', 'KkK.KklwK.', '.KkKKkkkK.', 'K.KKKKK...'], {
  foot: 5,
  colors,
})
const jumps = pose(['K.......k.', '.Kk...KKk.', '..KKKKklwK', '.KkkkkkkK.', 'K.KKKKK...'], {
  foot: 5,
  colors,
})
export const heightAt = (land, x) => turf(land)[Math.max(0, Math.floor((x - land.left) / 4))]
const [near, dangerous, farthest] = [76, 24, 60]

/** A grasshopper. It sings until somebody comes, is then a blade of grass, and is somewhere else after that. */
const grasshopper = {
  always: true,
  ringed: true,
  layer: 1,
  start: (it) =>
    Object.assign(it, { hop: null, still: 0, next: 1 + 3 * speck(it.homeX, 4), dir: 1, sang: -9 }),
  shifted(it, w, dx) {
    if (it.hop) for (const key of ['from', 'to']) it.hop[key] += dx
  },
  hear(it, w, { name }) {
    if (/thud|crack|bell/.test(name)) it.still = 3
  },
  step(it, w, dt) {
    keepNear(it, w)
    const h = w.hero
    const gap = h.x - it.x
    if (it.hop) return fly(it, w, dt)
    if (Math.abs(gap) > 420) return
    if (Math.abs(gap) < dangerous && Math.abs(h.y - it.y) < 30 && h.vx)
      return leap(it, w, -Math.sign(gap) || 1)
    it.still = Math.abs(gap) < near && h.vx ? 1.6 : Math.max(0, it.still - dt)
    if (it.still) return
    it.next -= dt
    if (it.next > 0) return
    it.next = 2.2 + 3.4 * speck(w.ticks, it.homeX)
    it.sang = w.time
    w.noise('cricket', it.x, it.y - 4, { volume: 0.5, range: 240 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.hop) return jumps(b, x, y, it.dir)
    const sings = w.time - it.sang < 0.5 && !w.reduced && Math.floor(w.time * 24) % 2
    sits(b, x, y - (sings ? 1 : 0), it.dir)
  },
}
function leap(it, w, dir) {
  const col = (it.x + dir * farthest - it.land.left) / size
  // Down the slopes it does not go, and out of the ring neither.
  if (!it.levels.some(([a, z]) => col > a && col < z)) dir = -dir
  const to = it.x + dir * (farthest + 18 * speck(w.ticks, 7))
  Object.assign(it, { dir, still: 2.5, hop: { from: it.x, to, u: 0 } })
  w.noise('spring', it.x, it.y, { volume: 0.25, soft: true })
}
function fly(it, w, dt) {
  const { hop } = it
  hop.u = Math.min(1, hop.u + dt / 0.42)
  it.x = hop.from + (hop.to - hop.from) * hop.u
  it.y = heightAt(it.land, it.x) - 88 * hop.u * (1 - hop.u)
  if (hop.u === 1) it.hop = null
}
const levels = [
  [81, 116],
  [161, 196],
]
const hopper = (id, col) => at(col, 27, { kind: grasshopper, id, w: 8, h: 6, levels, era: 'now' })

/** The mouth of the soft way. Whoever calls into it gets it back three times, and the last time it is somebody else. */
const back = [0.55, 1.15, 2.3]
const mouth = {
  id: 'echo',
  w: 16,
  h: 36,
  kind: touchable({
    word: 'whistle',
    rest: 3,
    reach: 6,
    layer: -2,
    start: (it) => (it.owed = []),
    answer(it, w, h) {
      w.call('whistle', h.x, h.y - 26, it, 220)
      it.owed = back.map((u, n) => [w.time + u, n])
    },
    step(it, w) {
      if (!it.owed.length || w.time < it.owed[0][0]) return
      const [, n] = it.owed.shift()
      const last = n === back.length - 1
      w.call(last ? 'behind:purr' : 'whistle', it.x + 40 + n * 50, it.y - 20, it, 120)
    },
    paint() {},
  }),
}

export const smallLife = [
  hopper('hopper-1', 106),
  hopper('hopper-2', 164),
  hopper('hopper-3', 192),
  at(67, 22, hare({ id: 'hare', den: -40, era: 'now' })),
  at(48, 35, mouth),
  at(130, 24, mouse({ id: 'cellar-mouse', gathers: false, nest: -30, range: 40, when: 'door' })),
]
