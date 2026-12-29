// Behind the Stamp. What is pressed in front stands out here: a toothed edge, hard to see until light falls
// on it. Whoever lifts the lantern there sees the little picture as well, the wrong way round, and the shadow
// of the Chair. And if she lifts it at the brink, where her line ends, somebody on the other side comes along
// and walks over the hole as she once did.
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { print, printed } from '../look/print.js'
import { across, down, fold, opposite, stamp } from '../look/places.js'
import { girl, round } from '../look/shade.js'

const [left, right] = [across(opposite(stamp.right - 1)), across(opposite(stamp.left) + 1)]
const [top, bottom] = [down(stamp.top), down(stamp.bottom)]
const wide = right - left
const tall = bottom - top
const edge = { dark: '#222848', near: '#4d5488', shown: '#a7a3a0' }

const picture = still(wide, tall, ({ d }) => {
  d('#10142f', 4, 4, wide - 8, tall - 8)
  const mirrored = (tone, x, y, w = 1, h = 1) => d(tone, wide - x - w, y, w, h)
  printed(mirrored, print.dx, print.dy, { ink: '#6a6f9c', grey: '#333a68', paper: '#171c3d' })
})

const teeth = []
for (let n = 0; n < wide; n += 8) teeth.push([n, 0, 5, 1], [n, tall - 1, 5, 1])
for (let n = 0; n < tall; n += 8) teeth.push([0, n, 1, 5], [wide - 1, n, 1, 5])

// The walk of the shadow, a little past both ends of the hole.
const pace = 86
const [from, to] = [right + 40, left - 40]
const mirror = (x) => 2 * fold - x
const seat = 16

const inHole = (h) => h.x > left - 150 && h.x < right + 150 && h.y > top - 40 && h.y < bottom + 90
const atBrink = (h) => h.x >= right - 12 && h.x < right + 130 && Math.abs(h.y - top) < 60

// The Chair, wherever it stands on the Stamp now.
function chairBehind({ land }, w) {
  const it = land.things.find(({ name }) => name === 'chair')
  const x = it && mirror(it.x)
  return it && it !== w.carried && Math.abs(it.y - top) < 3 && x > left && x < right ? x : null
}

/** Whether she has come from one side of the hole to the other on nothing but the line. */
function follow(it, w, h) {
  const holds = h.ground === it.land.state.foot
  if (h.gliding || h.y > bottom || h.x > right + 200 || h.x < left - 200) it.side = 0
  if (!holds) return
  const side = h.x >= right ? 1 : h.x <= left ? -1 : 0
  if (side && it.side === -side) done(w, it, { x: h.x, y: h.y - 16 })
  if (side) it.side = side
}

function send(it, w, focused = false) {
  if (!focused) it.lifts++
  // The third time she shows more: she gets up on the Chair first.
  const chair = focused || it.lifts > 2 ? chairBehind(it, w) : null
  it.climbs = chair !== null
  it.walk = { x: from, y: top, up: 0, at: w.time, chair }
}

function stroll(it, w, dt) {
  const { walk } = it
  if (w.reduced) {
    // She does not walk, she is there for a while.
    walk.x = walk.chair ?? (left + right) / 2
    walk.up = it.climbs ? seat : 0
    walk.y = top
    if (w.time - walk.at > 4) it.walk = null
    return
  }
  walk.x -= pace * dt
  const { chair } = walk
  if (chair !== null && walk.x < chair + 30) {
    // One jump onto the seat, and from there on level.
    const u = Math.min(1, (chair + 30 - walk.x) / 28)
    walk.up = Math.round(seat * u + 14 * Math.sin(u * Math.PI))
    walk.air = u < 1
  }
  if (walk.x < to) it.walk = null
}

const kind = {
  layer: -2,
  toolPoint(it, w) {
    if (w.hero.old) return null
    const x = Math.max(left + 2, Math.min(right - 2, w.hero.x))
    return { x, y: top - 8 }
  },
  touchedBy: {
    lens(it, w) {
      send(it, w, true)
      w.noise('paper', it.x, top)
    },
  },
  start: (it) =>
    Object.assign(it, { shown: 0, side: 0, lifts: 0, walk: null, was: false, climbs: false }),
  step(it, w, dt) {
    const h = w.hero
    const { cloak } = it.land.state
    follow(it, w, h)
    const held = !!cloak?.on && cloak.held > 0.35
    if (held && !it.was && !it.walk && !w.kept(it) && atBrink(h)) send(it, w)
    it.was = held
    const goal = w.kept(it) || (held && inHole(h)) || it.walk ? 1 : 0
    it.shown += Math.max(-dt, Math.min(dt * 1.6, goal - it.shown))
    if (it.walk) stroll(it, w, dt)
  },
  paint(it, b, w) {
    const { ctx, d } = b
    // Four steps of light are enough.
    const shown = Math.ceil(it.shown * 4) / 4
    if (shown) {
      ctx.globalAlpha = shown * (it.walk || !w.kept(it) ? 1 : 0.75)
      picture(ctx, (left + right) / 2, bottom)
      ctx.globalAlpha = 1
    }
    for (const [u, v, a, c] of teeth) {
      const near = w.lit(left + u, top + v) > 0
      d(shown > 0.5 ? edge.shown : near ? edge.near : edge.dark, left + u, top + v, a, c)
    }
    if (!shown) return
    const chair = chairBehind(it, w)
    if (it.walk) shadow(it, b, w)
    else if (chair !== null) round(b, chair, top - 12, Math.round(24 * shown))
    if (chair !== null) stool(b, chair)
  },
}

function shadow({ walk }, b, w) {
  const y = walk.y - (walk.up ?? 0)
  // It begins and ends softly, as a light does that is carried up to the paper and away again.
  const far = w.reduced ? 1 : Math.min(1, (from - walk.x) / 30, (walk.x - to) / 30)
  if (far <= 0.1) return
  round(b, walk.x, y - 17, Math.round(34 * far))
  if (far < 0.6) return
  const name = w.reduced ? 'stand' : walk.air ? 'up' : 'run' + (Math.floor(w.time * 11) % 8)
  girl(b, walk.x, y, name, -1)
}

// The Chair from behind: its back is on the other side.
function stool({ d }, x) {
  const tone = '#05070f'
  d(tone, x + 5, top - 30, 3, 30)
  d(tone, x - 6, top - 29, 3, 14)
  for (const v of [29, 25, 21]) d(tone, x - 4, top - v, 10, 2)
  d(tone, x - 8, top - 16, 16, 4)
  d(tone, x - 8, top - 13, 3, 13)
  d(tone, x - 6, top - 7, 12, 2)
}

/** The place itself; it knows where it is. */
export const pressedThrough = {
  kind,
  id: 'teeth',
  sets: 'crossed',
  x: (left + right) / 2,
  y: bottom,
  w: wide,
  h: tall,
}
