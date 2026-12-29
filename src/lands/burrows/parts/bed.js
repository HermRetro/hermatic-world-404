import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { spring } from '../../kit/parts/movers/spring.js'
import { label } from '../../kit/parts/notes/label.js'
import { labels, prints } from '../texts.js'
import { mouthNear } from './root.js'
import { seed } from './seed.js'
import { vine, hanging } from './vine.js'

const R = Math.round
const square = 16
// A bean has always so many squares in it, and pushes them out in so many seconds.
const long = 14
const grows = 1.6
const inRoot = 340
// Over the last square its tip feels about for more, just enough to hold on to.
const tip = 28

const letters = { bean: 'b', cap: 'c', moonpea: 'm' }
/** @returns {any} */
const sortOf = (letter) => Object.keys(letters).find((one) => letters[one] === letter?.toLowerCase())

const patch = still(40, 14, (b) => {
  // Loose dark earth, heaped a little, with a furrow where a seed goes.
  b.d(ink, 3, 2, 34, 10)
  b.d('#2a1830', 4, 3, 32, 9)
  b.d('#5a2f4c', 5, 2, 30, 4)
  b.d('#7a3f49', 7, 1, 10, 3)
  b.d('#7a3f49', 23, 1, 9, 3)
  for (const [u, v] of [[8, 1], [13, 2], [25, 1], [29, 2], [18, 4]]) b.d('#c57351', u, v, 2, 1) // prettier-ignore
  // Stones round it, no two of a size, and one that somebody has set straight.
  for (const [u, w, v] of [
    [0, 6, 2],
    [34, 6, 3],
    [5, 6, 7],
    [11, 5, 8],
    [16, 7, 6],
    [23, 5, 8],
    [28, 6, 7],
  ]) {
    // prettier-ignore
    b.d(ink, u, v, w, 14 - v)
    b.d('#77708c', u + 1, v + 1, w - 2, 12 - v)
    b.d('#c9b3a8', u + 1, v + 1, w - 2, 1)
  }
})

const letterOf = (it) => it.land.kept.beds[it.n]
/** Beds are a list in what the land keeps: a small letter for a seed in dry earth, a large one once it has grown. */
function keep(it, letter) {
  const { kept } = it.land
  kept.beds = kept.beds.map((old, n) => (n === it.n ? letter : old))
}
export const sownIn = (it) => sortOf(letterOf(it))
const grown = (it) => letterOf(it) !== '' && letterOf(it) === letterOf(it).toUpperCase()

/** How far up a vine gets from here: to a mouth that takes it, to a roof, or to its end. */
function wayUp(it, w) {
  for (let n = 1; n <= long; n++) {
    const top = it.y - n * square
    if (!w.plane.filled(it.vineX, top + 2, top + square)) continue
    const goes = mouthNear(it.land, it.vineX, top + square, 9)
    return { up: n - 1, goes: goes?.end.face === 'roof' ? goes : null, tip: 0 }
  }
  const top = it.y - long * square
  return { up: long, goes: null, tip: w.plane.filled(it.vineX, top - tip, top) ? 0 : tip }
}

const crown = (it) => it.y - it.len * square - (it.len === it.up ? it.tip : 0)

function clearAway(it, w) {
  for (const part of it.parts ?? []) w.remove(part)
  if (it.goes) it.goes.root.vine = null
  it.parts = []
  it.goes = null
  it.len = it.tail = 0
}

/** Lets what is in the bed be as large as it is by now. `at once` for one that was grown long ago. */
function sprout(it, w, atOnce) {
  const sort = sownIn(it)
  it.sprouted = atOnce ? -99 : w.time
  if (sort === 'cap') it.parts.push(w.add(it.land, { ...throws, x: it.x, y: it.y - 2, era: it.era }))
  if (sort !== 'bean') return
  const { goes } = Object.assign(it, wayUp(it, w), { len: 0, tail: 0 })
  if (atOnce) it.len = it.up
  if (!goes) return
  const { root, end } = goes
  const far = root.mouths[1 - end.which]
  const length = root.line.length
  root.vine = { s: atOnce ? (end.which ? 0 : length) : end.which ? length : 0 }
  if (atOnce) it.tail = long - it.up
  it.parts.push(w.add(it.land, { ...hanging, x: far.u + 8 * (far.out ?? 0), y: far.v, bed: it, end: far, era: it.era })) // prettier-ignore
}

/** One step of growing: up, through the root, and out of it for as much as is left. */
function growOn(it, w, dt) {
  const speed = (long / grows) * dt
  if (it.len < it.up) {
    it.len = Math.min(it.up, it.len + speed)
    if (it.len === it.up && !it.goes) done(w, it, { x: it.vineX, y: crown(it) + 24 })
    return
  }
  if (!it.goes) return
  const { root, end } = it.goes
  const goal = end.which ? 0 : root.line.length
  if (root.vine.s !== goal) {
    const way = Math.sign(goal - root.vine.s)
    root.vine.s += way * Math.min(Math.abs(goal - root.vine.s), inRoot * dt)
    const { x, y } = root.line.at(root.vine.s)
    w.glance(x, y, 1.6)
    if (root.vine.s === goal) w.call('pop', x, y, it, 200)
    return
  }
  if (it.tail >= long - it.up) return
  it.tail = Math.min(long - it.up, it.tail + speed)
  const { x, y } = root.line.at(goal)
  w.glance(x, y + 40, 1.2)
  if (it.tail === long - it.up) done(w, it, { x, y: y + 40 })
}

function plant(it, w, one) {
  const { sort } = one
  if (w.carried === one) w.hero.carry = false
  w.remove(one)
  keep(it, letters[sort])
  it.sunk = w.time
  w.noise('dig', it.x, it.y)
  w.puff({ x: it.x, y: it.y - 2, vy: -40, spread: 26, wide: 8, count: 8, colors: ['#7a3f49', '#5a2f4c', '#c57351'] }) // prettier-ignore
  tag(it, w)
}

function tag(it, w) {
  const text = labels[sownIn(it)].join('\n')
  const x = it.x - it.side * 34
  it.parts.push(w.add(it.land, { ...label({ text, width: 90, up: 7 }), x, y: it.y }))
}

const throws = (() => {
  const made = spring({ power: 6 })
  return {
    ...made,
    kind: {
      ...made.kind,
      paint(it, b, w) {
        const flat = R(Math.max(w.reduced ? 0 : -3, Math.min(9, it.flat)))
        const [x, top] = [R(it.x), R(it.y) - 26 + flat]
        b.d(ink, x - 5, top + 8, 11, R(it.y) - top - 8)
        b.d('#c9b3a8', x - 4, top + 8, 9, R(it.y) - top - 8)
        b.d('#fff3bb', x - 4, top + 8, 3, R(it.y) - top - 8)
        const deep = Math.max(5, 11 - R(flat * 0.6))
        const wide = 20 + R(flat / 2)
        for (let n = 0; n <= deep; n++) {
          const half = R(wide * Math.sqrt(1 - ((deep - n) / (deep + 1)) ** 2))
          b.d(ink, x - half - 1, top + n - 1, 2 * half + 3, 3)
        }
        for (let n = 0; n <= deep; n++) {
          const half = R(wide * Math.sqrt(1 - ((deep - n) / (deep + 1)) ** 2))
          b.d(n < deep * 0.5 ? '#aab4cc' : '#77809a', x - half, top + n, 2 * half + 1, 1)
        }
        b.d('#dfeee0', x - 9, top, 17, 1)
        b.d('#59647a', x - 3, top, 7, 2)
      },
    },
  }
})()

/** A flower that is a lamp, for the moonpea. */
function flower(it, b, w, size) {
  const [x, y] = [R(it.vineX), R(it.y)]
  const tall = R(30 * size)
  for (let v = 0; v < tall; v++) b.d(v % 7 === 3 ? '#b3ab70' : '#56685a', x + R(2 * Math.sin(v * 0.2)), y - v, 2, 1) // prettier-ignore
  if (size < 1) return
  b.d('#7d8a63', x - 7, y - 12, 6, 2)
  b.d('#7d8a63', x + 3, y - 18, 6, 2)
  b.disk(ink, x + 1, y - 33, 8, 7)
  b.disk('#7fb6bd', x + 1, y - 33, 7, 6)
  b.disk('#dfeee0', x + 1, y - 34, 5, 4)
  b.disk('#fff3bb', x + 1, y - 34, 2, 2)
  emit(b.ctx, x + 1, y - 33, 96, '#cfeee6', 0.9)
}

const kind = {
  always: true,
  reach: 12,
  layer: -1,
  start(it, w) {
    clearAway(it, w)
    it.vineX = it.homeX
    it.x = it.homeX - 8 * it.side
    it.sunk = -9
    it.ready = false
  },
  prompt: (it) => (letterOf(it) ? prints.pull : null),
  wants(it,w,one) {
    if(one.what==='boot' && one.water>0 && letterOf(it) && !grown(it)) return 'Splash'
    return one.what === 'seed' && !letterOf(it) ? 'Plant' : null
  },
  use(it, w) {
    if(w.carried?.what==='boot') {
      w.carried.water=0
      kind.fill(it,w)
      w.noise('splash',it.x,it.y-3)
      return 'operate'
    }
    if (w.carried) {
      plant(it, w, w.carried)
      return 'drop'
    }
    const sort = sownIn(it)
    keep(it, '')
    clearAway(it, w)
    const one = w.add(it.land, { ...seed({ sort }), x: it.x, y: it.y })
    w.call('pop', it.x, it.y - 6, it, 120)
    w.puff({ x: it.x, y: it.y - 4, vy: -90, spread: 50, count: 12, gravity: 320, colors: ['#7d8a63', '#7a3f49', '#5a2f4c'] }) // prettier-ignore
    return w.gear.tools.carry.lift(one)
  },
  /** Once is enough. */
  fill(it, w) {
    if (!letterOf(it) || grown(it)) return
    keep(it, letterOf(it).toUpperCase())
    w.noise('leaf', it.x, it.y)
    sprout(it, w, false)
  },
  rope: (it) => (it.len > 1.5 ? [it.vineX, crown(it), it.y] : null),
  light: (it) => (sownIn(it) === 'moonpea' && grown(it) ? { x: it.vineX, y: it.y - 33, radius: 96 } : null), // prettier-ignore
  step(it, w, dt) {
    if (!it.ready) {
      // Only now all roots are where they belong.
      it.ready = true
      if (letterOf(it)) tag(it, w)
      if (grown(it)) sprout(it, w, true)
    }
    if (it.goes && !it.goes.root.vine) it.goes.root.vine = { s: 0 }
    if (grown(it)) return void (sownIn(it) === 'bean' && growOn(it, w, dt))
    if (letterOf(it) || w.ticks % 4) return
    for (const one of w.awake)
      if (one.what === 'seed' && !one.gone && one !== w.carried && !one.land.state.holders?.has(one))
        if (Math.abs(one.x - it.x) < 18 && Math.abs(one.y - it.y) < 7) return plant(it, w, one)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    patch(b.ctx, x, y + 1)
    const letter = letterOf(it)
    if (!letter) return
    const since = w.time - it.sunk
    if (since < 0.6) b.d('#d08a5c', x - 3, y - 3 + R(since * 5), 6, 3)
    if (!grown(it)) return b.d('#7a3f49', x - 6, y - 4, 13, 3)
    const size = Math.min(1, (w.time - it.sprouted) / grows)
    if (sownIn(it) === 'moonpea') flower(it, b, w, size)
    if (sownIn(it) === 'bean') vine(b, it.vineX, it.y - 1, it.y - it.len * square, w, { tip: it.y - it.len * square - crown(it), folds: it.len === it.up && !it.goes && it.up < long }) // prettier-ignore
  },
}

/**
 * A patch of earth two squares wide. A seed that is set down on it sinks in, and once it is wetted it grows: a
 * bean into a vine of exactly fourteen squares, a cap spore into a mushroom that throws her, a moonpea into a
 * lamp. A vine that meets a mouth in the roof goes in, and what is left of its fourteen squares hangs out of the
 * other one. Its square is the one in which the vine stands.
 *
 * - `n` its place in `kept.beds` of the land
 * - `side` the second square lies to the left with 1 and to the right with -1
 * @param {{ n: number, side?: 1 | -1, [more: string]: any }} options
 */
export const bed = ({ n, side = 1, ...more }) => ({
  kind,
  id: 'bed-' + (n + 1),
  n,
  side,
  w: 32,
  h: 8,
  free: true,
  era: 'now',
  ...more,
})
