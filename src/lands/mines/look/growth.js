import { ink } from '../../../art/brush.js'
import { fittings, growth } from '../../kit/paint/fittings.js'
import { seams, torn } from '../../kit/paint/edges.js'
import { props } from './props.js'
import { trestle } from './trestle.js'

// What stands and hangs on the rock: small needles of three sorts near ore, grit elsewhere, short dripstone.
const R = Math.round
const sorts = [
  ['#41306e', '#694aa0', '#8f62b8', '#d9b8f2'],
  ['#17415c', '#2f7f97', '#4fb8c9', '#d8fbff'],
  ['#8a4f86', '#c57aa8', '#e8a2c8', '#fff3bb'],
]

/** One small crystal from its foot: a stump, a blade or a needle, by its sort. */
function sprig(b, x, y, tall, sort, { up = 1, lean = 0.18 } = {}) {
  const [dark, mid, light, tip] = sorts[sort]
  const half = sort === 0 ? 3 : sort === 1 ? 2 : 1
  for (let n = 0; n < tall; n++) {
    const w = sort === 0 ? half : Math.max(0, R(half * (1 - (n / tall) ** 2)))
    const u = R(x + lean * n)
    const v = y - up * n
    b.d(ink, u - w - 1, v, 2 * w + 3)
    b.d(dark, u - w, v, 2 * w + 1)
    b.d(mid, u - w, v, w + 1)
    b.d(light, u - w, v, 1)
  }
  b.d(tip, R(x + lean * tall) - (sort === 0 ? half : 0), y - up * tall, sort === 0 ? 2 * half : 1, 1)
}

function floor(b, s) {
  const left = s.x - 8
  if (s.stuff === 4) {
    if (s.chance() > 0.42) return
    const sort = Math.floor(s.chance() * 3)
    for (let n = 0; n < 2 + s.chance() * 2; n++) {
      const u = 2 + R(s.chance() * 12)
      sprig(b, left + u, s.floor(u) + 1, 3 + R(s.chance() * 6), sort, { lean: s.chance() * 0.5 - 0.25 })
    }
    return
  }
  if (s.stuff === 5) {
    for (let n = 0; n < 5; n++) {
      const u = R(s.chance() * 15)
      b.d(n % 2 ? '#9cc4a4' : '#4b776a', left + u, s.floor(u) - 1 - R(s.chance() * 3), 1, 4)
    }
    return
  }
  if (s.stuff !== 1) return
  // Grit, in the lee of whatever is there.
  for (let n = 0; n < 3; n++) {
    if (s.chance() > 0.4) continue
    const u = R(s.chance() * 14)
    b.d(n ? '#605878' : '#3a3656', left + u, s.floor(u) - 1, 2, 2)
  }
}

function roof(b, s, k) {
  if (s.is(0, 1, k.ledge)) return
  const left = s.x - 8
  if (s.stuff === 5) {
    for (let n = 0; n < 4; n++) {
      const u = R(s.chance() * 15)
      b.d(n % 2 ? '#4b776a' : '#28494a', left + u, s.roof(u) - 2, 1, 4 + R(s.chance() * 7))
    }
    return
  }
  if (s.stuff === 4 && s.chance() < 0.4) {
    const u = 2 + R(s.chance() * 12)
    sprig(b, left + u, s.roof(u) - 1, 5 + R(s.chance() * 9), Math.floor(s.chance() * 3), { up: -1 })
  }
}

const timber = {
  plank: ['#8a4650', '#6d3945', '#472a3c'],
  rim: '#ffcc87',
  cord: '#a9a2c0',
  prop: ['#472a3c', '#9f514b'],
}
// Short boards lean on the wall beside them with one long strut, if there is still wall where its foot comes to
// stand. Where it breaks off before that they hang on ropes or stand on a post.
const arms = 4
const [leaning, slung] = [fittings({ ...timber, arms }), fittings(timber)]
const foot = (long) => Math.floor((6 + long * 7) / 16)
function leans(s, k) {
  const end = (way) => {
    let n = 0
    while (n <= arms && s.is(way * (n + 1), 0, k.ledge)) n++
    return n
  }
  const [left, right] = [end(-1), end(1)]
  const long = left + right + 1
  if (long > arms) return false
  return [-left - 1, right + 1].every((u) => s.open(u, 0) || !s.open(u, foot(long)))
}
// Where the wall ends right under them they are let into it, for a bracket would end in the air.
const letIn = (s, k) =>
  Object.assign(Object.create(s), {
    is: (u, v, bit) => s.is(u, v, bit) || (bit === k.ledge && !v && !s.open(u, 0) && s.open(u, 1)),
  })
const boards = (b, s, k) => (leans(s, k) ? leaning(b, s, k) : slung(b, letIn(s, k), k))
Object.assign(boards, { along: leaning.along, across: leaning.across })

export const passes = [
  // The window of the cabin has a frame.
  torn({ edge: '#0a0e20', straight: (s) => s.col >= 315 + 150 }),
  seams({ over: (a, z) => a > 3 && z === 1, edge: null, most: 15 }),
  trestle,
  props,
  boards,
  growth({ floor, roof, spike: ['#0a0e20', '#3a3656'], spikes: 0.34, roots: 0, stones: 0 }),
]
