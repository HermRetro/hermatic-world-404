import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { loose } from '../../kit/parts/creatures/mouths.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, release } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'
import { people } from '../texts.js'

const { curator } = people
const top = 17
// So long he looks at it from all sides.
const marvels = 1.3

const back = still(48, 62, (b) => {
  b.d(ink, 2, 4, 44, 58)
  b.d('#472a3c', 4, 6, 40, 56)
  b.d('#5a2f4c', 6, 8, 36, 40)
  // Hooks with numbers, all of them the same one.
  for (const u of [11, 20, 29, 38]) {
    b.d('#d08a5c', u, 13, 1, 3)
    b.d('#f3e0bb', u - 2, 16, 5, 6)
    b.d('#694459', u, 18, 1, 3)
  }
  for (const u of [2, 42]) {
    b.d(ink, u - 1, 2, 6, 60)
    b.d('#9f514b', u, 3, 4, 59)
    b.d('#c57351', u, 3, 1, 59)
  }
  b.d(ink, 0, 0, 48, 6)
  for (let u = 1; u < 47; u += 2) b.d(u % 8 < 4 ? '#a45658' : '#f3e0bb', u, 1, 2, 4)
})
const front = still(48, 20, (b) => {
  b.d(ink, 0, 2, 48, 5)
  b.d('#c57351', 1, 3, 46, 3)
  b.d('#ffcc87', 1, 3, 46, 1)
  b.d(ink, 3, 7, 42, 13)
  for (let u = 0; u < 40; u++) b.d(u % 8 === 7 ? '#472a3c' : u % 8 < 2 ? '#9f514b' : '#7b4442', 4 + u, 7, 1, 13) // prettier-ignore
  // A bell nobody has to ring.
  b.d(ink, 37, 0, 7, 3)
  b.d('#ffcf6d', 38, 0, 5, 2)
})

const him = (it) => it.land.things.find((one) => one.name === 'curator')
const cabinet = (it) => it.land.things.find((one) => one.name === 'loan')

function take(it, w, one) {
  if (w.carried === one) {
    w.hero.carry = false
    w.carried = null
  }
  entrust(w, one, it.top)
  it.since = 0
  const who = him(it)
  w.say([who?.sleeping ? curator.asleep : curator.ticket], who ?? it)
  if (!done(w, it, { y: it.y - 40 })) return
  w.noise('bell', it.x + 16, it.y - top, { soft: true })
}

const counter = { seat: ({ of }) => [of.x - 4, of.y - top] }

const kind = {
  layer: 2,
  reach: 14,
  start(it, w) {
    it.top = { kind: counter, land: it.land, of: it, has: null }
    it.since = 0
    for (const part of it.parts ?? []) w.remove(part)
    it.parts = [w.add(it.land, { kind: { layer: -1, paint: (_, b) => back(b.ctx, it.x, it.y) }, x: it.x, y: it.y, w: 48, h: 62 })] // prettier-ignore
  },
  prompt: () => null,
  wants: (it) => (it.top.has ? null : 'Give'),
  use(it, w) {
    take(it, w, w.carried)
    return 'drop'
  },
  step(it, w, dt) {
    if (it.top.has) {
      it.since += dt
      if (it.since < marvels) return
      const one = it.top.has
      const goal = cabinet(it)
      release(w, one)
      // The case is full, so this one is sent back at once.
      if (!goal || goal.has) w.begin(one)
      else entrust(w, one, goal)
      return
    }
    if (w.ticks % 10) return
    // It need not be handed over. Setting it down before him will do.
    for (const one of w.awake)
      if (loose(w, one) && one.loose > 0.4 && Math.abs(one.x - it.x) < 20 && Math.abs(one.y - it.y) < 6)
        return take(it, w, one)
  },
  paint(it,b,w) {
    front(b.ctx, it.x, it.y)
    // The same red loan ticket hangs on the last empty case below.
    if(!w.on(it.land,it.sets)) ticket(b,it.x-5,it.y-14)
  },
}

export function ticket(b,x,y) {
  b.d(ink,x-6,y-1,13,11)
  b.d('#f3e0bb',x-5,y,11,9)
  b.d('#b14949',x-3,y+2,7,5)
  b.d('#f3e0bb',x-1,y+3,3,3)
}

/** The booth of the museum: any load will do, and the signal `sets` is on for good. */
export const booth = ({ sets, ...more }) => ({ kind, sets, w: 48, h: 20, ...more })

/** A lump of earth, off somebody's shovel. */
export const clod = (more = {}) =>
  load({
    name: 'clod',
    w: 16,
    h: 11,
    weight: 0.6,
    paint(b) {
      b.d(ink, 2, 1, 12, 10)
      b.d(ink, 1, 3, 14, 7)
      b.d('#5a2f4c', 2, 3, 12, 7)
      b.d('#7a3f49', 3, 2, 9, 6)
      b.d('#c57351', 4, 2, 6, 1)
      b.d('#d6b28c', 9, 6, 3, 2)
      b.d('#c06a78', 5, 8, 4, 1)
    },
    ...more,
  })

const drawn = still(40, 40, (b) => {
  b.line(ink, 32, 34, 14, 4, 5)
  b.line('#c57351', 32, 34, 14, 4, 3)
  b.line('#ffcc87', 31, 33, 13, 4, 1)
  b.d(ink, 9, 1, 11, 5)
  b.d('#9f514b', 10, 2, 9, 3)
  b.d(ink, 22, 33, 18, 7)
  b.d('#8993ae', 23, 34, 16, 4)
  b.d('#c9d7e8', 23, 34, 12, 1)
})
/** The shovel it lies beside, stuck into the floor. */
export const shovel = (more = {}) => ({
  kind: { layer: -1, paint: (it, b) => drawn(b.ctx, it.x, it.y) },
  w: 30,
  h: 40,
  ...more,
})
