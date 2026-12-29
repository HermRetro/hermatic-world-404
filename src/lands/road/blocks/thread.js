import { entrances } from '../../../interiors/places.js'
import { ink } from '../../../art/brush.js'
import { floorAt } from '../../../trails/atlas.js'
import { blockOf, ground } from './block.js'
import { places } from './places.js'

// Nell's red thread. It runs on short pegs from whatever is shut to the mouth of the way round, and when the
// road is open again she winds it up.
const apart = 39
const tall = 14
const winding = 2.2
const [red, lit, wood, pale] = ['#ed404c', '#ff9474', '#7a4350', '#d48a59']
const travel = 0.52

// The loose end at the rockfall is tied to the clapper on the bucket chain.
// The stone catches it once, on the way under the first boulder.
export function snag(w) {
  const cord = blockOf(w, 'rocks-thread')
  if (cord.tug !== undefined || blockOf(w, 'rocks').since !== null) return
  cord.tug = 0
}

function clapper(it) {
  const [x, y] = it.pegs.at(-1)
  return [x - 4, y - 20]
}

function tug(it, w, dt) {
  const before = it.tug
  it.tug += dt
  if (it.name==='rocks-thread' && before < travel && it.tug >= travel) {
    const end = blockOf(w, 'chain').mouth
    end.rung = w.time
    const [x, y] = clapper(it)
    w.call('bell', x, y, end, 200)
  }
}

// A bright bend in the thread runs up the bell rope. In still pictures the
// whole length catches the light at once, including the knot on the bell.
function glint(it, b, w) {
  if (it.wound || !(it.tug < 2)) return
  const path = it.pegs.map(([x, y, height]) => [x, y - tie(height)])
  if (it.name === 'rocks-thread') path.push(clapper(it))
  const last = path.length - 1
  const at = w.reduced ? last : Math.min(1, it.tug / travel) * last
  const light = []
  let knot
  for (let i = 1; i <= last; i++) {
    const [x, y] = path[i - 1]
    const [X, Y] = path[i]
    const length = Math.max(Math.abs(X - x), Math.abs(Y - y))
    for (let j = 0; j <= length; j++) {
      const part = j / length
      const delta = Math.abs(i - 1 + part - at)
      const lift = w.reduced || at === last ? 0 : Math.max(0, 1 - delta * 2) * 6
      const u = Math.round(x + (X - x) * part)
      const v = Math.round(y + (Y - y) * part - lift)
      b.d(ink, u - 1, v - 1, 3, 3)
      light.push([u, v, w.reduced || delta < 0.55 ? '#ffcb78' : lit])
      if (delta < 0.06) knot = [u, v]
    }
  }
  for (const [u, v, tone] of light) b.d(tone, u, v, 2, 2)
  if (knot) {
    const [u, v] = knot
    b.d('#ffc85e', u - 2, v - 2, 5, 5)
    b.d('#fff5bd', u - 1, v - 1, 3, 3)
  }
}

function line({ d }, x, y, X, Y, slack) {
  const [a, b] = x < X ? [x, X] : [X, x]
  const [from, to] = x < X ? [y, Y] : [Y, y]
  for (let u = a; u <= b; u++) {
    const part = b === a ? 0 : (u - a) / (b - a)
    const v = slack ? ground(u) + 1 : Math.round(from + (to - from) * part + 10 * part * (1 - part))
    d(ink, u, v - 1, 1, 4)
    d(red, u, v, 1, 2)
    if (part < 0.25 || part > 0.85) d(lit, u, v)
  }
}

function peg({ d }, x, y, height) {
  d(ink, x - 1, y - height - 1, 4, height + 3)
  d(wood, x, y - height, 2, height + 1)
  d(pale, x, y - height, 2, 1)
  // Twice round it, so that it holds.
  d(red, x - 1, y - height + 2, 4, 2)
  d(lit, x, y - height + 2, 1)
}

// A double wrap and a loose end on the taller post at the turn.
function knot({ d }, x, y, way) {
  for (let j = 0; j < 12; j++) {
    const u = x + way * (2 + Math.round(3 * Math.sin(j / 5)))
    d(ink, u - 2, y + j, 6)
    d(red, u - 1, y + j, 4)
    if (j < 8) d(lit, u, y + j)
  }
  d(ink, x - 4, y - 3, 10, 7)
  d(red, x - 3, y - 2, 8, 5)
  d(lit, x - 3, y - 2, 8)
  d('#ffc18c', x, y - 1, 2, 2)
}

const kind = {
  layer: -2,
  start(it, w) {
    it.tug = undefined
    it.wound = w.kept(blockOf(w, it.of)) ? 1 : 0
  },
  step(it, w, dt) {
    if (!it.wound && it.name !== 'rocks-thread' && it.tug === undefined) {
      const [x,y] = it.pegs[0]
      if(Math.abs(w.hero.x-x)<23 && Math.abs(w.hero.y-y)<20 && w.hero.ground)
        it.tug = 0
    }
    if (it.tug < 2) tug(it, w, dt)
    if (it.wound < 1 && blockOf(w, it.of).since === Infinity)
      it.wound = Math.min(1, it.wound + (w.reduced ? 1 : dt / winding))
  },
  atop(it, b, w) {
    // It is wound up from the mouth of the way round.
    const left = it.pegs.length * (1 - it.wound)
    const bell = it.name === 'rocks-thread'
    for (let i = 0; i < left; i++) {
      const [x, y, height] = it.pegs[i]
      if (height) peg(b, x, y, height)
      if (i) {
        const [u, v, last] = it.pegs[i - 1]
        line(b, u, v - tie(last), x, y - tie(height), !last && !height)
      }
      if (height > tall) knot(b, x, y - tie(height), Math.sign(x - it.pegs[0][0]))
    }
    if (bell && !it.wound) {
      const [x, y] = it.pegs.at(-1)
      const [u, v] = clapper(it)
      b.line(red, x, y - tall + 3, u, v, 2)
    }
    // The glint runs along the cord, behind whoever is following it.
    glint(it, b, w)
  },
}

const tie = (height) => (height ? height - 3 : -1)

function pegsOf([from, to], floor = ground, gap = 26, bell = false) {
  const way = Math.sign(to - from)
  const span = Math.abs(to - from) - gap - 8
  const many = Math.max(1, Math.round(span / apart))
  // The first one stands clear of what is shut, the last one beside the mouth and not in it.
  let pegs = Array.from({ length: many + 1 }, (_, i) => {
    const x = Math.round(from + way * (8 + (span * i) / many))
    return [x, floor(x), i === many && !bell ? 24 : tall]
  })
  // Where a door opens onto the detour the cord lies flat across the
  // doorstep. A raised cord through the doorway looks like a barrier.
  if (floor === ground) {
    const start = pegs[0][0]
    const end = pegs.at(-1)[0]
    const half = 17
    for (const { outside: x, trail } of entrances) {
      if (trail || (x - start) * way <= half || (end - x) * way <= half) continue
      pegs = pegs.filter(([u]) => u === start || u === end || Math.abs(u - x) > half + 8)
      for (const u of [x - half, x + half]) pegs.push([u, floor(u), 0])
      pegs.sort(([a], [b]) => (a - b) * way)
    }
  }
  return pegs
}

const laid = (id, of, pegs) => {
  const [a, b] = [pegs[0], pegs.at(-1)]
  const x = Math.round((a[0] + b[0]) / 2)
  return { kind, id, of, pegs, x, y: Math.max(a[1], b[1]), w: Math.abs(b[0] - a[0]), h: 48 }
}

/** The thread of one of the eight. Awake as long as any part of it is in sight, so it is cut in lengths. */
export const thread = (id) =>
  laid(id + '-thread', id, pegsOf(places[id].round, ground, 26, id === 'rocks'))

/** Under the rockfall it goes on: from the foot of the buckets along the wharf to the barrel. */
export const below = laid(
  'rocks-below',
  'rocks',
  pegsOf([1364, 1265], (x) => Math.round(floorAt(x, 'Sunken Wharf')), 19),
)
