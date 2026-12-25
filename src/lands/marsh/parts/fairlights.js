import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { brazier } from '../../kit/parts/fire/brazier.js'
import { lantern } from '../../kit/parts/loads/lantern.js'
import { still } from '../../kit/paint/decor.js'
import { strings } from '../look/fair.js'
import { edgeOf, middleOf } from './spot.js'

// Once the stove in the ticket cabin burns, every lamp of the drowned fair does, for good, and an organ plays.
const R = Math.round
const spreads = 210
const tones = ['#ffcc87', '#c3735a', '#8fc7b4', '#fff3bb']

const lights = {
  always: true,
  layer: -3,
  start(it, w) {
    it.x = middleOf(it.land, it.col)
    it.y = edgeOf(it.land, it.at)
    // Lit in an earlier visit, all of them are on already.
    it.since = w.on(it.land, 'fair') ? -99 : null
    it.bulbs = strings(it.x, it.y, { left: -8400, top: -316 }).sort((a, b) => a.far - b.far)
    it.bar = 0
  },
  step(it, w) {
    if (!w.on(it.land, 'fair')) return void (it.since = null)
    it.since ??= w.time
    const h = w.hero
    // Below one hears it whole, on the boards as through a wall.
    const deep = h.y > edgeOf(it.land, 31)
    const step = Math.floor(w.time / 0.36)
    if (step === it.bar) return
    it.bar = step
    const waltz = [0, 4, 4, 2, 5, 5, 1, 4, 4, 0, 3, 3][step % 12]
    const tune = step % 3 === 0 ? [7, 9, 8, 7, 5, 4, 5, 7][Math.floor(step / 3) % 8] : null
    const how = { range: 520, volume: deep ? 0.5 : 0.16 }
    w.noise(deep ? 'organ' : 'muffled', it.x, it.y, { ...how, note: waltz })
    if (tune !== null && deep) w.noise('organ', it.x, it.y, { ...how, note: tune })
  },
  paint(it, b, w, t) {
    if (it.since === null) return
    const reach = (w.time - it.since) * spreads
    const beat = w.reduced ? 0 : Math.floor(t * 1.4)
    for (const [n, { x, y, far }] of it.bulbs.entries()) {
      if (far > reach) break
      const tone = tones[(n + 3) % 4]
      const strong = (n + beat) % 3 === 0
      b.d(ink, x - 2, y - 2, 5, 6)
      b.d(tone, x - 1, y - 1, 3, 4)
      b.d('#fff9e0', x - 1, y - 1, strong ? 2 : 1, strong ? 2 : 1)
      if (n % 2 === 0) emit(b.ctx, x, y, strong ? 40 : 34, tone, strong ? 1.1 : 0.8)
    }
  },
}
/** All the bulbs of the fair. `col`, `at`: the stove, from where they come on. */
export const fairLights = ({ col, at }) => ({
  id: 'fair-lights',
  kind: lights,
  free: true,
  x: 0,
  y: 0,
  w: 16,
  h: 16,
  col,
  at,
})

// ---- the stove

const base = brazier({ look: 'bowl', sets: 'fair', keep: true })
const body = still(34, 76, (b, w, h) => {
  const x = w / 2 - 3
  // Three legs, a belly, a collar, and a pipe that ends in a brass funnel.
  for (const u of [-9, 0, 9]) b.d(ink, x + u - 2, h - 5, 4, 5)
  for (let v = 0; v < 26; v++) {
    const half = R(8 + 4 * Math.sin(((v + 3) / 29) * Math.PI))
    b.d(ink, x - half - 1, h - 30 + v, 2 * half + 2, 1)
    b.d('#34314f', x - half, h - 30 + v, 2 * half, 1)
    b.d('#4d4a68', x - half, h - 30 + v, half, 1)
    b.d('#8a86a6', x - half + 1, h - 30 + v, 2, 1)
  }
  b.d(ink, x - 11, h - 33, 22, 4)
  b.d('#c57351', x - 10, h - 32, 20, 2)
  b.d('#ffcc87', x - 10, h - 32, 12, 1)
  b.d(ink, x + 1, h - 62, 7, 30)
  b.d('#4d4a68', x + 2, h - 62, 5, 30)
  b.d('#8a86a6', x + 2, h - 62, 1, 30)
  for (let v = 0; v < 11; v++) {
    const half = 4 + R((10 - v) * 0.8)
    b.d(ink, x + 4 - half - 1, h - 73 + v, 2 * half + 3, 1)
    b.d(v < 2 ? '#ffcc87' : '#c57351', x + 4 - half, h - 73 + v, 2 * half + 1, 1)
    b.d('#694459', x + 4 + half - 2, h - 73 + v, 2, 1)
  }
  // Its door stands a little open.
  b.d(ink, x - 7, h - 24, 13, 13)
  b.d('#c57351', x + 5, h - 22, 3, 3)
})

/** A cold stove. A flame lights it, and it stays lit. */
export const stove = {
  ...base,
  id: 'stove',
  w: 24,
  h: 34,
  kind: {
    ...base.kind,
    // The flame of a lantern will do as well as a burning stick.
    wants: (it, w, load) =>
      !it.lit && load.lit && load.kind.kindle ? 'Light' : base.kind.wants(it, w, load),
    use(it, w) {
      if (!it.lit && w.carried?.lit) base.kind.kindle(it, w)
      else return base.kind.use(it, w)
      return 'light'
    },
    paint(it, b, w, t) {
      const x = R(it.x)
      body(b.ctx, x, it.y)
      const at = x - 9
      if (!it.lit) {
        b.d('#1c1a2c', at, it.y - 23, 11, 11)
        b.d('#4d4a68', at + 2, it.y - 14, 7, 1)
        return
      }
      const flick = w.reduced ? 0 : Math.floor(t * 5) % 3
      b.d('#ed703c', at, it.y - 23, 11, 11)
      b.d('#ffda56', at + 2, it.y - 20 + flick, 7, 8 - flick)
      b.d('#fff9bf', at + 4, it.y - 17 + flick, 3, 5 - flick)
      for (const v of [20, 16]) b.d(ink, at, it.y - v, 11, 1)
      emit(b.ctx, x - 4, it.y - 17, 110, undefined, 1.3)
      emit(b.ctx, x + 1, it.y - 70, 40, '#ffcc87', 0.8)
    },
  },
}

// ---- the lantern of the yard

const lamp = lantern({ id: 'yard-lantern' })

/** Drowned and out of her sight, it hangs about in the lake for a moment, and then stands in the yard again. */
export const yardLantern = {
  ...lamp,
  kind: {
    ...lamp.kind,
    always: true,
    step(it, w, dt) {
      lamp.kind.step(it, w, dt)
      const h = w.hero
      const lost = !it.lit && w.carried !== it && Math.hypot(h.x - it.x, h.y - it.y) > 200
      it.lost = lost ? (it.lost ?? 0) + dt : 0
      if (it.lost > 2) w.begin(it)
    },
  },
}
