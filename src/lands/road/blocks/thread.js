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
export const thread = (id) => laid(id + '-thread', id, pegsOf(places[id].round))

/** Under the rockfall it goes on: from the foot of the buckets along the wharf to the barrel. */
export const below = laid(
  'rocks-below',
  'rocks',
  pegsOf([1364, 1284], (x) => Math.round(floorAt(x, 'Sunken Wharf'))),
)
