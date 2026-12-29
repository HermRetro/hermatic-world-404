import { wings } from '../../kit/parts/creatures/wings.js'

// Swallows that like a quiet place. When she has stood still long enough on ground that flies, one of them
// comes and sits down at the end where nobody is, then another. Each weighs a quarter of what she weighs, and
// at every landing of hers all of them fly up.
const trust = 3
const next = 1
const { swallow } = wings
const R = Math.round
const S = Math.sin

/** Where the bird `n` of so many sits, seen from the middle of what carries them. */
const seat = (it, n) => it.side * (it.host.w / 2 - 7 - n * 13)

/** Where it flies while it waits: round and round over her head, each on its own way. */
function round(it, n, t) {
  const { x, y } = it.centre
  const a = t * (1.5 + 0.17 * n) + n * 1.7
  return [x + 92 * S(a) + 22 * S(a * 0.6 + n), y - 92 + 26 * S(a * 1.7 + n) - 9 * n]
}

const kind = {
  always: true,
  layer: 4,
  start(it) {
    it.birds = Array.from({ length: it.n }, () => ({ u: 0, sits: false, dir: 1, x: null, y: null }))
    Object.assign(it, { calm: 0, side: -1, wings: swallow, clock: 0, stood: false, centre: null })
    const host = it.land.things.find((one) => one.name === it.on)
    Object.defineProperty(it, 'host', { value: host, configurable: true })
  },
  step(it, w, dt) {
    const { host, birds } = it
    const h = w.hero
    it.clock += dt
    const on = w.rests(h.ground, host)
    const flies = host.mode === 'flies' && host.y < it.land.top + it.deepest * 16
    // Down again from a hop, or just come: up they go.
    if (on && !it.stood) scare(it, w)
    it.stood = on
    // Nobody sits down beside something that flaps.
    const calm = on && flies && w.gear.tools.umbrella.open < 0.1
    it.calm = calm ? it.calm + dt : 0
    if (!flies || !it.calm) scare(it, w)
    if (on) {
      const off = h.x - host.x
      // Where she is not. While somebody sits there already they stay on their side.
      if (Math.abs(off) > 4 && !birds.some((one) => one.sits)) it.side = -Math.sign(off)
      it.centre = { x: host.x, y: host.y - 16 }
    }
    it.x = host.x
    it.y = host.y - 16
    for (const [n, one] of birds.entries()) {
      const comes = flies && it.calm > trust + n * next - 0.45
      if (!comes && one.sits) leave(one, host)
      one.u = Math.max(0, Math.min(1, one.u + (comes ? dt / 0.45 : -dt / 0.7)))
      if (one.u === 1 && !one.sits) {
        one.sits = true
        one.weight = it.weighs
        host.riders.add(one)
        w.noise('swallow', host.x + seat(it, n), host.y - 20)
      }
      if (one.sits) one.x = host.x + seat(it, n)
    }
    it.there = Math.max(0, Math.min(1, (it.there ?? 0) + (flies && on ? dt : -dt / 2.5)))
  },
  hear(it, w, call) {
    if (it.host.mode === 'flies' && (call.name === 'whistle' || call.name === 'gust')) scare(it, w)
  },
  paint(it, b, w, t) {
    if (!it.there || !it.centre) return
    for (const [n, one] of it.birds.entries()) {
      const sat = [it.host.x + seat(it, n), it.host.y - 16]
      if (one.sits) {
        swallow.draw(
          it,
          b,
          w,
          n,
          R(sat[0]),
          R(sat[1]),
          -it.side,
          S(t * 3 + n * 2) > 0.93 ? 'peck' : 'sit',
        )
        continue
      }
      const [x, y] = round(it, n, t)
      const [X] = round(it, n, t + 0.05)
      // They come out of the sky and go back into it.
      const far = (1 - it.there) ** 2 * 420
      const u = one.u * one.u * (3 - 2 * one.u)
      const at = [x + (sat[0] - x) * u + far * (n % 2 ? 1 : -1), y + (sat[1] - 4 - y) * u - far * 0.7]
      swallow.draw(it, b, w, n, R(at[0]), R(at[1]), X > x ? 1 : -1, 'fly')
    }
  },
}

function leave(one, host) {
  one.sits = false
  host.riders.delete(one)
}
function scare(it, w) {
  it.calm = 0
  if (!it.birds.some((one) => one.sits)) return
  for (const one of it.birds) leave(one, it.host)
  w.noise('wings', it.host.x, it.host.y - 30)
}

/** `n` swallows for the slab `on`. They hunt only above the row `deepest` of the land. */
export const company = (options) => ({
  kind,
  id: 'company',
  era: 'now',
  free: true,
  n: 4,
  weighs: 0.25,
  deepest: 50,
  w: 16,
  h: 16,
  ...options,
})
