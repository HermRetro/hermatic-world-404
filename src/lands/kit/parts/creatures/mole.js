import { startling, mood, since, beat, hasty, pleases, nearest } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided } from './art.js'
import { groundAt } from '../../steer.js'
import { light, grab, drop } from './mouths.js'

const colors = { v: '#6a6285', p: '#443f63', H: '#e79a8b', h: '#bf6f6b' }
export const up = pose(
  [
    '.....KKKKK......',
    '...KKvvvVVKK....',
    '..KvvVVVVVVVK...',
    '..KvVVVVKKVVVK..',
    '.KvVVVVVKwVVvvK.',
    '.KVVVVVVVVvvssRR',
    '.KpVVVVVVvvssKRR',
    '.KpVVVVVVwwsKKK.',
    '.KppVVVVVwwwK...',
    'KHHKpVVVVKHHHK..',
    'KHHHKppVKHHKHHK.',
    'KHKHKpppKHKHKHK.',
  ],
  { foot: 7, colors },
)
const squint = pose(
  [
    '.....KKKKK......',
    '...KKvvvVVKK....',
    '..KvvVVVVVVVK...',
    '..KvVVKHHKVKHHK.',
    '.KvVVKHHHHKHHHK.',
    '.KVVVKHKHKHHKHRR',
    '.KpVVVKpVKKvsKRR',
    '.KpVVVVKVVwwsKK.',
    '.KppVVVVVVwwK...',
    '.KpppVVVVVwK....',
    '.KppppVVVVVK....',
    '.KpppppVVVVK....',
  ],
  { foot: 7, colors },
)
const hill = pose(
  [
    '..........KKKK..........',
    '.....KKKKKRRYYKKK.......',
    '...KKRRYRRBBRRRYRKKK....',
    '..KRRBBRRBBPBBRRBRRRKK..',
    '.KRBBPBBBPPPPBBBPBBBRRK.',
    'KRBPPPPBPPNNPPPBBPPPBBRK',
    'KBPPNNPPPNNNNPPPPNNPPPBK',
  ],
  { foot: 12 },
)

const kind = animal('mole', {
  holds: (it) => it.mood === 'up',
  layer: 1,
  start(it, w) {
    it.places = [[0, 0], ...(it.holes ?? [])].map(([dx, dy]) => {
      const x = it.homeX + dx
      return { x, y: groundAt(w, x, it.homeY + dy) ?? it.homeY + dy }
    })
    it.spot = 0
    it.out = 0
    it.under = null
    mood(it, 'up')
  },
  hear(it, w, call) {
    if (startling.has(call.name)) leave(it, farthest(it, call))
    else if (pleases(it, call.name)) leave(it, closest(it, call))
  },
  step(it, w, dt) {
    moods[it.mood](it, w, dt)
  },
  seat: (it) => [Math.round(it.x), Math.round(it.y - 2 - 11 * it.out)],
  hum: () => 'mole',
  box: (it) =>
    it.out > 0.4 && {
      left: Math.round(it.x) - 6,
      right: Math.round(it.x) + 6,
      top: Math.round(it.y - 3 - 9 * it.out),
      bottom: Math.round(it.y),
      ledge: true,
    },
  paint(it, b, w, t) {
    if (it.out > 0) {
      const draw = it.mood === 'up' && w.lit(it.x, it.y - 8) > 0.55 ? squint : up
      const rows = Math.round(12 * it.out)
      const sniff = !w.reduced && it.out === 1 && Math.sin(t * 5 + it.homeX) > 0.8 ? 1 : 0
      draw(b, it.x, it.y - 3 - sniff, it.dir, it.dye, rows)
      if (rows === 12 && draw === up && blinks(it, t))
        sided(b, it.x, it.y - 3 - sniff, it.dir)(colors.p, 1, -9, 2, 2)
    }
    for (const place of it.places) hill(b, place.x, place.y + 1)
    if (it.mood === 'tunnel' && it.trackY) {
      hill(b, it.trackX, it.trackY + 2)
    }
  },
})

const near = (it, { x, y }, way) => {
  const gap = (p) => Math.hypot(p.x - x, p.y - y) * way
  return it.places.reduce((best, p, i) => (gap(p) < gap(it.places[best]) ? i : best), 0)
}
const closest = (it, spot) => near(it, spot, 1)
const farthest = (it, spot) => near(it, spot, -1)

function leave(it, spot) {
  if (it.mood === 'tunnel' || it.mood === 'dive') return
  it.goal = spot
  mood(it, 'dive')
}

const earth = { spread: 34, vy: -60, count: 10, wide: 9, colors: ['#bf7161', '#603449', '#ffcc87'] }

const moods = {
  up(it, w) {
    const h = w.hero
    it.dir = h.x < it.x ? -1 : 1
    if (it.places.length > 1 && !it.has) {
      if (beat(it, w)) {
        // Whatever is left on one of its hills belongs to the next.
        const find = nearest(
          it,
          w,
          700,
          (other) => other !== it.gift && light(w, other) && it.places.some((p) => on(p, other)),
        )
        if (find) {
          it.find = find
          return leave(
            it,
            it.places.findIndex((p) => on(p, find)),
          )
        }
      }
      if (it.gap < 60 && hasty(h)) return leave(it, farthest(it, h))
      if (w.quiet === 1 && since(it) > 2 && closest(it, h) !== it.spot) return leave(it, closest(it, h))
    }
    if (it.fear > 0.8) leave(it, it.spot)
  },
  dive(it, w, dt) {
    if (it.out === 1) {
      w.puff({ x: it.x, y: it.y - 4, ...earth })
      w.noise('dig', it.x, it.y)
    }
    it.out = Math.max(0, it.out - dt * 6)
    if (it.out > 0) return
    it.from = it.spot
    it.spot = it.goal
    const [a, b] = [it.places[it.from], it.places[it.spot]]
    it.trip = Math.max(0.5, Math.hypot(a.x - b.x, a.y - b.y) / 170)
    // The earth closes over what it carries as well.
    if (it.has) it.has.gone = true
    mood(it, 'tunnel')
  },
  // Out of sight, except for the earth that rises over its back.
  tunnel(it, w) {
    const a = it.places[it.from]
    const b = it.places[it.spot]
    const u = Math.min(1, since(it) / it.trip)
    it.x = a.x + (b.x - a.x) * u
    it.y = a.y + (b.y - a.y) * u
    if (beat(it, w, 6)) {
      it.trackX = it.x
      it.trackY = Math.abs(a.y - b.y) < 90 && a !== b ? groundAt(w, it.x, it.y, 40) : null
    }
    if (u < 1) return
    w.puff({ x: b.x, y: b.y - 4, ...earth })
    w.noise('dig', b.x, b.y)
    if (it.find && on(b, it.find) && light(w, it.find)) grab(w, it, it.find)
    if (it.has) it.has.gone = false
    toss(it, w)
    mood(it, 'rise')
  },
  rise(it, w, dt) {
    it.out = Math.min(1, it.out + dt * 5)
    if (it.out < 1) return
    if (it.has && it.find) {
      it.find = null
      it.goal = (it.spot + 1) % it.places.length
      return mood(it, 'show')
    }
    if (it.has) it.gift = drop(w, it, it.dir * 16)
    mood(it, 'up')
  },
  // It looks at what it has got before it takes it along.
  show(it) {
    if (since(it) > 0.6) mood(it, 'dive')
  },
}

const on = (place, other) => Math.abs(other.x - place.x) < 14 && Math.abs(other.y - place.y) < 14

// Whoever stands on the hill is in for a surprise.
function toss(it, w) {
  const h = w.hero
  if (!h.ground || Math.abs(h.x - it.x) > 12 || Math.abs(h.y - it.y) > 6) return
  h.vy = -450
  h.flung = true
  h.ground = null
}

/**
 * A mole and its hills: its own, and one at every `holes: [[dx, dy], ...]` from there. Running feet and
 * loud noise send it to the hill farthest from them, a tune or her sitting still to the nearest. What is
 * left on one hill it brings up at the next, through any wall. Whoever stands on a hill it comes up under is
 * tossed high.
 */
export const mole = (options = {}) => ({ kind, w: 14, h: 12, shy: 60, ...options })
