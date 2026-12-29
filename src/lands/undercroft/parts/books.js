import { cream, ink, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, load, release } from '../../kit/parts/loads/load.js'
import { speck } from '../../kit/paint/raster.js'
import { brass, iron, slab } from '../furniture/piece.js'

const R = Math.round

// ---- what one carries

// A folio, lying on its side: boards, pages, and a band of brass at the back.
function folio(cover, light, pages, wet) {
  return ({ d }, w, h) => {
    d(ink, 0, 0, w, h)
    d(cover, 1, 1, w - 2, h - 2)
    d(light, 1, 1, w - 2)
    d(pages, 4, 3, w - 5, h - 6)
    d(ink, w - 1, 3, 1, h - 6)
    for (let v = 4; v < h - 4; v += 2) d(wet ? '#5f7f96' : '#a9a0bd', 5, v, w - 7)
    d(brass[wet ? 2 : 3], 2, 2, 2, h - 4)
    if (!wet) return
    // It has drunk so much that it does not shut any more, and it shines.
    d('#a5d8d8', 6, 1, 5)
    d('#a5d8d8', w - 4, 2, 2)
    d('#5f7f96', 5, h - 2, 3)
  }
}
const kinds = {
  dry: folio('#8a4a5b', '#b8645f', '#e0cdb4', false),
  wet: folio('#2f4d68', '#6f9fb4', '#8fb4c4', true),
}
const drips = (it, b, w, t, x, y) => {
  if (w.reduced) return
  const k = (t * 0.7 + (it.homeX % 7) * 0.13) % 1
  if (k < 0.6) b.d('#a5d8d8', x + 5, y + R(20 * k * k), 1, 2)
}
// Leave a light volume under the leak, or stand with it over her
// head. Water wicks up its pages. It still fits through the same gap.
export const dryBook = (options) => load({ name: 'dry-book', w: 16, h: 9, paint: kinds.dry,
  start(it) { it.soaked=0; it.weight=1 },
  live(it,b,w,t,x,y) {
    if(!it.soaked)return
    const n=R(12*it.soaked)
    b.d('#5f8ba8',x-4,y-5,n,3)
    b.d('#a5d8d8',x-5,y-8,n,1)
    if(it.soaked===1)drips(it,b,w,t,x,y)
  }, ...options })
/** Twice as heavy as a dry one, and she feels it. */
export const wetBook = (options) =>
  load({ name: 'wet-book', w: 16, h: 11, weight: 2, paint: kinds.wet, live: drips, ...options })

// ---- where it is wanted

// The upper board of the lift has room for one more book, and beside it hangs what holds the lift up.
const place = { x: 6, y: -44 }
const hangs = 40
const rises = 74
const tries = 1.5

const heavy=(book)=>book?.what==='wet-book'||book?.soaked===1

const gap = {
  layer: 1,
  reach: 14,
  start(it, w) {
    it.lift = it.land.things.find((one) => one.id === 'undercroft/' + it.of)
    it.up = w.meets(it) ? 1 : 0
    it.has = null
    it.held = 0
  },
  prompt: () => null,
  wants: (it, w, one) =>
    !w.meets(it) && !it.has && (one.what === 'dry-book' || one.what === 'wet-book') ? 'Put in' : null,
  first: () => 30,
  seat: (it) => [R(it.lift.x) + place.x, R(it.lift.y) + place.y],
  use(it, w) {
    const book = w.carried
    w.carried = null
    entrust(w, book, it)
    it.held = 0
    w.call('knock', it.x, it.y - 40, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    const { has } = it
    const open = w.meets(it)
    // How high the weight wants to be: nearly nothing for a dry book, and that not for long.
    const goal = open || heavy(has) ? 1 : has && it.held < tries * 0.7 ? 0.32 : 0
    const before = it.up
    it.up += Math.sign(goal - it.up) * Math.min(Math.abs(goal - it.up), dt * (goal === 1 ? 0.8 : 0.35))
    if (R(before * 12) !== R(it.up * 12)) w.noise('chain', it.x + hangs, it.y - 40, { soft: true })
    if (!has) return
    it.held += dt
    if (heavy(has)) {
      if (it.up < 1) return
      release(w, has)
      w.remove(has)
      it.has = null
      w.call('thud', it.x + hangs, it.y - 80, it, 200)
      w.shake = Math.max(w.shake, 0.12)
      done(w, it, { x: it.x, y: it.y - 30, sets: it.when })
      return
    }
    if (it.held < tries) return
    // Too light. The lift comes up again with a jerk, and the book slides out of it.
    release(w, has)
    it.has = null
    has.y = it.y - 30
    has.vx = 90
    has.vy = -70
    w.call('clank', it.x, it.y - 40, it, 160)
    it.lift.jolt = 0.3
  },
  paint(it, b, w) {
    const { d } = b
    const { lift } = it
    const beam = R(lift.beam)
    const x = R(it.x) + hangs
    // An arm of the beam, a wheel on it, and a stone on a chain.
    d(ink, x - 18, beam, 27, 6)
    d('#9f514b', x - 18, beam + 1, 26, 4)
    d(peach, x - 18, beam + 1, 26)
    b.disk(ink, x, beam + 6, 6)
    b.disk(iron[2], x, beam + 6, 5)
    b.disk(brass[3], x, beam + 6, 2)
    const y = R(it.y) - 12 - R(rises * it.up)
    for (let v = beam + 12; v < y - 26; v += 5) {
      d(ink, x - 2, v, 4, 5)
      d(iron[(v - beam) % 2 ? 3 : 2], x - 1, v, 2, 4)
    }
    d(ink, x - 3, y - 29, 6, 5)
    d(brass[3], x - 2, y - 28, 4, 3)
    slab(b, x - 9, y - 24, 18, 24, iron)
    // Her size, cut into it: as heavy as she is, and a little more.
    d(iron[0], x - 2, y - 20, 4, 4)
    d(iron[0], x - 3, y - 16, 6, 7)
    d(iron[0], x - 3, y - 9, 2, 5)
    d(iron[0], x + 1, y - 9, 2, 5)
    d(iron[0], x + 5, y - 9, 1, 5)
    d(iron[0], x + 3, y - 7, 5)
    // The place in the shelf, as long as nothing is in it, and then the book that stays.
    const [u, v] = [R(lift.x) + place.x, R(lift.y) + place.y]
    if (Math.abs(lift.y - it.y) > 120) return
    if (!w.meets(it)) {
      if (it.has) return
      d(ink, u - 10, v - 13, 20, 13)
      d('#2a2544', u - 9, v - 12, 18, 11)
      d(brass[4], u - 10, v, 20, 2)
      d(cream, u - 4, v, 8)
      return
    }
    d(ink, u - 9, v - 12, 18, 12)
    d('#2f4d68', u - 8, v - 11, 16, 10)
    d('#6f9fb4', u - 8, v - 11, 16)
    d('#8fb4c4', u - 4, v - 8, 12, 5)
    d(brass[2], u - 7, v - 10, 2, 8)
  },
}
/** Beside and in the book lift with the id `of`: wants a book, and only a wet one is heavy enough for the signal in `when`. */
export const bookGap = (options) => ({
  kind: gap,
  w: 44,
  h: 40,
  free: true,
  always: true,
  era: 'now',
  ...options,
})

// ---- the damp half

const damp = {
  layer: -1,
  start: (it) => (it.next = 1),
  step(it, w, dt) {
    for(const one of w.among.loose) {
      if(one.what!=='dry-book'||heavy(one)||Math.abs(it.x-one.x)>it.w/2)continue
      if(one.y<it.y-50||one.y>it.y+2)continue
      one.soaked=Math.min(1,(one.soaked||0)+dt/2)
      if(one.soaked===1) {
        one.weight=2
        w.noise('splash',one.x,one.y)
      }
    }
    if ((it.next -= dt) > 0) return
    it.next = 1.7 + speck(R(w.time * 10), 3, 3)
    w.noise('drip', it.x, it.y - 10, { soft: true })
  },
  paint(it, { d }, w, t) {
    const [left, y] = [R(it.x - it.w / 2), R(it.y)]
    // The covers shine, and it runs from board to board.
    for (let u = 3; u < it.w - 6; u += 7) {
      const n = R(speck(u, 1, 7) * 6)
      d('#5f8ba8', left + u, y - 20 - n * 17, 3)
      d('#3f6078', left + u + 1, y - 19 - n * 17, 1, 5 + n)
    }
    for (let n = 0; n < 6; n++) {
      const u = left + 8 + n * R(it.w / 6)
      const k = w.reduced ? 1 : (t * 0.55 + speck(n, 2, 5)) % 1
      if (k < 0.5) d('#a5d8d8', u, y - 50 + R(200 * k * k), 1, 3)
      const wide = 7 + R(speck(n, 6, 5) * 9)
      d('#5f8ba8', u - wide, y, wide * 2, 1)
      d('#a5d8d8', u - R(wide / 2) + (k > 0.5 && k < 0.7 ? 2 : 0), y, R(wide / 2))
    }
    // Feet that begin in the middle of the floor and walk away from the water.
    for (let n = 0; n < 7; n++) d(n > 3 ? '#46587c' : '#6f9fb4', left - 9 - n * 13, y, 6 - (n >> 2), 1)
  },
}
export const dampness = (options) => ({ kind: damp, h: 60, free: true, ...options })
