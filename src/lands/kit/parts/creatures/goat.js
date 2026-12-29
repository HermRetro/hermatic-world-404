import { mood, since, luck, beat, breath, pleases, startling, nearest } from './being.js'
import { animal, blinks } from './manners.js'
import { footingAt, cast, hull, limb, sided } from './art.js'
import { ink, plum, rose, cream } from '../../../../art/brush.js'
import { bring, stand, walkTo, face, clamber, footing, sees } from '../../steer.js'
import { loose } from './mouths.js'
import { placesOf, placeBy, send, ponder, climb, soar, fold } from './climb.js'

const wool = [cream, '#e6d3bd', '#c5b6b1', '#857d96']

const trunk = cast(28, 18, 14, (d, dye) => {
  hull(
    d,
    [
      [-11, -10, -5],
      [-8, -13, -2],
      [0, -12, -1],
      [7, -13, -2],
      [10, -11, -5],
    ],
    wool,
  )
  // A saddle patch, and long hair under the belly.
  hull(
    d,
    [
      [-6, -13, -7],
      [-2, -12, -5],
      [3, -13, -8],
    ],
    dye.saddle ?? ['#d48a59', '#98544e', '#98544e', '#603449'],
    1,
  )
  d(cream, -3, -13, 4, 1)
  for (let u = -8; u < 8; u += 2) d(wool[u % 4 ? 2 : 3], u, -2, 1, 2 + (u % 3 ? 0 : 1))
})
const headed = (shut, open) =>
  cast(20, 23, 6, (b) => {
    const d = (tone, u, v, w, h) => b(tone, u, v - 3, w, h)
    // Horns first, bent back over the neck.
    for (const [n, tone] of [
      [0, ink],
      [1, '#8b6f80'],
      [2, '#d9c3b0'],
    ]) {
      if (n === 0) {
        d(tone, -1, -16, 5, 4)
        d(tone, -4, -19, 6, 5)
        d(tone, -6, -17, 4, 6)
      } else if (n === 1) {
        d(tone, 0, -15, 3, 3)
        d(tone, -3, -18, 4, 3)
        d(tone, -5, -16, 2, 4)
      } else {
        d(tone, -2, -18, 3, 1)
        d(tone, 1, -16)
        d(tone, -5, -14)
      }
    }
    hull(
      d,
      [
        [0, -11, -4],
        [4, -12, -3],
        [8, -9, -3],
        [11, -8, -3],
      ],
      wool,
      3,
    )
    d(ink, -4, -11, 5, 4)
    d('#c5b6b1', -3, -10, 4, 2)
    d(rose, -2, -9, 2, 1)
    d(ink, 5, shut ? -8 : -9, 3, shut ? 1 : 2)
    if (!shut) d('#ffcc87', 5, -9, 1, 2)
    d('#e79a8b', 11, -7, 1, 2)
    d(ink, 8, open ? -3 : -4, 4, 1)
    if (open) d(wool[2], 7, -2, 4, 1)
    // The beard wags with the jaw.
    const beard = open ? 1 : 0
    d(ink, 5, -3 + beard, 5, 3)
    d(ink, 6, beard, 3, 2)
    d(wool[1], 6, -3 + beard, 3, 3)
    d(wool[2], 7, beard, 1, 1)
  })
const heads = [headed(false, false), headed(true, false), headed(false, true)]
const nods = {
  stand: [9, -9],
  walk: [10, -8],
  climb: [10, -9],
  leap: [11, -8],
  nap: [10, 1],
  lean: [11, -4],
  eat: [11, 2],
  full: [9, -9],
}

const kind = animal('goat', {
  layer: 2,
  start(it, w) {
    it.places = placesOf(it, w)
    it.spot = it.bound = it.sunk = 0
    it.halted = it.jump = null
    it.rested = false
    it.goal = it.homeX
    it.pace = it.gait = 0
    it.solid = false
    it.meal = null
    it.butt = it.faced = 0
    mood(it, 'stand')
  },
  // By day it sleeps where it pleases, at its hours wherever it is.
  dozes(it, w, dt) {
    if (it.mood !== 'nap') mood(it, 'nap')
    bring(w, it, () => stand(w, it, dt))
    fold(it, w, true)
  },
  box(it, w) {
    if (it.mood === 'leap') return null
    const h = w.hero
    const left = Math.round(it.x) - 10
    const top = Math.round(it.y) - it.h + it.sunk
    const inside = h && h.x + 9 > left && h.x - 9 < left + 20 && h.y > top + 1 && h.y - 34 < it.y
    if (!inside) it.solid = true
    return { left, right: left + 20, top, bottom: Math.round(it.y), ledge: !it.solid }
  },
  hum: () => 'goat',
  hear(it, w, { name, x, y }) {
    if (it.mood === 'nap' && startling.has(name)) {
      it.rested = true
      mood(it, 'stand')
    }
    if (it.mood === 'eat' || it.mood === 'leap' || (name !== 'bell' && !pleases(it, name))) return
    w.noise('goat', it.x, it.y)
    if (it.places.length > 1) return send(it, placeBy(it, x, y))
    it.goal = x
    mood(it, 'walk')
  },
  step(it, w, dt) {
    it.pace = 0
    if (it.mood === 'leap') return soar(it, w)
    if (!it.under) {
      bring(w, it, () => stand(w, it, dt))
      return
    }
    it.under = footing(w, it)
    if (!it.under) return
    if (it.butt > 0) it.butt -= dt
    fold(it, w, it.mood === 'nap')
    moods[it.mood](it, w, dt)
    it.gait += it.pace * dt
  },
  // Pushing helps nothing. It leans on her, and a goat has more patience than she.
  push(it, w, h, input) {
    const side = Math.sign(h.x - it.x)
    const pushing = (side < 0 ? input.right : input.left) && h.ground && h.ground !== it
    const close = Math.abs(h.x - it.x) < 20 && Math.abs(h.y - it.y) < 12
    if (!pushing || !close || busy.has(it.mood)) {
      if (!close || !pushing) it.pressed = 0
      return
    }
    it.pressed = (it.pressed ?? 0) + 1
    it.dir = side
    if (it.pressed < 40) return
    it.pressed = 0
    it.butt = 0.35
    h.vx = side * 170
    h.vy = -110
    h.ground = null
    h.aloft = true
    w.noise('goat', it.x, it.y)
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    const { sunk } = it
    const lies = sunk > 3
    const bob = it.pace && !w.reduced ? Math.round(Math.abs(Math.sin(it.gait * 0.24))) : -sunk
    const chest = it.pace ? 0 : breath(it, w, t, lies ? 1 : 1.7)
    if (lies) lying(d)
    else legs(d, it, [-7, 7], '#857d96', 1.8)
    const flick = !w.reduced && Math.sin(t * 9) * Math.sin(t * 0.7 + it.homeX) > 0.5 ? 2 : 0
    limb(d, wool[1], -12, -16 - bob, -14, -18 - bob - flick, 2, 1)
    trunk(b, x, y - 5 - bob - chest, dir, it.dye)
    if (!lies) legs(d, it, [-9, 5], '#c5b6b1', 0)
    const leaning = it.butt > 0 || it.pressed > 6
    const [u, v] = nods[leaning ? 'lean' : it.mood]
    const chews =
      !lies && (it.mood === 'full' || it.mood === 'eat' || Math.sin(t * 0.6 + it.homeX) > 0.2)
    const jaw = chews && !w.reduced && Math.floor(t * 5) % 2 ? 2 : 0
    const kick = it.butt > 0 ? 4 : 0
    // Neck, bell and head.
    const hx = u + kick
    const hy = lies ? -5 : -5 + v - bob + (it.mood === 'eat' ? footingAt(it, hx + 8) - 2 : 0)
    limb(d, wool[1], 5, -15 - bob, hx - 1, hy - 6, 5, 1)
    d(wool[0], 5, -16 - bob, 3, 1)
    d(ink, 7, -10 - bob, 5, 5)
    d('#e9a35e', 8, -9 - bob, 3, 3)
    d(cream, 8, -9 - bob, 2)
    d(ink, 9, -7 - bob)
    d(rose, 6, -12 - bob, 5, 1)
    // Whoever steps on it is looked at with one eye.
    const shut = lies ? w.hero.ground !== it && !it.awe : blinks(it, t)
    heads[shut ? 1 : jaw](b, x + dir * hx, y + hy + 3 - (lies ? chest : 0), dir, it.dye)
    if (shut && lies) snore(b, x + dir * (hx + 14), y + hy - 6, t, w)
  },
})

// Folded away like a deck chair.
function lying(d) {
  for (const u of [-10, 4]) {
    d(ink, u - 1, -5, 11, 5)
    d(u < 0 ? '#c5b6b1' : '#e6d3bd', u, -4, 8, 2)
    d(ink, u + 7, -3, 3, 2)
  }
}

// One bubble, as large as its dream, and then the next.
function snore(b, x, y, t, w) {
  const u = w.reduced ? 0.6 : (t * 0.42) % 1
  const r = u > 0.93 ? 0 : 1 + Math.round(u * 4)
  if (!r) return
  b.disk('#a5d8d8', x, y, r)
  b.disk('#30546a', x, y, r - 1)
  b.d(cream, x - 1, y - r + 1, 1, 1)
}

function legs(d, it, at, tone, late) {
  if (it.mood === 'leap') {
    // Fore legs tucked up, hind legs still where it came from.
    for (const u of at) {
      const back = u < 0
      limb(d, tone, u, -8, u + (back ? -5 : 4), back ? -3 : -7, 2, 1)
    }
    return
  }
  for (const [n, u] of at.entries()) {
    const a = it.gait * 0.24 + n * 2.7 + late
    const foot = Math.round(u + (it.pace ? Math.sin(a) * 3 : 0))
    const lift = (it.pace ? Math.max(0, Math.round(Math.cos(a) * 2)) : 0) - footingAt(it, foot)
    limb(d, tone, u, -9, foot, -4 - lift, 2, 1)
    d(ink, foot - 1, -2 - lift, 4, 2)
    d(plum, foot, -2 - lift, 2, 1)
  }
}

const busy = new Set(['walk', 'eat', 'climb', 'leap', 'nap'])

const food = (it, w, other) =>
  loose(w, other) && (other.edible ?? it.eats.includes(other.what)) && Math.abs(other.y - it.y) < 90

// What stands in the way it climbs, three squares high if it must.
function go(it, w, x, speed, dt, stop) {
  it.pace = speed
  const there = bring(w, it, () => walkTo(w, it, x, speed, dt, stop, 60))
  if (there === true) return true
  if (there === 'wall' || it.stopped === 'wall') return !clamber(w, it, it.dir, 50)
  return !!it.stopped
}

const moods = {
  stand(it, w) {
    if (w.quiet === 1 || Math.abs(w.hero.vx) > 20) {
      if (it.gap < 120 && beat(it, w)) face(it, w.hero.x)
    } else if (it.clock - it.faced > 5) {
      if (luck(it) < 0.4) it.dir = -it.dir
      it.faced = it.clock
    }
    if (!smell(it, w)) ponder(it, w)
  },
  // Not everybody would lie down there.
  nap(it, w) {
    if (smell(it, w)) return
    if (it.fear < 0.6 && (since(it) < it.stays * 2 || w.load(it) > 0)) return
    it.rested = true
    mood(it, 'stand')
  },
  climb,
  walk(it, w, dt) {
    if (smell(it, w)) return
    if (!go(it, w, it.goal, 62, dt, 24)) return
    it.pace = 0
    mood(it, it.fed ? 'full' : 'stand')
  },
  eat(it, w, dt) {
    const { meal } = it
    if (!meal || !loose(w, meal)) {
      it.meal = null
      return mood(it, 'stand')
    }
    // On a bough that hangs steeply its meal lies as much lower as it lies farther out.
    if (Math.abs(meal.x - it.x) > 19 || Math.abs(meal.y - it.y) > 20) {
      it.moodAt = it.clock
      if (go(it, w, meal.x, 70, dt, 16) && Math.abs(meal.x - it.x) > 22) {
        // Out of reach. It will not think of it again.
        it.refused = meal
        it.meal = null
        mood(it, 'stand')
      }
      return
    }
    it.pace = 0
    face(it, meal.x)
    if (w.ticks % 40 === 0) {
      w.noise('chew', it.x, it.y)
      w.puff({ x: meal.x, y: meal.y - 4, count: 4, colors: ['#fff5d9', '#c5b6b1'] })
    }
    if (since(it) < 1.8) return
    // Gone, until it comes back to where it belongs.
    meal.broken = true
    it.meal = null
    it.fed = true
    if (it.sets) w.set(it.land, it.sets, true)
    w.noise('goat', it.x, it.y)
    mood(it, 'full')
  },
  full(it, w) {
    if (!smell(it, w) && it.path) ponder(it, w)
  },
}

function smell(it, w) {
  if (!beat(it, w)) return false
  const near = (other) => other !== it.refused && food(it, w, other)
  const meal = nearest(it, w, it.keen, near)
  if (!meal || !sees(w, it.x, it.y - 10, meal.x, meal.y - 6)) return false
  it.meal = meal
  mood(it, 'eat')
  return true
}

/**
 * A goat. It stands where it likes, best of all in a doorway, and whoever pushes is pushed back. It walks
 * to anything edible within `keen` pixels that it can see: loads named in `eats`, or any with
 * `edible: true`. It climbs three squares to get there, stays where it has eaten, and can turn on a
 * signal `sets`. A bell or a tune calls it as well. Its back is a step for her, one square high.
 *
 *     goat({ path: [[80, -64], { on: 'chimney', sleeps: true }, [320, -176]], stays: 6 })
 *
 * With a `path` it climbs from place to place and back again, always in sight, and stays about `stays`
 * seconds at each. A place is `[dx, dy]`, `{ at: [dx, dy] }` or `{ on: 'id of a thing' }`, which may move;
 * with `sleeps` it lies down there, however narrow it is, and `face` says where it looks. It never leaves
 * with somebody on its back, and a bell brings it to the place of its way that is nearest to the bell.
 */
export const goat = (options = {}) => ({
  kind,
  w: 20,
  h: 17,
  weight: 1,
  keen: 230,
  stays: 5,
  eats: ['loaf', 'paper', 'letter', 'page', 'book'],
  ...options,
})
