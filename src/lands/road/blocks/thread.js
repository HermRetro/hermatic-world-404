import { ink } from '../../../art/brush.js'
import { floorAt } from '../../../trails/atlas.js'
import { blockOf, ground } from './block.js'
import { places } from './places.js'

// Nell's red thread. It runs on short pegs from whatever is shut to the mouth of the way round, and when the
// road is open again she winds it up.
const apart = 27
const tall = 9
const winding = 2.2
const [red, lit, wood, pale] = ['#c8434f', '#f0776a', '#7a4350', '#d48a59']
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
  if (before < travel && it.tug >= travel) {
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
  const path = [...it.pegs.map(([x, y]) => [x, y - tall + 3]), clapper(it)]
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

function line({ d }, x, y, X, Y) {
  const [a, b] = x < X ? [x, X] : [X, x]
  const [from, to] = x < X ? [y, Y] : [Y, y]
  for (let u = a; u <= b; u++) {
    const part = b === a ? 0 : (u - a) / (b - a)
    const v = Math.round(from + (to - from) * part + 10 * part * (1 - part))
    d(red, u, v)
    if (u % 7 === 0) d(lit, u, v)
  }
}

function peg({ d }, x, y) {
  d(ink, x - 1, y - tall - 1, 4, tall + 3)
  d(wood, x, y - tall, 2, tall + 1)
  d(pale, x, y - tall, 2, 1)
  // Twice round it, so that it holds.
  d(red, x - 1, y - tall + 2, 4, 2)
  d(lit, x, y - tall + 2, 1)
}

const kind = {
  layer: -2,
  start(it, w) {
    it.wound = w.kept(blockOf(w, it.of)) ? 1 : 0
  },
  step(it, w, dt) {
    if (it.tug < 2) tug(it, w, dt)
    if (it.wound < 1 && blockOf(w, it.of).since === Infinity)
      it.wound = Math.min(1, it.wound + (w.reduced ? 1 : dt / winding))
  },
  atop(it, b) {
    // It is wound up from the mouth of the way round.
    const left = it.pegs.length * (1 - it.wound)
    for (let i = 0; i < left; i++) {
      const [x, y] = it.pegs[i]
      peg(b, x, y)
      if (i) line(b, it.pegs[i - 1][0], it.pegs[i - 1][1] - tall + 3, x, y - tall + 3)
    }
    if (it.wound || !it.pegs.length) return
    // The end hangs down into the mouth and moves a little, for something goes in there.
    const [x, y] = it.pegs.at(-1)
    if (it.name === 'rocks-thread') {
      const [u, v] = clapper(it)
      b.line(red, x, y - tall + 3, u, v)
      return
    }
    for (let v = 0; v < tall - 3; v++) b.d(red, x + 3 + (v > 3 ? 1 : 0), y - tall + 3 + v)
  },
}

function pegsOf([from, to], floor = ground) {
  const way = Math.sign(to - from)
  const many = Math.max(2, Math.round((Math.abs(to - from) - 26) / apart))
  // The first one stands clear of what is shut, the last one beside the mouth and not in it.
  return Array.from({ length: many + 1 }, (_, i) => {
    const x = Math.round(from + way * (8 + ((Math.abs(to - from) - 34) * i) / many))
    return [x, floor(x)]
  })
}

const laid = (id, of, pegs) => {
  const [a, b] = [pegs[0], pegs.at(-1)]
  const x = Math.round((a[0] + b[0]) / 2)
  return { kind, id, of, pegs, x, y: Math.max(a[1], b[1]), w: Math.abs(b[0] - a[0]), h: 48 }
}

/** The thread of one of the eight. Awake as long as any part of it is in sight, so it is cut in lengths. */
const caught = { ...kind, near: glint }
export const thread = (id) => ({
  ...laid(id + '-thread', id, pegsOf(places[id].round)),
  kind: id === 'rocks' ? caught : kind,
})

/** Under the rockfall it goes on: from the foot of the buckets along the wharf to the barrel. */
export const below = laid(
  'rocks-below',
  'rocks',
  pegsOf([1364, 1284], (x) => Math.round(floorAt(x, 'Sunken Wharf'))),
)
