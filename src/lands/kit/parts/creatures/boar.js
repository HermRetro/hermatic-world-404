import { mood, since, luck, beat, breath, pleases, hasty, startling } from './being.js'
import { animal, blinks } from './manners.js'
import { cast, hull, limb, sided } from './art.js'
import { ink, plum, rose, peach, cream } from '../../../../art/brush.js'
import { bring, heave, stand, stride, walkTo, face, footing } from '../../steer.js'
import { shove } from '../../boxes.js'

const hide = ['#d48a59', '#98544e', '#6d3746', '#3b2743']
const mane = ['#603449', '#472a3c', '#3b2743', '#2b2040']

// Body and head are separate, so that it can root, listen, charge and snore.
const trunk = cast(40, 24, 24, (d) => {
  hull(
    d,
    [
      [-20, -12, -6],
      [-17, -16, -4],
      [-9, -18, -2],
      [1, -20, -2],
      [9, -21, -3],
      [14, -18, -6],
    ],
    hide,
  )
  // The mane stands up along its back and is darker than the rest.
  for (let u = -14; u < 13; u++) {
    const top = -18 - Math.round(3 * Math.sin(((u + 14) / 27) * 2.4))
    d(ink, u, top - (u % 3 ? 1 : 3), 1, 3)
    d(mane[0], u, top, 1, u % 4 ? 3 : 5)
    if (u % 3 === 0) d(rose, u, top - 1)
  }
  for (const [u, v] of [
    [-13, -9],
    [-10, -8],
    [-3, -11],
    [-1, -10],
    [4, -8],
  ])
    d(hide[3], u, v, 2, 1)
  d(hide[0], -17, -12, 2, 1)
})

const skull = (shut) =>
  cast(24, 20, 4, (d) => {
    hull(
      d,
      [
        [-3, -10, -6],
        [0, -14, -3],
        [4, -15, -1],
        [8, -12, -1],
        [13, -9, -1],
        [17, -8, -1],
      ],
      hide,
      2,
    )
    // Ear, eye, snout and the tusk nobody is ever going to meet.
    d(ink, -1, -19, 6, 7)
    d(hide[1], 0, -18, 4, 5)
    d(hide[2], 1, -15, 2, 2)
    d(rose, 0, -18, 3, 1)
    d(ink, 7, -9, shut ? 4 : 2, shut ? 1 : 3)
    if (!shut) d(cream, 8, -9)
    d(ink, 15, -9, 4, 9)
    d('#e79a8b', 16, -8, 2, 7)
    d(rose, 16, -4, 2, 3)
    d(ink, 17, -6, 1, 2)
    d(ink, 9, -5, 5, 5)
    d('#fff5d9', 10, -4, 3, 1)
    d('#fff5d9', 12, -6, 1, 2)
    d(ink, 12, -7)
  })
const heads = [skull(false), skull(true)]

// Where the head hangs in each mood, from its foot.
const nods = { root: [13, 2], sleep: [12, 2], turn: [14, -7], charge: [15, -1], dazed: [12, -2] }

const kind = animal('boar', {
  layer: 2,
  start(it) {
    it.goal = it.homeX
    it.pace = it.gait = 0
    it.solid = false
    it.sunk = it.sleeps ? 4 : 0
    it.wait = 1
    mood(it, it.sleeps ? 'sleep' : 'root')
  },
  // Its back carries her and whatever else. Its sides give way while she is inside of them.
  box(it, w) {
    const h = w.hero
    const top = Math.round(it.y) - it.h + it.sunk
    const left = Math.round(it.x) - it.w / 2
    const right = left + it.w
    const inside = h.x + 9 > left && h.x - 9 < right && h.y > top + 1 && h.y - 34 < it.y
    if (it.mood === 'charge' || (inside && !it.solid)) it.solid = false
    else it.solid = true
    return { left, right, top, bottom: Math.round(it.y), ledge: !it.solid }
  },
  hum: (it) => (it.mood === 'sleep' ? 'snore' : null),
  hear(it, w, { name, x }) {
    if (pleases(it, name)) return lull(it)
    if (it.mood === 'charge' || name.startsWith('tune:') || soft.has(name)) return
    if (it.mood === 'sleep' && !startling.has(name)) return
    alarm(it, w, x)
  },
  step(it, w, dt) {
    if (!it.under) {
      bring(w, it, () => stand(w, it, dt))
      return
    }
    it.under = footing(w, it)
    it.pace = 0
    settle(it, w)
    moods[it.mood](it, w, dt)
    it.gait += it.pace * it.dir * dt
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const asleep = it.mood === 'sleep'
    const { sunk } = it
    const bob = it.pace && !w.reduced ? Math.round(Math.abs(Math.sin(it.gait * 0.16))) : 0
    const chest = asleep || !it.pace ? breath(it, w, t, asleep ? 1.1 : 1.9) : 0
    const d = sided(b, x, y, dir)
    if (!asleep) legs(d, it, [-11, 9], '#3b2743', 1.9)
    const back = y - bob + sunk - (asleep ? 0 : 2)
    limb(
      d,
      ink,
      -20,
      -15 + sunk - bob,
      -23,
      -10 + sunk + (w.reduced ? 0 : Math.round(Math.sin(t * 5))),
      1,
    )
    trunk(b, x, back - chest, dir, it.dye)
    if (!asleep) legs(d, it, [-14, 6], '#6d3746', 0)
    else {
      d(ink, -12, -3, 12, 3)
      d('#6d3746', -11, -3, 10, 2)
      d(ink, 2, -3, 12, 3)
      d('#98544e', 3, -3, 10, 2)
    }
    const [u, v] = nods[it.mood]
    const root =
      it.mood === 'root' && !it.pace && !w.reduced
        ? Math.round(Math.sin(t * 7) * Math.max(0, Math.sin(t * 0.8)))
        : 0
    const shake = it.mood === 'dazed' && !w.reduced ? Math.round(Math.sin(it.clock * 13) * 1.5) : 0
    const lift = it.mood === 'root' && (it.pace || Math.sin(t * 0.5 + it.homeX) > 0.3) ? -6 : 0
    const draw = heads[asleep || it.mood === 'dazed' || blinks(it, t) ? 1 : 0]
    draw(
      b,
      x + dir * (u + root + shake),
      y - (asleep ? 0 : 1) + v + lift - bob - (asleep ? chest : 0),
      dir,
      it.dye,
    )
    if (asleep) snore(b, x + dir * 30, y - 14, t, w)
    if (it.mood === 'dazed') stars(b, x + dir * 18, y - 30, w.reduced ? 0 : it.clock)
    // It scrapes the ground before it runs, so nobody is taken by surprise.
    if (it.mood === 'turn' && !w.reduced && w.ticks % 20 === 0) scrape(it, w)
  },
})

const soft = new Set(['gust', 'croak', 'hoot', 'rustle', 'creak', 'silence'])

function legs(d, it, at, tone, late) {
  for (const [n, u] of at.entries()) {
    const swing = it.pace ? Math.sin(it.gait * 0.16 + n * 2.6 + late) : 0
    const foot = Math.round(u + swing * 4)
    const lift = it.pace ? Math.max(0, Math.round(Math.cos(it.gait * 0.16 + n * 2.6 + late) * 2)) : 0
    limb(d, tone, u, -8, foot, -4 - lift, 3, 1)
    if (!late) limb(d, '#98544e', u, -8, foot, -4 - lift, 1)
    d(ink, foot - 1, -2 - lift, 5, 2)
    d(plum, foot, -2 - lift, 3, 1)
  }
}

function scrape(it, w) {
  w.puff({ x: it.x - it.dir * 6, y: it.y - 1, vx: -it.dir * 50, vy: -24, count: 3, wide: 3 })
}

// Three letters of sleep, each a little larger than the last.
function snore(b, x, y, t, w) {
  for (let n = 0; n < 2; n++) {
    const u = w.reduced ? 0.3 + n * 0.35 : (t * 0.35 + n / 2) % 1
    const big = u > 0.45 ? 4 : 3
    const px = Math.round(x + u * 7)
    const py = Math.round(y - u * 15)
    b.d('#8993ae', px, py, big, 1)
    for (let i = 1; i < big - 1; i++) b.d('#8993ae', px + big - 1 - i, py + i)
    b.d('#8993ae', px, py + big - 1, big, 1)
  }
}

function stars(b, x, y, t) {
  for (let n = 0; n < 3; n++) {
    const a = t * 4 + n * 2.1
    const u = Math.round(x + Math.cos(a) * 9)
    const v = Math.round(y + Math.sin(a) * 2)
    b.d(peach, u - 1, v, 3, 1)
    b.d(peach, u, v - 1, 1, 3)
    b.d(cream, u, v)
  }
}

// It lies down and gets up slowly enough for whoever is on its back.
function settle(it, w) {
  const way = Math.sign((it.mood === 'sleep' ? 4 : 0) - it.sunk)
  if (way && w.ticks % 5 === 0 && heave(w, it, -way)) it.sunk += way
}

function lull(it) {
  mood(it, 'sleep')
  it.fear = 0
}

function alarm(it, w, x) {
  if (it.mood === 'turn') return
  face(it, x)
  it.goal = x
  w.noise('growl', it.x, it.y)
  mood(it, 'turn')
}

/** The fire that is too near its nose, if there is one. */
const hottest = (it, w) =>
  w.lights.find(
    (light) => light.hot && Math.hypot(light.x - it.x, light.y - it.y + 10) < 14 + light.radius * 0.55,
  )

const moods = {
  root(it, w, dt) {
    const h = w.hero
    if (it.gap < it.shy && hasty(h) && it.fear > 0.3) return alarm(it, w, h.x)
    // Fire is the one thing it backs away from.
    if (beat(it, w)) it.flame = hottest(it, w)
    if (it.flame) {
      it.pace = -50
      face(it, it.flame.x)
      bring(w, it, () => stride(w, it, -it.dir * 50 * dt, 18))
      it.goal = it.x
      return
    }
    if (since(it) < it.wait) return
    if (Math.abs(it.goal - it.x) > 4) {
      it.pace = 28
      const there = bring(w, it, () => walkTo(w, it, it.goal, 28, dt, 4, 18))
      if (there !== true && there !== 'wall' && !it.stopped) return
    }
    it.pace = 0
    it.wait = 2 + luck(it) * 4
    it.goal = it.homeX + (luck(it) - 0.5) * 2 * it.range
    it.moodAt = it.clock
  },
  sleep() {},
  turn(it) {
    if (since(it) > 0.75) mood(it, 'charge')
  },
  charge(it, w, dt) {
    it.pace = 215
    const dx = it.dir * 215 * dt
    const hit = plough(it, w, dx) || bring(w, it, () => stride(w, it, dx, 18))
    bump(it, w)
    if (w.ticks % 9 === 0)
      w.puff({ x: it.x - it.dir * 14, y: it.y - 1, count: 2, wide: 5, vx: -it.dir * 20 })
    if (w.ticks % 26 === 0) w.noise('steps', it.x, it.y)
    if (hit === 'wall') {
      it.vx = it.dir * 215
      w.call('thud', it.x + it.dir * (it.w / 2), it.y - 8, it, 260)
      it.vx = 0
      w.puff({ x: it.x + it.dir * 20, y: it.y - 12, count: 9, tall: 8, spread: 40 })
      it.goal = it.homeX
      return mood(it, 'dazed')
    }
    const past = (it.x - it.goal) * it.dir > 46
    if (!hit && !past && since(it) < 4) return
    it.goal = it.homeX
    it.wait = 1.5
    mood(it, 'root')
  },
  dazed(it) {
    if (since(it) > 1.9) mood(it, 'root')
  },
}

// Whatever lies loose goes before it. True, or rather 'wall', when it will go no further.
function plough(it, w, dx) {
  const front = it.x + it.dir * (it.w / 2)
  for (const other of w.awake) {
    if (other.what === undefined || other === w.carried || other.broken || other.under === it) continue
    if (other.y < it.y - 18 || other.y - other.h > it.y - 2) continue
    const gap = (other.x - front) * it.dir - other.w / 2
    if (gap > 1 + Math.abs(dx) || gap < -other.w) continue
    const { x } = other
    const { hitX } = shove(w, other, dx, 0)
    const to = other.x
    other.x = x
    if (hitX || !w.glide(other, to, other.y)) return 'wall'
    other.vx = it.dir * 120
  }
  return null
}

// Nobody is hurt: she goes over its back like a sack of wheat.
function bump(it, w) {
  const h = w.hero
  if (h.ground === it || h.ride || Math.abs(h.x - it.x - it.dir * 14) > 16) return
  if (h.y < it.y - 18 || h.y - 30 > it.y || h.vy < -100) return
  h.hold = null
  h.vy = -330
  h.vx = -it.dir * 90
  h.flung = h.aloft = true
  h.ground = null
  w.noise('spring', h.x, h.y)
}

/**
 * A boar. It charges at any noise, or at her when she runs past, ploughs loads along before it, breaks
 * `cracked` walls it runs into and throws her over its back. It backs away from fire, and a lullaby
 * (`tune`) sends it to sleep until something is loud; `sleeps: true` lets it begin that way. She can stand
 * on it at any time. It weighs three of her. `range` is how far it strolls.
 */
export const boar = (options = {}) => ({
  kind,
  w: 34,
  h: 21,
  weight: 3,
  range: 50,
  shy: 76,
  tune: 'lullaby',
  ...options,
})
