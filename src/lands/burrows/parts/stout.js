import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { folk } from '../../kit/parts/folk/folk.js'
import { entrust, release } from '../../kit/parts/loads/holders.js'
import { loose } from '../../kit/parts/creatures/mouths.js'
import { people } from '../texts.js'

const R = Math.round
const [fur, light, dark, pale, warm] = ['#8d5a4c', '#a8705a', '#603a40', '#fff3bb', '#ffcc87']
const says = people.stout
const heavy = 2
const edible = new Set(['loaf', 'toast'])

// Drawn as he looks to the right. In the tunnel one sees his tail, the soles of his feet and his ears laid back.
function body(b, p, free) {
  const breath = p.step ?? (p.n ?? 0) % 2
  const y = free ? -15 : -20
  // In there he is as wide as the hole.
  const more = free ? 0 : 5
  b.disk(ink, 0, y, 18 + more, 15 + more)
  b.disk(fur, 0, y, 17 + more, 14 + more)
  b.disk(light, 1, y - 4, 13 + more, 8 + more)
  b.disk(dark, -3, y + 9 + more, 13, 4)
  // His belly, which is where all of this began.
  b.disk(warm, 7, y + 6 + (breath ? 1 : 0), 7, 6)
  b.disk(pale, 8, y + 5 + (breath ? 1 : 0), 5, 4)
  // The tail.
  const tail = -17 - more
  b.disk(ink, tail, y + 5, 5, 5)
  b.disk(pale, tail, y + 5, 4, 4)
  b.disk(warm, tail + 1, y + 7, 2, 2)
  for (const u of free ? [-6, 8] : [-12, -4]) {
    b.disk(ink, u, -3, 6, 3)
    b.disk(light, u, -3, 5, 2)
    if (!free) b.d('#f39b9b', u - 3, -4, 3, 2)
  }
  const [hx, hy] = free ? [13, y - 10] : [17, y - 2]
  b.disk(ink, hx, hy, 9, 8)
  b.disk(fur, hx, hy, 8, 7)
  b.disk(light, hx + 2, hy - 2, 5, 4)
  b.disk(pale, hx + 5, hy + 3, 4, 3)
  b.d('#f39b9b', hx + 8, hy, 2, 2)
  if (p.blink) b.d(ink, hx + 2, hy - 1, 4, 1)
  else {
    b.d(pale, hx + 2, hy - 3, 3, 4)
    b.d(ink, hx + 3 + (p.gaze < 0 || p.turn ? -1 : 0), hy - 2, 2, 3)
  }
  if (p.mouth) b.d(ink, hx + 5, hy + 4, 2, 1 + p.mouth)
  // Ears: folded along his back in there, up and wide apart out here.
  for (const [n, lean] of (free ? [-3, 3] : [-2, 4]).entries()) {
    const at = (k) => free ? [hx - 4 + n * 6 + R((lean * k) / 9), hy - 6 - k] : [hx - 5 - k, hy - 5 + lean - (k >> 2)] // prettier-ignore
    const along = Array.from({ length: 16 }, (_, k) => at(k))
    // Narrow where it begins and where it ends.
    const wide = (k) => (k < 2 || k > 13 ? 0 : 1)
    for (const [k, [u, v]] of along.entries()) b.d(ink, u - 1 - wide(k), v - 1 - wide(k), 4 + 2 * wide(k), 4 + 2 * wide(k)) // prettier-ignore
    for (const [k, [u, v]] of along.entries()) b.d(n ? light : fur, u - wide(k), v - wide(k), 2 + 2 * wide(k), 2 + 2 * wide(k)) // prettier-ignore
    for (const [u, v] of along.slice(4, 14)) b.d('#c06a78', u, v, 2, 2)
  }
}

const shape = { tall: 32, voice: -3, steps: 2, pace: 1 }
export const stuckLook = folk({ ...shape, draw: (b, p) => body(b, p, false) })
const freeLook = folk({ ...shape, draw: (b, p) => body(b, p, true) })

const him = (it) => it.land.things.find((one) => one.name === it.who)
const free = (it, w) => w.on(it.land, it.sets)

/** Out like a cork, over to the street, and on his feet as if he had meant to. */
function pop(it, w) {
  it.out = 0
  done(w, it)
  w.call('pop', it.x, it.y - 16, it, 420)
  w.puff({ x: it.x + 10, y: it.y - 14, vx: 60, spread: 70, count: 16, gravity: 200, colors: [pale, warm, '#c57351'] }) // prettier-ignore
}

// What he pulls in goes along the ground, from where it lay to his mouth.
const paw = {
  seat: ({ of, from }) => [R(from + (of.x - from) * Math.min(1, of.meal / 0.9)), of.y],
}
function eat(it, w, one) {
  it.meal = 0
  it.paw = { kind: paw, land: it.land, of: it, from: one.x, has: null }
  entrust(w, one, it.paw)
}

// Something to eat within reach of a paw, behind him or before him, and something hard in his face.
function notice(it, w) {
  for (const one of w.awake) {
    if (!loose(w, one) || Math.abs(one.y - it.y) > 14) continue
    const u = one.x - it.x
    if (edible.has(one.what) && Math.abs(u) < 88 && Math.abs(one.vx) < 30) return eat(it, w, one)
    if (u < 0 && u > -34 && one.weight >= heavy) return pop(it, w)
  }
}

const kind = {
  start(it, w) {
    it.meal = it.out = null
    it.fat = it.shoved = it.press = it.tickled = 0
    it.spoke = -9
    it.settled = free(it, w)
  },
  box: (it, w) =>
    free(it, w) ? null : { left: it.x - 17, right: it.x + 17, top: it.y - it.h, bottom: it.y },
  mark: (it) => (it.settled ? null : 'left'),
  reach: 42,
  touchedBy:{bobbin:true},
  // His paws are on her side of him when she comes from there, and he has never got used to that.
  first: () => 30,
  prompt: (it, w) => (!free(it, w) && !it.tickled && w.hero.x < it.x ? 'Tickle' : null),
  use(it, w) {
    it.tickled = w.time
    w.say([says.tickle], him(it))
    w.noise('giggle', it.x, it.y - 12)
    return 'operate'
  },
  push(it, w, h, input) {
    if (free(it, w) || h.x < it.x || h.x - it.x > 28 || Math.abs(h.y - it.y) > 6) return
    if (!input.left) return void (it.press = 0)
    // A good push, and he is in there a little more firmly.
    if (++it.press !== 40) return
    it.shoved = w.time
    w.noise('cloth', it.x, it.y - 12, { pitch: 0.6 })
    if (w.time - it.spoke < 7) return
    it.spoke = w.time
    w.say([says.push], him(it))
  },
  step(it, w, dt) {
    const who = him(it)
    if (!who) return
    if (it.settled) return void (who.look = freeLook)
    who.look = free(it, w) && it.out > 0.12 ? freeLook : stuckLook
    if (it.out !== null) return fly(it, w, who, dt)
    if (free(it, w)) return void (it.settled = true)
    const wedge = Math.max(0, 1 - (w.time - it.shoved) * 1.5)
    const shakes = it.tickled && !w.reduced ? (w.ticks >> 2) % 2 : 0
    Object.assign(who, { x: R(it.x - 2 * wedge) + shakes, y: it.y, dir: -1 })
    if (it.tickled && w.time - it.tickled > 1) return pop(it, w)
    if (it.meal === null) {
      if (w.ticks % 6 === 0) notice(it, w)
      return
    }
    it.meal += dt
    if (it.meal < 1.5) return
    const { has } = it.paw
    it.meal = null
    it.fat = Math.min(3, it.fat + 1)
    w.noise('chew', it.x, it.y - 14)
    w.puff({ x: has.x, y: it.y - 12, count: 5, spread: 20, gravity: 200, colors: [warm, '#c57351'] })
    release(w, has)
    w.begin(has)
    w.say([says.loaf], who)
  },
  paint(it, b, w) {
    if (it.settled || it.out !== null) return
    // Where he touches the walls, more of them with every loaf.
    for (let n = 0; n < it.fat; n++) {
      b.d(light, it.x + 20 + n, it.y - 28 + n, 2, 17 - 2 * n)
      b.d(light, it.x - 21 - n, it.y - 20 + n, 2, 12 - 2 * n)
    }
    if (it.meal === null || !it.paw.has) return
    const [from, to] = [it.x + 12 * Math.sign(it.paw.has.x - it.x), it.paw.has.x]
    b.d(ink, Math.min(from, to), it.y - 6, Math.abs(to - from) + 1, 5)
    b.d(light, Math.min(from, to), it.y - 5, Math.abs(to - from) + 1, 3)
    b.disk(ink, to, it.y - 5, 4, 4)
    b.disk(light, to, it.y - 5, 3, 3)
  },
}

function fly(it, w, who, dt) {
  it.out += dt
  const s = Math.min(1, it.out / 0.6)
  who.x = R(it.x + 72 * s)
  who.y = R(it.y - 84 * s * (1 - s))
  who.dir = s < 0.5 ? -1 : 1
  if (s < 1) return
  it.out = null
  it.settled = true
  w.noise('thud', who.x, who.y, { soft: true })
  w.puff({ x: who.x, y: who.y, wide: 14, count: 8, vy: -20, colors: ['#c57351', warm] })
  w.say([says.freed], who)
}

/**
 * Keeps the person `who` stuck in a tunnel two squares wide and two high, looking to the left, until something
 * of weight 2 comes from there, or somebody tickles him. What can be eaten he pulls in with a paw.
 * @param {{ who: string, sets: string, [more: string]: any }} options
 */
export const stuck = ({ who, sets, ...more }) => ({ kind, who, sets, w: 32, h: 32, ...more })
