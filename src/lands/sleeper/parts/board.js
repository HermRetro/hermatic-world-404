import { cream, ink, peach } from '../../../art/brush.js'
import { hands } from '../../kit/stance.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { hillAt, slats, side } from '../country/slats.js'
import { copy, tag } from './postcard.js'
import { allMeet, meet } from '../fits.js'
import { lineOf, printed } from '../line.js'

// The board in the Works. Whoever moves a slat on it moves the country: what hangs on a hook is what comes in
// at the front for that place in the line. A slat she takes down is above her head until she hangs it
// somewhere else, and what hung there comes along the chain to the empty hook. So there is always one on
// every hook, and if she walks off with one it goes back by itself.
const count = 13
export const long = count * side
const flying = 0.55
const patience = 0.5
const tall = 40

const orderOf = (land) => land.kept.order
const hookX = (it, hook) => it.x - long / 2 + (hook + 0.5) * side
const railY = (it) => it.y - 58
const slatY = (it) => it.y - 52

const swapped = (order, a, b) => {
  const list = [...order]
  ;[list[a], list[b]] = [list[b], list[a]]
  return list.join('')
}

/** Whether what hangs on a hook goes by like that already. Until then there is chalk on it. */
const chalked = (land, hook) => lineOf(land).hooks[hook] !== orderOf(land)[hook]

/** The hook she stands under, or null. */
function under(it, h) {
  if (h.ride || h.hold || h.low || Math.abs(h.y - it.y) > 6) return null
  const hook = Math.floor((h.x - (it.x - long / 2)) / side)
  return hook >= 0 && hook < count ? hook : null
}

function holds(it, w, slat) {
  const h = w.hero
  it.held = slat
  if (slat) h.holds = 'carry'
  else if (h.holds === 'carry') h.holds = undefined
}

/** A slat runs along the chain from one place to its hook. */
function fly(it, w, hook, x, y) {
  it.flights.set(hook, { x, y, t: w.reduced ? flying : 0 })
}

function putBack(it, w) {
  const { hook } = it.held
  const { load } = hands(w.hero)
  holds(it, w, null)
  fly(it, w, hook, load.x, load.y - side)
  w.noise('ratchet', hookX(it, hook), slatY(it))
}

function hang(it, w, hook) {
  const { land, held } = it
  const from = held.hook
  holds(it, w, null)
  if (hook === from) return w.call('knock', hookX(it, hook), slatY(it), it, 140)
  land.kept.order = swapped(orderOf(land), hook, from)
  fly(it, w, from, hookX(it, hook), slatY(it))
  it.drop = { hook, at: w.time }
  w.call('knock', hookX(it, hook), slatY(it), it, 200)
  w.noise('ratchet', hookX(it, from), slatY(it))
  w.save()
  it.onHang?.(it, w)
  if (allMeet(orderOf(land)) && !w.kept(it)) it.due = w.time + (w.reduced ? 0.2 : 0.9)
}

/** Hangs all of them as somebody has written it down. */
export function hangAll(it, w, order = printed) {
  const { land } = it
  const before = orderOf(land)
  if (it.held) putBack(it, w)
  if (before === order) return false
  for (const [hook, letter] of [...order].entries())
    if (before[hook] !== letter) fly(it, w, hook, hookX(it, before.indexOf(letter)), slatY(it))
  land.kept.order = order
  it.due = null
  w.noise('ratchet', it.x, slatY(it))
  w.save()
  return true
}

const kind = {
  layer: -1,
  reach: 2,
  toolPoint: it => it.hook===null?null:{x:hookX(it,it.hook),y:slatY(it)+side/2},
  acceptsTool: it => it.hook!==null,
  touchedBy: {
    ink(it,w) {
      return copy(it,w,it.held?.letter ?? orderOf(it.land)[it.hook])
    },
    lens(it,w) {
      it.trace=w.time+12
      w.noise('lens-click', hookX(it,it.hook),slatY(it))
    },
  },
  start(it) {
    Object.assign(it, { held: null, due: null, drop: null, shone: null, hook: null })
    it.flights = new Map()
    it.sign = { x: 0, y: -62 }
  },
  step(it, w, dt) {
    const h = w.hero
    it.hook = under(it, h)
    if (it.hook !== null) it.sign.x = hookX(it, it.hook) - it.x
    for (const [hook, one] of it.flights) {
      one.t += dt
      if (one.t < flying) continue
      it.flights.delete(hook)
      w.noise('tick', hookX(it, hook), slatY(it))
    }
    if (it.held) {
      it.held.away = it.hook === null ? it.held.away + dt : 0
      h.holds = 'carry'
      if (it.held.away > patience || w.carried || w.rewinding || h.hold || h.ride) putBack(it, w)
    }
    if (it.due !== null && w.time > it.due) {
      it.due = null
      if (allMeet(orderOf(it.land)) && done(w, it, { y: it.y - 40 })) {
        it.shone = w.time
        it.onFits?.(it, w)
      }
    }
  },
  prompt(it, w) {
    if (it.hook === null) return null
    if (it.held) return 'Hang'
    return orderOf(it.land)[it.hook] === 'x' ? null : 'Take'
  },
  wants: () => null,
  use(it, w) {
    if (it.held) {
      hang(it, w, it.hook)
      return 'drop'
    }
    it.flights.delete(it.hook)
    holds(it, w, { hook: it.hook, letter: orderOf(it.land)[it.hook], away: 0 })
    w.noise('tick', hookX(it, it.hook), slatY(it))
    return 'lift'
  },
  paint(it, b, w) {
    const order = orderOf(it.land)
    plank(b.ctx, it.x, it.y - 20)
    for (let hook = 0; hook < count; hook++) {
      const x = hookX(it, hook) - side / 2
      const empty = it.held?.hook === hook || it.flights.has(hook)
      if (!empty && (order[hook] !== 'x' || w.kept(it))) {
        const near = it.hook === hook && !it.held
        b.d('#ffcc87', x + side / 2, slatY(it) - 5, 1, near ? 6 : 5)
        slats[order[hook]].flat(b.ctx, x, slatY(it) + (near ? 1 : 0))
        if (chalked(it.land, hook)) chalk(b, x, slatY(it))
      } else if (it.held && it.hook === hook) aim(b, x, slatY(it))
      if (hook) join(b, it, w, order, hook, x)
    }
    for (const [hook, one] of it.flights) {
      const u = Math.min(1, one.t / flying)
      const k = u * u * (3 - 2 * u)
      const x = one.x + (hookX(it, hook) - one.x) * k
      const y = one.y + (slatY(it) - one.y) * Math.min(1, k * 2)
      b.d(ink, Math.round(x), railY(it), 1, Math.round(y) - railY(it))
      if (order[hook] !== 'x' || w.kept(it)) slats[order[hook]].flat(b.ctx, x - side / 2, y)
    }
    if (it.hook!==null && w.time<it.trace) {
      const projected = it.held ? swapped(order,it.held.hook,it.hook) : order
      trace(b,it,projected)
    }
    if (w.time-it.pressed<2 && it.land.state.card)
      tag(b, it.x - long/2 + 3, slatY(it)+side, it.land.state.card,true)
    shine(b, it, w, order)
  },
  near(it, b, w) {
    if (!it.held) return
    const { load } = hands(w.hero)
    b.d(ink, load.x - side / 2 - 1, load.y - side - 1, side + 2, side + 2)
    slats[it.held.letter].flat(b.ctx, load.x - side / 2, load.y - side)
  },
}

// A long plank of dark walnut with a rail, a chain and thirteen hooks. What once was printed under it has gone.
const plank = still(long + 28, tall + 8, ({ d }, w, h) => {
  d(ink, 0, 0, w, h - 4)
  d('#3a2233', 1, 1, w - 2, h - 6)
  d('#5c344a', 1, 1, w - 2, 2)
  for (let x = 9; x < w - 6; x += 47) d('#2a1830', x, 4, 1, h - 10)
  d('#2a1830', 12, 11, w - 24, side + 4)
  d(ink, 4, 4, w - 8, 4)
  d('#ed965b', 5, 5, w - 10, 1)
  for (let x = 6; x < w - 6; x += 4) d('#ffcc87', x, 6, 2, 1)
  for (let n = 0; n < count; n++) {
    const x = 14 + n * side + side / 2
    d(ink, x - 2, 3, 5, 9)
    d('#ffcc87', x - 1, 4, 3, 2)
    d('#d4825f', x, 6, 1, 5)
  }
  for (const x of [2, w - 9]) {
    d(ink, x, h - 10, 7, 9)
    d('#ed965b', x + 1, h - 9, 5, 5)
  }
})

// Not true yet: two strokes of chalk across the corner, rubbed out by whatever comes by.
function chalk({ d }, x, y) {
  for (let n = 0; n < 7; n++) {
    d(cream, x + 2 + n, y + 9 - n)
    d(cream, x + 5 + n, y + 11 - n)
  }
  for (let n = 0; n < side; n += 4) d(cream, x + n, y + side, 2, 1)
}

function aim({ d }, x, y) {
  for (let n = 0; n < side; n += 5)
    for (const [u, v, w, h] of [
      [n, 0, 3, 1],
      [n, side - 1, 3, 1],
      [0, n, 1, 3],
      [side - 1, n, 1, 3],
    ])
      d(peach, x + u, y + v, w, h)
}

/** Whether two that hang side by side have gone by like that, without a click. */
function settled(it, w, order, hook) {
  if (it.held?.hook === hook || it.held?.hook === hook - 1) return false
  if (it.flights.has(hook) || it.flights.has(hook - 1)) return false
  if (chalked(it.land, hook) || chalked(it.land, hook - 1)) return false
  return meet(order[hook - 1], order[hook])
}

// Between two slats there is a dark crack. Where two have gone by and nothing clicked, Wyn has tied a ribbon.
function join({ d }, it, w, order, hook, x) {
  const y = slatY(it)
  if (!settled(it, w, order, hook)) return d(ink, x, y, 1, side)
  d(ink, x - 5, y - 4, 11, 7)
  for (const s of [-1, 1]) {
    d('#d0564e', x + (s < 0 ? -4 : 2), y - 3, 3, 4)
    d('#ff8a6d', x + (s < 0 ? -4 : 2), y - 3, 3, 1)
  }
  d('#a03c46', x - 1, y - 2, 3, 3)
  d('#d0564e', x - 2, y + 2, 1, 3)
  d('#d0564e', x + 2, y + 2, 1, 4)
}

// Light leaks under the rail where the two cut edges would meet. Read
// through the gap and back round to the first hook. The ribbons above
// still wait for an actual journey through the country.
function trace({d}, it, order) {
  const hooks=Array.from(order, (letter,n)=>letter==='x'?null:n).filter(n=>n!==null)
  const y=railY(it)-1
  for(const [n,hook] of hooks.entries()) {
    const next=hooks[(n+1)%hooks.length]
    const right=hookX(it,hook)+side/2
    const left=hookX(it,next)-side/2
    if(meet(order[hook],order[next])) {
      for(const x of [right-6,left]) d('#9ef4d0',x,y,6,2)
    } else {
      d(peach,right-4,y-1,2,2)
      d(peach,left+2,y+1,2,2)
    }
  }
}

// All of it is one line again, and a light runs along it.
function shine({ d }, it, w, order) {
  if (it.shone === null) return
  const age = w.time - it.shone
  if (age > 3.2) return
  const far = w.reduced ? long : age * 150
  const [x, y] = [it.x - long / 2, slatY(it)]
  for (let u = 0; u < long; u++) {
    const near = w.reduced ? 1 : 1 - Math.abs(far - u) / 60
    if (near <= 0) continue
    const letter = order[Math.floor(u / side)]
    if (letter === 'x') continue
    d(near > 0.5 ? cream : peach, x + u, y + hillAt(letter, u % side) - 1, 1, near > 0.5 ? 2 : 1)
  }
}

/**
 * The board. Its square is the floor below its middle.
 *
 * - `onHang(it, w)` after she has hung a slat somewhere else
 * - `onFits(it, w)` once, when all of it is right
 * @param {any} options
 */
export const board = (options) => ({ kind, w: long, h: 34, free: true, ...options })
