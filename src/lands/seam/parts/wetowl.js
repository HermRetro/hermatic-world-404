import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, holderOf } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'
import { cream } from '../../../art/brush.js'
import { ink, plaster, weed } from '../look/tones.js'
import { wet } from './line.js'

// The owl in the wall of the sea. It takes books like the brass one in the library, but whatever swims in is a
// fish by then, and it spits every one of them out again. What it has kept in its mouth meanwhile is a book.
const R = Math.round
const thinks = 1.9

const body = still(46, 56, ({ d, disk, line }, w, h) => {
  // Cast in plaster and let into the wall; weed grows on its ears.
  d(ink, 20, 8, 26, 47)
  d(plaster[0], 21, 9, 25, 45)
  disk(ink, 24, 32, 18, 23)
  disk(plaster[1], 24, 32, 17, 22)
  disk(plaster[2], 22, 30, 13, 19)
  for (let v = 0; v < 5; v++)
    for (let u = 0; u < 5 - (v % 2); u++) {
      d(plaster[1], 12 + u * 5 + (v % 2) * 2, 36 + v * 3, 4)
      d(plaster[3], 13 + u * 5 + (v % 2) * 2, 35 + v * 3, 1)
    }
  for (const [a, b] of [
    [9, 15],
    [38, 32],
  ]) {
    line(ink, a, 2, b, 13, 5)
    line(plaster[2], a + 1, 4, b + 1, 13, 3)
  }
  for (let v = 0; v < 13; v++) d(weed[1 + (v % 2)], 37 + R(1.5 * Math.sin(v * 0.7)), 4 + v, 2)
  // It sits on a bracket.
  d(ink, 4, h - 6, 42, 6)
  d(plaster[2], 5, h - 5, 41, 4)
  d(plaster[3], 5, h - 5, 41)
})

function face(it, { d, disk }, w) {
  const [x, y] = [R(it.x), R(it.y)]
  const blink = it.wink > 0
  const [u, v] = it.eye
  for (const a of [-9, 6]) {
    disk(ink, x + a, y - 36, 7)
    disk(plaster[3], x + a, y - 36, 6)
    disk(cream, x + a, y - 36, 4)
    if (blink || it.mind === 'thinks') d(plaster[1], x + a - 5, y - 41, 11, it.mind === 'thinks' ? 5 : 9)
    d(ink, x + a - 1 + u, y - 37 + v, 3, 4)
  }
  // The beak: a slot to the left, and wide open for good once it has given away what it had.
  const open = w.kept(it) ? 15 : it.mind === 'thinks' ? 1 : R(5 + 5 * it.gape)
  const top = y - 27
  d(ink, x - 16, top, 21, open + 6)
  d(plaster[3], x - 15, top + 1, 19, 2)
  d('#0d1426', x - 15, top + 3, 19, open)
  d(plaster[2], x - 14, top + 3 + open, 17, 2)
}

const isFish = (one) => one.fish && one.title && !one.gone
const sequelOf = (it) => (it.sequel ??= it.land.things.find((one) => one.what === 'sequel'))

const kind = {
  layer: -1,
  reach: 26,
  sign: { x: -14, y: -10 },
  start(it) {
    it.mind = null
    it.for = it.wink = it.gape = 0
    it.eye = [0, 0]
    it.has = null
  },
  seat: (it) => [R(it.x) - 9, R(it.y) - 9],
  step(it, w, dt) {
    it.wink = w.ticks % 610 === 0 ? 0.16 : Math.max(0, it.wink - dt)
    const h = w.hero
    const near = w.awake.find(
      (one) => isFish(one) && Math.hypot(one.x - it.x + 20, one.y - it.y + 18) < 60,
    )
    const look = near ?? h
    const [u, v] = [look.x - it.x, look.y - 20 - it.y + 36]
    const far = Math.hypot(u, v) || 1
    it.eye = [R((2 * u) / far), R((2 * v) / far)]
    it.gape += ((near ? 1 : 0) - it.gape) * Math.min(1, dt * 6)
    if (w.kept(it)) return offers(it, w)
    if (it.mind === 'thinks') return ponder(it, w, dt)
    if (near && Math.hypot(near.x - it.x + 16, near.y - it.y + 18) < 17) spit(it, w, near)
  },
  prompt: () => null,
  // Only what is still a book down here.
  wants: (it, w, one) => (!w.kept(it) && !it.mind && one.title ? 'Give' : null),
  use(it, w) {
    const one = w.carried
    w.carried = null
    one.gone = true
    it.book = one
    it.mind = 'thinks'
    it.for = 0
    w.noise('muffled', it.x - 10, it.y - 20)
    return 'drop'
  },
  paint(it, b, w) {
    const shake = it.mind === 'thinks' && it.for > 1.2 && !w.reduced ? R(Math.sin(it.for * 40)) : 0
    body(b.ctx, it.x + shake, it.y)
    face(it, b, w)
    // A bubble for a thought, and then a larger one.
    if (it.mind === 'thinks')
      for (const [from, u, v, r] of [
        [0.3, -4, -58, 2],
        [0.7, 2, -66, 3],
        [1.1, 12, -78, 6],
      ])
        if (it.for > from) {
          b.disk('#b7e3d0', R(it.x) + u, R(it.y) + v, r)
          b.disk('#1f6f78', R(it.x) + u, R(it.y) + v, r - 1)
        }
  },
}

function spit(it, w, one) {
  one.x = it.x - 22
  one.dir = -1
  one.goalX = one.way = null
  w.noise('pop', it.x - 14, it.y - 18)
  const colors = ['#d5f2dc', '#5fb3ae']
  w.puff({ x: it.x - 18, y: it.y - 18, vx: -90, vy: -10, spread: 26, count: 9, gravity: -40, colors })
  // As far as it can: a short way, it has done this for years.
  for (let n = 0; n < 44; n++) {
    const x = one.x - 1
    if (w.plane.filled(R(x - one.w / 2), one.y - one.h, one.y, false, wet)) break
    one.x = x
  }
}

function ponder(it, w, dt) {
  it.for += dt
  if (it.for < thinks) return
  it.mind = null
  // The book goes where it belongs, and is entered as returned.
  it.book.gone = false
  w.begin(it.book)
  it.book = null
  w.noise('clack', it.x - 10, it.y - 20)
  w.noise('bubble', it.x - 10, it.y - 20, { size: 2 })
  w.puff({
    x: it.x - 14,
    y: it.y - 18,
    vx: -30,
    vy: -40,
    spread: 40,
    count: 16,
    gravity: -50,
    colors: ['#d5f2dc'],
  })
  done(w, it, { x: it.x - 8, y: it.y - 18 })
}

/** It holds it out until somebody takes it. */
function offers(it, w) {
  const one = sequelOf(it)
  if (!one || one.gone || one === w.carried || holderOf(one)) return
  if (Math.abs(one.x - one.homeX) > 2 || Math.abs(one.y - one.homeY) > 40) return
  one.page = undefined
  one.shut = false
  entrust(w, one, it)
  one.slipX = one.slipY = 0
}

/** Its square is the last one before the wall. */
export const wetOwl = (options) => ({ kind, w: 46, h: 56, page: wet, ...options })

const cover = ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#27506e', 1, 1, w - 2, h - 5)
  d('#5fb3ae', 1, 1, w - 2)
  d('#1c3a5a', 1, 1, 2, h - 2)
  d(cream, 3, h - 5, w - 4, 3)
  d('#d6a066', 3, h - 4, w - 4)
  d('#1c3a5a', 1, h - 2, w - 2)
  // Two whales, one of them small.
  d(cream, 5, 3, 7, 3)
  d(cream, 11, 2, 2, 2)
  d(cream, 9, 7, 4, 2)
  d(cream, 13, 6, 1, 2)
}

/** Volume Two. It is a book, a real one: thick, and no fish. */
export function sequel({ title, ...more }) {
  const made = load({
    id: 'sequel',
    name: 'sequel',
    w: 16,
    h: 14,
    paint: cover,
    solid: true,
    start: (it) => (it.shut = true),
    ...more,
  })
  const { use, prompt, paint, step, box } = made.kind
  Object.assign(made.kind, {
    // Nobody knows of it before the owl opens its beak.
    prompt: (it) => (it.shut ? null : prompt(it)),
    paint: (it, b, w, t) => it.shut || paint(it, b, w, t),
    step: (it, w, dt) => it.shut || step(it, w, dt),
    box: (it, w) => (it.shut ? null : box(it, w)),
    use(it, w, h) {
      const answer = use(it, w, h)
      if (w.carried === it) w.say(title, it, { murmur: true })
      return answer
    },
  })
  return made
}
