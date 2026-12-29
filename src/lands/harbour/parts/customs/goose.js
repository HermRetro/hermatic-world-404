import { ink } from '../../../../art/brush.js'
import { shiftX, shiftY } from '../../../kit/body.js'
import { goose } from '../../../kit/parts/creatures/fowl.js'
import { done } from '../../../kit/parts/finds/done.js'
import { toward } from '../../../kit/numbers.js'
import { size } from '../../../kit/tiles.js'
import { taken } from '../../furniture/kites.js'
import { hidden } from '../visitor/cloth.js'

// Customs. The goose clears every crate, but visitors are not on its list: whoever walks past it from the field is
// walked back. What it cannot see it cannot send back, and a cloth on two feet is only one more piece of freight.
const R = Math.round
const made = goose({})
const [quick, stroll] = [210, 70]
const out = 5 * size
// It flaps this high, and no higher.
const reach = 6 * size

const inYard = (it, h) =>
  h.x > it.homeX - 14 && h.x < it.end && h.y > it.homeY - reach && h.y < it.homeY + 8

function walkTo(it, x, pace, dt) {
  const to = Math.max(it.homeX, Math.min(it.end, x))
  const before = it.x
  it.x = toward(it.x, to, pace * dt)
  it.pace = Math.abs(it.x - before) > 0.01 ? pace : 0
  it.gait += Math.abs(it.x - before)
}

// Out she goes, over its shoulder as it were, and nobody is hurt.
function show(it, w, h) {
  it.cross = 0.01
  let left = Math.max(out, h.x - it.homeX + out)
  h.low = false
  h.vx = h.vy = 0
  h.ground = null
  h.hold = it.hold = {
    kind: 'customs',
    stance: 'sit',
    prompt: () => null,
    step(her, input, dt) {
      const step = Math.min(left, 260 * dt)
      left -= step
      her.vx = -step / dt
      her.dir = 1
      const free = shiftX(w, her, -step)
      shiftY(w, her, (left > out / 2 ? -60 : 90) * dt)
      if (left > 0 && free) return
      her.vx = 0
      her.hold = null
    },
  }
  w.noise('goose', it.x, it.y)
  w.noise('wings', it.x, it.y)
  w.puff({ x: h.x, y: h.y - 14, wide: 12, vy: -30, count: 8, life: 0.9, colors: ['#fff5d9', '#c5b6b1'] })
}

// The stamp comes down on the cloth, and from then on it is in the book.
function pass(it, w, h) {
  it.stamped = 1
  w.noise('knock', h.x, h.y - 20)
  w.shake = Math.max(w.shake ?? 0, 0.1)
  done(w, it, { sets: 'goose', x: h.x, y: h.y - 20 })
}

const customsKind = {
  ...made.kind,
  layer: 2,
  prompt: undefined,
  use: undefined,
  start(it) {
    Object.assign(it, {
      mood: 'sit',
      dir: -1,
      pace: 0,
      gait: 0,
      cross: 0,
      awe: 0,
      dreams: false,
      stamped: 0,
      inspecting: 0,
    })
    it.x = it.homeX
    it.end = it.homeX + it.long * size
    it.guest = false
  },
  regard() {},
  hear() {},
  push() {},
  step(it, w, dt) {
    const h = w.hero
    it.stamped = Math.max(0, it.stamped - dt)
    if (it.cross) it.cross = it.cross > 1.6 ? 0 : it.cross + dt
    // Whoever comes from the train has been stamped where they came from.
    if (h.x >= it.end) it.guest = true
    else if (h.x < it.homeX - 14) it.guest = false
    const here = inYard(it, h) && !h.ride
    if (w.kept(it) || it.guest) return nod(it, h, dt)
    // Freight is allowed. A paper kite let go at speed just before the
    // gate gets a thorough inspection while its owner slips past.
    it.inspecting = Math.max(0,it.inspecting - dt)
    if (!here) {
      const kite = taken(w)
      if (kite && kite.up > 0.8 && h.vx > 0 && it.homeX-h.x < 44 && it.homeX>h.x && !it.inspecting) {
        it.inspecting = 2.4
        w.noise('goose',it.x,it.y,{soft:true})
      }
      it.dir = Math.abs(h.x - it.x) < 200 ? Math.sign(h.x - it.x) || -1 : -1
      if (noon(w) && Math.abs(h.x - it.x) >= 60) return inspect(it, w, dt)
      return walkTo(it, it.homeX, stroll, dt)
    }
    if (it.inspecting) {
      it.dir = -1
      if (h.x > it.end - 2*size) pass(it,w,h)
      return walkTo(it,it.homeX,stroll,dt)
    }
    if (hidden(it.land)) return escort(it, w, h, dt)
    it.dir = Math.sign(h.x - it.x) || 1
    walkTo(it, h.x, quick, dt)
    if (!h.hold && Math.abs(h.x - it.x) < 26) show(it, w, h)
  },
  paint(it, b, w, t) {
    if (noon(w)) b.d('#0a1022', R(it.x) - 15, R(it.y), 31, 2)
    made.kind.paint(it, b, w, t)
    cap(it, b, w, t)
    if (it.inspecting) {
      const [x,y]=[R(it.x)-17,R(it.y)-43]
      b.d('#ffcc87',x,y-5,2,6)
      b.d('#fff3bb',x,y+3,2,2)
    }
  },
}

// At noon its shadow lies right under it and has no papers. It goes round it, again and again.
const noon = (w) => Math.abs(w.hour() - 12.4) < 0.7
function inspect(it, w, dt) {
  const side = Math.floor(w.time / 4) % 2 ? 1 : -1
  it.dir = -side
  walkTo(it, it.homeX + 24 + side * 16, stroll / 2, dt)
}

// It walks along beside the thing with the feet and looks at it from close by.
function escort(it, w, h, dt) {
  it.cross = 0
  it.dir = Math.sign(h.x - it.x) || 1
  walkTo(it, h.x - 24, stroll, dt)
  if (h.x > it.end - 2 * size) pass(it, w, h)
}

function nod(it, h, dt) {
  it.dir = Math.abs(h.x - it.x) < 200 ? Math.sign(h.x - it.x) || 1 : -1
  walkTo(it, it.homeX + it.desk * size, stroll, dt)
}

// A cap with a peak, worn wherever the head is.
function cap(it, b, w, t) {
  const waddle = it.pace ? R(Math.sin(it.gait * 0.3)) : 0
  const sway = it.cross && !w.reduced ? R(Math.sin(t * 6)) : 0
  const [u, v] = it.cross ? [19, -15] : [10, -26]
  const x = R(it.x) + waddle + it.dir * (u - 1)
  const y = R(it.y) + v + sway + 1
  b.d(ink, x - 5, y - 4, 10, 5)
  b.d('#2f4a7a', x - 4, y - 3, 8, 2)
  b.d('#5a7fae', x - 4, y - 3, 8, 1)
  b.d(ink, it.dir > 0 ? x + 2 : x - 7, y, 6, 2)
  b.d('#ffcc87', x + it.dir * 2 - 1, y - 2, 2, 1)
}

/** The goose of the customs. Its yard is `long` squares, its desk stands `desk` squares along. */
export const customs = ({ long = 16, desk = 13, ...more }) => ({
  ...made,
  kind: customsKind,
  long,
  desk,
  ...more,
})
