import { emit } from '../../../../lighting/lights.js'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { mood, since, beat, kin, pleases } from './being.js'
import { animal } from './manners.js'
import { sided } from './art.js'

// Moths and fireflies move as one loose cloud. Where the middle of the cloud is
// decides everything; the single wings are only drawn round it.
function drift(it, x, y, speed, dt) {
  const dx = x - it.x
  const dy = y - it.y
  const far = Math.hypot(dx, dy)
  if (far < 1) return true
  const step = Math.min(far, Math.min(speed, 14 + (far * speed) / 50) * dt)
  it.x += (dx / far) * step
  it.y += (dy / far) * step
  return far < 12
}

// While the cloud hangs over its goal, the signal it `sets` is on.
function tell(it, w) {
  if (!it.sets) return
  const [dx, dy] = it.at ?? [0, 0]
  const there = Math.hypot(it.homeX + dx - it.x, it.homeY + dy - it.y) < 30
  if (there !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, there)
}

const home = (it) => {
  const [dx, dy] = it.shows ?? [0, 0]
  return [it.homeX + dx, it.homeY + dy]
}

const moth = animal('moths', {
  leave: (it, w) => it.sets && w.set(it.land, it.sets, false),
  layer: 4,
  // They go where the light in her hands goes.
  follows: (it, w) => {
    const { goal } = it
    return !!goal && w.gear.lights().some((one) => Math.hypot(one.x - goal.x, one.y - goal.y) < 30)
  },
  shifted: (it, w, dx) => (it.goal = { x: it.goal.x + dx, y: it.goal.y }),
  start(it) {
    it.open = 1
    it.goal = null
    mood(it, 'rest')
  },
  step(it, w, dt) {
    if (beat(it, w)) it.goal = brightest(it, w)
    const bat = beat(it, w) && kin(it, w, 'bats', 90)
    if (bat && bat.mood === 'fly') it.fear = 1
    const { goal } = it
    if (goal && it.fear < 0.5) {
      mood(it, 'dance')
      drift(it, goal.x, goal.y, 88, dt)
    } else {
      const [x, y] = home(it)
      if (drift(it, x, y, 60, dt)) mood(it, 'rest')
    }
    const spread = it.mood === 'rest' && it.fear < 0.2 ? 0 : 1
    it.open += Math.max(-dt * 0.8, Math.min(dt * 1.6, spread - it.open))
    tell(it, w)
  },
  paint(it, b, w, t) {
    const pace = w.reduced ? 0.5 : 2.1
    for (let n = 0; n < it.count; n++) {
      const a = n * 2.4
      const ring = 7 + (n % 5) * 5
      // At rest they lie flat over what they found, in the shape of a moth.
      const u = ((n * 5) % 13) - 6
      const v = (((n * 3) % 7) - 3) * (1 + Math.abs(u) * 0.24)
      const x = u * 1.7 * (1 - it.open) + Math.cos(t * pace * (1 + (n % 3) * 0.2) + a) * ring * it.open
      const y = v * (1 - it.open) + Math.sin(t * pace * 1.3 + a * 1.7) * ring * 0.8 * it.open
      const d = sided(b, it.x + x, it.y + y, 1)
      const shut = it.open > 0.3 && !w.reduced && Math.floor(t * 12 + n) % 2
      const pale = it.dye?.Y ?? (n % 3 ? '#c5b6b1' : '#ffcc87')
      d('#11172f', -1, -1, 3, 4)
      if (shut) d(pale, 0, -2, 1, 3)
      else {
        d(it.dye?.R ?? '#a97a78', -3, -1, 7, 2)
        d(pale, -3, -2, 2, 2)
        d(pale, 2, -2, 2, 2)
        d('#603449', 0, -1, 1, 3)
      }
    }
  },
})

// The strongest lamp they can see from where they are.
function brightest(it, w) {
  let best = null
  let most = 0
  for (const light of w.lights) {
    if (light.by === 'fireflies') continue
    const far = Math.hypot(light.x - it.x, light.y - it.y)
    if (far > it.keen) continue
    const pull = light.radius * (1.2 - far / it.keen)
    if (pull <= most) continue
    most = pull
    best = light
  }
  return best && { x: best.x, y: best.y - 4 }
}

/**
 * Moths. The cloud flies to the strongest light within `keen` pixels, so whoever carries a lantern
 * leads them. Without one they lie flat over what they have found: `shows: [dx, dy]`, a hole or a
 * hidden door. `sets` names a signal that is on while they are at `at: [dx, dy]`. `count` of them.
 */
export const moths = (options = {}) => ({
  kind: moth,
  free: true,
  w: 40,
  h: 20,
  count: 14,
  keen: 230,
  ...options,
})

const firefly = animal('fireflies', {
  leave: (it, w) => it.sets && w.set(it.land, it.sets, false),
  layer: 4,
  follows: (it) => it.mood === 'follow',
  start(it) {
    it.glow = 1
    it.goal = null
    mood(it, 'home')
  },
  hear(it, w, { name, x, y }) {
    if (!pleases(it, name)) return
    it.goal = { x, y: y - 16 }
    it.fear = 0
    mood(it, 'heed')
  },
  step(it, w, dt) {
    const h = w.hero
    // Whoever sits still for a while has company for the way.
    if (it.mood !== 'follow' && w.quiet === 1 && it.gap < 150) mood(it, 'follow')
    if (it.fear > 0.8 && it.mood !== 'follow') mood(it, 'home')
    if (beat(it, w) && kin(it, w, 'bats', 90)?.mood === 'fly') {
      it.fear = 1
      mood(it, 'home')
    }
    const { goal } = it
    if (it.mood === 'follow') {
      drift(it, h.x - h.dir * 14, h.y - 30, 210, dt)
      if (w.quiet === 1) it.moodAt = it.clock
      if (since(it) > it.stays) mood(it, 'home')
    } else if (it.mood === 'heed') {
      if (drift(it, goal.x, goal.y, 90, dt) && since(it) > 8) mood(it, 'home')
    } else drift(it, ...home(it), 50, dt)
    const bright = it.fear > 0.3 && it.mood !== 'follow' ? 0.15 : 1
    it.glow += Math.max(-dt * 3, Math.min(dt, bright - it.glow))
    tell(it, w)
  },
  light: (it) => it.glow > 0.4 && { x: it.x, y: it.y, radius: it.shine * it.glow, by: 'fireflies' },
  paint(it, b, w, t) {
    const pace = w.reduced ? 0.25 : 0.8
    for (let n = 0; n < it.count; n++) {
      const a = n * 5.1
      const x = it.x + Math.sin(a + t * pace * (1 + (n % 3) * 0.3)) * (8 + (n % 4) * 6)
      const y = it.y + Math.sin(a * 2.3 + t * pace * 1.4) * (5 + (n % 5) * 3)
      // Each one breathes light in its own time, slowly.
      const lit = it.glow > 0.4 && Math.sin(t * 1.6 + n * 1.9) > -0.55
      const d = sided(b, x, y, 1)
      if (lit) {
        d((it.dye?.G ?? '#efa855') + '55', -2, -1, 5, 3)
        d((it.dye?.G ?? '#efa855') + '55', -1, -2, 3, 5)
      }
      d('#11172f', 0, -1, 1, 1)
      d(lit ? (it.dye?.C ?? '#fff3bb') : '#857d5a', 0, 0, 1, lit ? 2 : 1)
    }
    if (it.glow > 0.2) emit(b.ctx, it.x, it.y, it.shine * it.glow, it.color, 0.62 * it.glow)
  },
})

/**
 * Fireflies. A living lamp of radius `shine`. They come to a tune, go dark at running feet and noise,
 * and whoever sits still beside them gets their company for `stays` seconds of walking. At home they
 * hover at `shows: [dx, dy]`. `sets` names a signal that is on while they are at `at: [dx, dy]`.
 */
export const fireflies = (options = {}) => ({
  kind: firefly,
  free: true,
  w: 40,
  h: 24,
  count: 12,
  shine: 62,
  stays: 14,
  color: gold,
  shy: 52,
  ...options,
})
