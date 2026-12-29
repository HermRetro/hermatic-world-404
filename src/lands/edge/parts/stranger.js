import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { toward } from '../../kit/numbers.js'
import { drawStranger } from '../look/stranger.js'
import { ropeAt } from './ropes.js'
import { helped, hung, needed, places } from './stones.js'

// He hangs a bridge from the far end towards here, and takes every chalk stone for it that somebody has laid
// down where he comes by: on the Shelf, at the end of the road, on the island. He weighs nothing and walks
// on the rope. What he has lifted is his for good, whether she waits until it hangs or not.
const pace = 92
const near = 20
// Half of what one sees, and a little more.
const [aside, above] = [345, 200]
const forgets = 760
const R = Math.round

// Where he comes by, in squares of the land: from, to, and the rows between which a floor counts.
const zones = {
  shelf: [47, 112, 80, 92],
  road: [80, 97, 30, 35],
  island: [148, 172, 40, 47],
}
const inZone = (it, { x, y }) => {
  const [col, row] = [(x - it.land.left) / 16, (y - it.land.top) / 16]
  return Object.keys(zones).find((name) => {
    const [a, b, c, d] = zones[name]
    return col >= a && col <= b && row >= c && row <= d
  })
}

const seen = (w, x, y) => Math.abs(w.hero.x - x) < aside && Math.abs(w.hero.y - y) < above
const xOf = (it, col) => it.land.left + col * 16
const letter = (stone) => letters[stone.name]
const letters = {
  'stone-horn': 'h',
  'stone-keys': 'k',
  'stone-porch': 'p',
  'stone-hay': 'y',
  'stone-chair': 'c',
  'stone-island': 'i',
}
const given = (it, stone) => it.land.kept.hung.includes(letter(stone))

/** The place for the next stone, its middle and upper side in pixels, or null when all of them hang. */
function next(it, w) {
  const place = places[places.length - hung(w, it.land).length - 1]
  return place && { x: xOf(it, place[0] + place[2] / 2), y: it.land.top + place[1] * 16 }
}
/** The stone he hung last: that is where he stands when nothing is to be done. */
function last(it, w) {
  const [col, row, wide] = hung(w, it.land)[0]
  return { x: xOf(it, col + wide / 2), y: it.land.top + row * 16 }
}

/** The ground under a place on the Shelf, over which there is a hill. */
function groundAt(w, x, y) {
  for (let v = -56; v < 40; v++) if (w.plane.filled(R(x), R(y) + v, R(y) + v + 1)) return R(y) + v
  return R(y)
}

/** How high he walks: on the ground below, on the stones and on the rope between them above. */
function height(it, w, x) {
  if (it.zone === 'shelf') return groundAt(w, x, it.y)
  const [col, land] = [(x - it.land.left) / 16, it.land]
  if (col < 96.4) return land.top + 34 * 16
  if (col > 150) return groundAt(w, x, land.top + 45 * 16)
  const stone = hung(w, land).find(([c, , wide]) => col > c - 0.3 && col < c + wide + 0.3)
  return stone ? land.top + stone[1] * 16 : ropeAt(it.rope, w, x)
}

/** Goes there, and says when it has arrived. Whoever stands in his way is waited for. */
function goes(it, w, dt, x) {
  const way = Math.sign(x - it.x)
  const far = Math.abs(x - it.x)
  if (far < 1.5) return true
  it.dir = way
  const h = w.hero
  const before = (h.x - it.x) * way
  // Beside the place he is going to there is room for two.
  const blocked = Math.abs(h.y - it.y) < 40 && before > 0 && before < 24 && far > 26
  it.waits = blocked ? it.waits + dt : 0
  if (blocked) return false
  const step = Math.min(far, pace * dt)
  it.x += way * step
  it.gait += step
  it.walks = 0.08
  const y = height(it, w, it.x)
  it.y = Math.abs(y - it.y) > 60 ? y : toward(it.y, y, 220 * dt)
  return false
}

/** A chalk stone that lies where he comes by, and not where it lay from the beginning. */
function found(it, w) {
  return w.awake.find(
    (one) =>
      one.what === 'chalkstone' &&
      one !== w.carried &&
      one.land === it.land &&
      !one.gone &&
      !given(it, one) &&
      one.loose > 0.7 &&
      !one.vy &&
      Math.hypot(one.x - one.homeX, one.y - one.homeY) > 24 &&
      inZone(it, one),
  )
}

const modes = {
  // Where he is while nothing lies about: at home, or beside the stone he hung last.
  waits(it, w) {
    const below = w.hero.y > it.land.top + 76 * 16
    if (below !== (it.zone === 'shelf')) settle(it, w, below)
    if (w.ticks % 12 || w.on(it.land, 'bridge')) return
    const stone = found(it, w)
    if (stone) comes(it, w, stone)
  },
  comes(it, w, dt) {
    const { stone } = it
    if (stone === w.carried || stone.gone || Math.hypot(stone.x - it.at[0], stone.y - it.at[1]) > 6) {
      it.stone = null
      return (it.mode = 'goes')
    }
    if (!goes(it, w, dt, stone.x - near * it.from)) return
    it.dir = it.from
    it.mode = 'thinks'
    it.spent = 0
  },
  thinks(it, w, dt) {
    if (it.stone === w.carried) return (it.mode = 'goes')
    it.spent += dt
    it.bow = Math.max(0, Math.min(1, (it.spent - 0.7) * 3))
    if (it.spent < 1.25) return
    takes(it, w)
  },
  hangs(it, w, dt) {
    const h = w.hero
    // Nobody is looking any more, so it hangs.
    if (Math.abs(h.x - it.x) > forgets || Math.abs(h.y - it.y) > 460) return hang(it, w)
    if (it.zone === 'shelf') {
      if (goes(it, w, dt, xOf(it, 49.7)) || (!seen(w, it.x, it.y) && it.spent > 1)) hang(it, w)
      it.spent += dt
      return
    }
    const place = next(it, w)
    const side = it.x < place.x ? -1 : 1
    if (it.spent === 0 && !goes(it, w, dt, place.x + side * 18)) return
    it.spent += dt
    it.dir = -side
    it.bow = Math.min(1, it.spent * 2)
    if (it.spent > 1) hang(it, w)
  },
  // Steps back, looks at it, straightens it.
  looks(it, w, dt) {
    it.spent += dt
    it.bow = Math.max(0, it.bow - dt * 3)
    if (it.spent > 1.8) it.mode = 'goes'
  },
  goes(it, w, dt) {
    it.bow = 0
    it.stone = null
    const goal = it.zone === 'shelf' ? xOf(it, 61.5) : last(it, w).x
    if (goes(it, w, dt, goal) || !seen(w, it.x, it.y)) settle(it, w, it.zone === 'shelf')
  },
}

function settle(it, w, below) {
  it.mode = 'waits'
  it.bow = it.spent = 0
  it.zone = below ? 'shelf' : 'road'
  if (below) [it.x, it.y, it.dir] = [xOf(it, 61.5), it.land.top + 88 * 16, 1]
  else {
    const { x, y } = last(it, w)
    ;[it.x, it.y, it.dir] = [x, y, -1]
  }
}

/** From where one cannot see yet, on the side he belongs to. */
function comes(it, w, stone) {
  it.stone = stone
  it.at = [stone.x, stone.y]
  it.zone = inZone(it, stone)
  it.mode = 'comes'
  it.spent = 0
  // From the left on the Shelf and on the island, from the right on the road: always from his side.
  it.from = it.zone === 'road' ? -1 : 1
  const start = it.zone === 'shelf' ? xOf(it, 61.5) : last(it, w).x
  const edge = w.hero.x - it.from * (aside + 20)
  it.x =
    it.from > 0
      ? Math.max(start, Math.min(edge, stone.x - 60))
      : Math.min(start, Math.max(edge, stone.x + 60))
  it.y = it.zone === 'shelf' ? it.land.top + 88 * 16 : height(it, w, it.x)
  it.y = height(it, w, it.x)
}

/** From here on it is his: written down before anything else, so that nothing can come between. */
function takes(it, w) {
  const { land, stone } = it
  land.kept.hung += letter(stone)
  land.state.inHand = 1
  stone.gone = true
  w.lifted.delete(stone)
  w.noise('lift', it.x, it.y)
  w.save()
  it.mode = 'hangs'
  it.spent = it.bow = 0
}

function hang(it, w) {
  const { land } = it
  const { x, y } = next(it, w)
  land.state.inHand = 0
  it.stone = null
  it.mode = 'looks'
  it.spent = 0
  // From the Shelf one cannot see it, so one is shown.
  if (!seen(w, x, y) && it.zone === 'shelf' && Math.abs(w.hero.x - it.x) < forgets) w.glance(x, y, 1.7)
  ring(w, land, x, y - 8, { to: 30 })
  w.call('knock', x, y, it, 120)
  finish(it, w, x, y)
}

function finish(it, w, x, y) {
  if (helped(w, it.land) < needed || w.on(it.land, 'bridge')) return
  done(w, it, { x, y, sets: 'bridge' })
}

const kind = {
  always: true,
  layer: 2,
  reach: 12,
  start(it, w) {
    Object.assign(it, { mode: 'waits', stone: null, at: [0, 0], from: 1, spent: 0, bow: 0, gait: 0 })
    Object.assign(it, { walks: 0, lifts: 0, waits: 0, sits: 0, met: 0, greets: 0 })
    const rope = it.land.things.find((one) => one.name === 'bridge')
    Object.defineProperty(it, 'rope', { value: rope, configurable: true })
    it.land.state.inHand = 0
    settle(it, w, false)
  },
  step(it, w, dt) {
    // What he has been given lies nowhere any more, also after the game was loaded.
    if (w.ticks % 30 === 0)
      for (const one of it.land.things) if (one.what === 'chalkstone' && given(it, one)) one.gone = true
    it.walks = Math.max(0, it.walks - dt)
    it.greets = Math.max(0, it.greets - dt)
    modes[it.mode](it, w, dt)
    const h = w.hero
    // His own stones, one for each time she comes back.
    if (it.mode === 'waits' && w.ticks % 30 === 0) finish(it, w, it.x, it.y)
    const by = Math.hypot(h.x - it.x, h.y - it.y)
    // When she comes near he lifts his hat, once, and again after she was away.
    if (by < 70 && it.met <= 0) it.greets = 1.5
    it.met = by < 150 ? 1 : it.met - dt / 4
    const free = it.mode === 'waits' || it.waits > 0
    it.lifts = toward(it.lifts, free && it.greets > 0.35 ? 1 : 0, dt * 4)
    if (it.mode === 'waits' && by < 200 && !it.greets) it.dir = Math.sign(h.x - it.x) || it.dir
    it.sits = it.mode === 'waits' && h.sit > 0.8 && by < 260
  },
  prompt: (it) => (it.mode === 'waits' ? 'Greet' : null),
  use(it) {
    it.greets = 1.5
    return 'talk'
  },
  paint(it, b, w) {
    drawStranger(b, it.x, it.y, {
      dir: it.dir,
      gait: it.walks > 0 ? it.gait : null,
      bow: it.bow,
      lifts: it.lifts,
      load: it.mode === 'hangs' ? 1 : 0,
      sits: it.sits,
      wears: w.on(it.land, 'hat'),
    })
  },
}

/** He knows the rope `bridge`, and keeps in `land.kept.hung` a letter for each stone she has given him. */
export const stranger = (options) => ({
  kind,
  id: 'stranger',
  era: 'now',
  free: true,
  w: 14,
  h: 42,
  ...options,
})

// ---- what he draws on his wall

const mark = {
  layer: -3,
  toolPoint: (it) => ({ x: it.x - 28, y: it.y - 18 }),
  acceptsTool: (it, w) => !w.kept(it) && !w.on(it.land,'bridge') && w.on(it.land,'hat') && it.land.kept.hung.length > 0,
  touchedBy: { ink(it, w) {
    done(w, it)
    w.noise('pencil', it.x, it.y)
    const [x,y,wide] = hung(w, it.land)[0]
    w.glance(xOf(it, x + wide/2), it.land.top + y * 16, 1.8)
  } },
  paint(it, b, w) {
    const { d, line } = b
    const [x0, y0] = [R(it.x - it.w / 2), R(it.y - it.h)]
    const many = hung(w, it.land).length
    const at = (n) => [x0 + 8 + n * 9, y0 + 6 + R(20 * (1 - (1 - n / 10) ** 2))]
    // Two banks, a rope between them, and eleven places. Those that hang are filled in.
    line('#ead9d3', x0, y0, x0 + 4, y0)
    line('#ead9d3', x0 + 4, y0, x0 + 4, y0 + 14)
    line('#ead9d3', x0 + 108, y0 + 22, x0 + 116, y0 + 22)
    line('#ead9d3', x0 + 108, y0 + 22, x0 + 108, y0 + 34)
    for (const [n] of places.entries()) {
      const [x, y] = at(n)
      const [u, v] = n < 10 ? at(n + 1) : [x0 + 108, y0 + 22]
      line('#a998ab', x, y - 4, u, v - 4)
      const hangs = n >= places.length - many
      if (!hangs && mark.acceptsTool(it,w) && n >= places.length - many - 3)
        d('#94a6d0', x-2, y+1, 5, 4)
      if (!hangs) {
        d('#7c7290', x - 3, y, 7, 1)
        d('#7c7290', x - 3, y + 5, 7, 1)
        d('#7c7290', x - 3, y, 1, 6)
        d('#7c7290', x + 3, y, 1, 6)
        continue
      }
      d(w.kept(it) && n >= places.length - 6 && n < places.length - 3 ? '#94a6d0' : '#ead9d3', x - 3, y, 7, 6)
      d('#fff6ea', x - 3, y, 6, 1)
    }
  },
}
/** The plan of the bridge as it is now, in chalk on the wall over its square. */
export const plan = (options) => ({
  kind: mark,
  id: 'plan',
  era: 'now',
  free: true,
  w: 116,
  h: 36,
  ...options,
})
