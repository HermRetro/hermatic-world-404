import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { aloft, found, glint } from '../../kit/parts/finds/moment.js'
import { butterfly, owns, unsolved } from '../../kit/parts/instruments/hand.js'

// A tin bird on a shelf. Wound under its left wing it looks round after a while, and whoever stops winding at that
// moment has a bird that sings. Whoever stops before has nothing, and whoever goes on has only something that ticks.

const R = Math.round
const high = 42
const long = 84
// So long after she begins it looks at her. No two windings are alike, but they come round again.
const looks = [2.1, 3, 1.7, 2.5]
const meets = 1.1
const glances = 0.9
const most = 1.6
const hop = 0.26
const hops = 5
const notes = [4, 7, 5, 9]
const beat = 0.42

const tin = { deep: '#2f5f7c', mid: '#4f93a8', light: '#a5dfe0', breast: '#f2c795', beak: '#ffcf6d' }
/** Where its head sits and how: turned to the wall, up past her, or at her with both eyes. */
const heads = [
  [6, 2],
  [15, 0],
  [15, 4],
]
const bird = ([wing, head, foot]) =>
  still(30, 26, ({ d, disk }) => {
    d(ink, 11, 23 - foot, 2, 3)
    d(ink, 17, 22 + foot, 2, 3)
    // The tail, the body with its breast, the wing.
    d(ink, 0, 11, 9, 6)
    d(tin.deep, 1, 12, 8, 4)
    d(tin.mid, 1, 12, 8, 1)
    disk(ink, 14, 16, 9, 8)
    disk(tin.mid, 14, 16, 8, 7)
    disk(tin.breast, 17, 19, 4, 3)
    d(ink, 7, 12 - wing, 11, 7)
    d(tin.deep, 8, 13 - wing, 9, 5)
    d(tin.light, 8, 13 - wing, 9, 1)
    // The seam along which the tin was folded.
    d(tin.light, 12, 10, 4, 1)
    const [u, v] = heads[head]
    d(ink, u - 1, v, 12, 11)
    d(tin.mid, u, v + 1, 10, 9)
    d(tin.light, u, v + 1, 10, 2)
    if (head === 0) {
      d(ink, u - 5, v + 4, 5, 4)
      d(tin.beak, u - 4, v + 5, 4, 2)
      d(ink, u + 3, v + 4, 2, 2)
    }
    if (head === 1) {
      d(ink, u + 10, v + 2, 5, 4)
      d(tin.beak, u + 10, v + 3, 4, 2)
      d(ink, u + 6, v + 4, 2, 2)
    }
    if (head === 2) {
      for (const eye of [u, u + 6]) {
        d(cream, eye, v + 4, 4, 4)
        d(ink, eye + 1, v + 5, 2, 2)
      }
      d(tin.beak, u + 4, v + 7, 2, 3)
    }
  })
const drawn = new Map()
const birdAs = (wing, head, foot) => {
  const key = wing * 10 + head * 3 + foot
  if (!drawn.has(key)) drawn.set(key, bird([wing, head, foot]))
  return drawn.get(key)
}

function lens(b, x, y) {
  b.disk(ink, x, y - 8, 8)
  b.disk('#c9744c', x, y - 8, 7)
  b.disk('#6fb6bd', x, y - 8, 5)
  b.d('#d8f4ff', x - 3, y - 11, 3, 2)
  b.d(peach, x - 4, y - 14, 5, 1)
  b.d(ink, x - 1, y - 18, 3, 3)
}

/** From the beginning of a winding: 0 it looks away, 1 past her, 2 at her. */
function headOf(it, age) {
  const at = looks[it.tries % looks.length]
  if (age >= at && age < at + meets) return 2
  return age >= at - glances && age < at - glances * 0.45 ? 1 : 0
}

function wind(it, w, h, input) {
  const age = w.time - it.since
  h.hold.turn = age * 2.4
  const notch = Math.floor(age * 5)
  if (notch !== it.notch) w.noise('key-ratchet', it.x, it.y - high)
  it.notch = notch
  const head = headOf(it, age)
  if (head === 2 && it.head !== 2) w.noise('key-click', it.x, it.y - high)
  it.head = head
  const at = looks[it.tries % looks.length]
  const goes = (h.hold.byKey ? input.holdTool : input.holdUse) && !input.jump && w.footing(h)
  if (goes && age < at + meets + most) return
  h.hold = null
  let ends = 'ticks'
  // A hand needs a moment to let go.
  if (head === 2 || (age >= at + meets && age < at + meets + 0.12)) ends = 'hops'
  else if (age < at) ends = 'down'
  begins(it, w, ends)
}

function begins(it, w, what) {
  it.does = what
  it.since = w.time
  it.notch = -1
  if (what === 'down') w.noise('key-spring', it.x, it.y - high)
  if (what === 'hops' || what === 'ticks') it.tell?.(it, w, what)
}

const acts = {
  // It scrapes with its feet and stays where it is.
  ticks(it, w, age) {
    const step = Math.floor(age * 8)
    if (step !== it.notch) w.noise('key-tick', it.x, it.y - high, { soft: step % 2 > 0 })
    it.notch = step
    it.foot = step % 2
    it.head = 0
    if (age > 2.4) ends(it)
  },
  down(it, w, age) {
    it.head = 0
    it.foot = age < 0.5 ? Math.floor(age * 12) % 2 : 0
    if (age > 0.9) ends(it)
  },
  // Along the shelf and back again.
  hops(it, w, age) {
    const n = Math.floor(age / hop)
    const pause = 3
    const all = hops * 2 + pause
    if (n >= all) return begins(it, w, 'sings')
    const back = n >= hops + pause
    const still = n >= hops && !back
    const part = still ? 0 : (age / hop) % 1
    const from = back ? all - n : Math.min(n, hops)
    it.dx = ((from + (back ? -part : part)) * (long - 22)) / hops
    it.up = still || w.reduced ? 0 : Math.sin(part * Math.PI) * 6
    it.back = back
    it.head = still ? 2 : 1
    it.foot = part > 0.5 ? 1 : 0
    if (n !== it.notch && !still) w.noise('key-tick', it.x + it.dx, it.y - high)
    it.notch = n
  },
  sings(it, w, age) {
    const n = Math.floor(age / beat)
    it.dx = it.up = it.foot = 0
    it.back = false
    it.head = 1
    it.wing = (age / beat) % 1 < 0.5 ? 2 : 0
    if (n !== it.notch && n < notes.length) {
      w.noise('chirp', it.x, it.y - high - 10, { note: notes[n] })
      w.puff({ x: it.x + 6, y: it.y - high - 20, count: 2, vy: -20, colors: [peach, cream] })
    }
    it.notch = n
    if (n <= notes.length) return
    ends(it)
    it.head = 2
    done(w, it, { y: it.y - high - 8 })
    it.tell?.(it, w, 'sings')
    if (w.found.has('item:lens')) return
    w.set(it.land, 'item:lens', true, true)
    found(it, w, 'glass-chime')
    it.taken = w.time
  },
}

function ends(it) {
  it.does = null
  it.wing = it.foot = it.up = it.dx = 0
  it.back = false
  it.head = 0
}

const sits = (it, w) => w.on(it.land, 'perched')

const kind = {
  always: true,
  reach: 18,
  both: true,
  touchedBy: { key: true },
  winds: true,
  acceptsTool: (it, w) => sits(it, w) && !w.hero.hold && !!w.footing(w.hero),
  toolPoint: (it) => ({ x: it.x - 3, y: it.y - high - 5 }),
  layer: -1,
  sign: { x: 0, y: 0 },
  mark: (it, w) => (w.kept(it) ? null : unsolved(it, w, ['item:sparrow', 'item:key'])),
  start(it, w) {
    ends(it)
    it.tries = 0
    it.taken = -9
    it.dull = -9
    if (w.kept(it)) it.head = 2
  },
  prompt(it, w) {
    if (it.does || w.time - it.taken < 2) return null
    if (!sits(it, w)) return w.on(it.land, 'item:sparrow') ? 'Set down' : null
    return owns(w, it, 'item:key') ? 'Wind' : 'Try'
  },
  use(it, w, h, tool) {
    if (!sits(it, w)) {
      w.set(it.land, 'perched', true, true)
      w.noise('tin', it.x, it.y - high)
      it.dull = w.time
      return 'operate'
    }
    if (!owns(w, it, 'item:key')) {
      it.dull = w.time
      w.noise('key-knock', it.x, it.y - high)
      it.tell?.(it, w, 'dull')
      return 'locked'
    }
    it.tries += 1
    it.does = 'wound'
    it.since = w.time
    it.notch = -1
    h.vx = 0
    h.hold = {
      kind: 'sparrow',
      byKey: tool === 'key',
      stance: 'crank',
      turn: 0,
      step: (her, input) => wind(it, w, her, input),
    }
    return 'operate'
  },
  step(it, w) {
    // Thrown back in the middle of it, she has let go of the key as well.
    if (it.does === 'wound' && w.hero.hold?.kind !== 'sparrow') begins(it, w, 'down')
    if (it.does) return void acts[it.does]?.(it, w, w.time - it.since)
    if (!sits(it, w) || owns(w, it, 'item:key')) return
    // At the hole in its side, at her, at the hole.
    const age = w.time - it.dull
    it.head = age > 0.5 && age < 1.8 ? 2 : 0
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x) - 12, R(it.y) - high]
    // A board on three brackets, a round perch at its beginning, and a nail at its end.
    for (const u of [6, 44, long - 4]) {
      d(ink, x + u - 2, y + 4, 5, 12)
      d('#8a4d45', x + u - 1, y + 4, 3, 10)
      d(ink, x + u - 1, y + 4, 9, 3)
    }
    d(ink, x - 4, y - 1, long + 8, 6)
    d('#a8644c', x - 3, y, long + 6, 4)
    d(peach, x - 3, y, long + 6, 1)
    d('#7a4338', x - 3, y + 3, long + 6, 1)
    // Worn by small feet all the way along.
    for (let u = 10; u < long - 8; u += 12) d('#e0a070', x + u, y + 1, 4, 1)
    const nail = x + long + 1
    d(ink, nail - 2, y - 24, 5, 24)
    d('#8a4d45', nail - 1, y - 23, 3, 22)
    d(ink, nail - 7, y - 26, 14, 4)
    d('#c57351', nail - 6, y - 25, 12, 2)
    if (!w.found.has('item:lens')) {
      lens(b, nail - 6, y - 4)
      glint(b, w, nail - 6, y - 8, 10, 10)
    }
    if (!sits(it, w)) {
      // Two small prints in the dust, where somebody used to stand.
      for (const u of [9, 14]) {
        d(cream, x + u, y - 1, 3, 1)
        d(cream, x + u + 1, y - 2, 1, 1)
      }
      return
    }
    const [u, v] = [x + 12 + R(it.dx), y - 1 - R(it.up)]
    birdAs(it.wing, it.head, it.foot)(b.ctx, u, v + 1, { flip: it.back })
    // The hole under its wing, and its key while somebody winds.
    if (it.does === 'wound') {
      butterfly(b, u - 4, v - 9, (w.time - it.since) * 1.2, '#ffcf6d')
      if (it.head === 2) {
        for (const side of [-1, 1]) {
          d(cream, u + 4 + side * 9, v - 24, 1, 5)
          d(cream, u + 2 + side * 9, v - 22, 5, 1)
        }
      }
    } else if (!it.up) b.d(ink, u - 4, v - 9, 2, 2)
  },
  near(it, b, w) {
    if (w.time - it.taken < 3) aloft(it, b, w, lens, 18)
  },
}

/** `tell(it, w, what)` is called with `dull` (no key), `hops`, `ticks` and `sings`. */
export const sparrow = (options) => ({ id: 'sparrow', kind, w: 24, h: 60, free: true, ...options })
