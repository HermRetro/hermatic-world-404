import { chime } from '../../kit/parts/tapes/chime.js'
import { done } from '../../kit/parts/finds/done.js'
import { hand } from '../../kit/parts/loads/load.js'
import { size } from '../../kit/tiles.js'
import { drawHouse } from '../look/slabs.js'
import { hut } from '../look/index.js'
import { slab } from './slab.js'

// Ori's house, with the ground it stands on: the largest slab there is. One iron pin holds it, from below, and
// it only leaves for somebody who sits down at its far end to look at the evening. Where the needle and the
// island nearly meet it fits between the two, and there it stays.
const map = `
::::::%%%%%%%:::::::::::::
::::::%.....%:::::::::::::
::::::%.....%:::::::::::::
::::::.......:::::::::::::
::::::.......:::::::::::::
::::::.......b::::::::::::
##########################
`
const things = {
  // One can ring for home from anywhere up here.
  b: { ...chime({ look: 'triangle', range: 256 }), id: 'house-bell' },
}
// Seconds she has to sit there, and how far from the end that may be.
const sits = 2
const end = 72
// On the needle it slides on, slowly, as long as somebody leans out to the right, until so many of its squares
// lie under the island.
const [floor, goal] = [61, 153]
const slide = 20
const leant = 0.12

const right = (it) => (it.x + it.w / 2 - it.land.left) / size
const onNeedle = (it) => it.mode === 'lies' && Math.abs(it.y - it.land.top - floor * size) < 3

/** Whatever lies on the needle lies on the house from now on, a little aside from where people live. */
function takesUp(it, w) {
  for (const one of w.awake) {
    if (one.what === undefined || one === w.carried || one.gone || w.rests(one.under, it)) continue
    const under = Math.abs(one.x - it.x) < it.w / 2 + 8 && one.y > it.y - 2 && one.y - one.h < it.y + 12
    if (!under) continue
    const [x, y] = [it.x - it.w / 2 + 34 + 26 * it.taken++, it.y - size]
    hand(w, one, Math.round(x), Math.round(y))
    // So far from her it sleeps, and still comes along.
    it.freight.add(one)
  }
}

function settle(it, w) {
  it.stays = true
  w.glide(it, it.land.left + goal * size - it.w / 2, it.y)
  w.call('thud', it.x + it.w / 2, it.y, it, 500)
  done(w, it, { x: it.x + it.w / 2 - 40, y: it.y - 8, sets: 'held' })
}

function onward(it, w, dt) {
  const h = w.hero
  const off = w.rests(h.ground, it) ? (h.x - it.x) / (it.w / 2) : 0
  if (off > leant) {
    const far = Math.min(slide * dt, (goal - right(it)) * size)
    // If she sits where the island comes down it stops for her, and earth trickles on her head.
    const moves = w.glide(it, it.x + far, it.y)
    if (w.ticks % 24 === 0) {
      w.noise(moves ? 'rustle' : 'creak', it.x, it.y)
      const [x, y, vy] = moves ? [it.x + 60, it.y, 0] : [h.x + 12, h.y - 34, 40]
      if (!w.reduced)
        w.puff({ x, y, vy, wide: moves ? 80 : 10, count: 4, spread: 20, colors: ['#fff3e2', '#cfbcc2'] })
    }
  }
  // The rounded underside of the island takes the last of it.
  if (goal - right(it) < 0.3) settle(it, w)
}

function wrap(parts) {
  const [it, ...crew] = parts
  const base = it.kind
  const kind = {
    ...base,
    start(one, w) {
      one.stays = w.on(one.land, 'held')
      // Where it was built, and where it has been at home since it found something to hold.
      one.first ??= [one.homeX, one.homeY]
      ;[one.homeX, one.homeY] = one.first
      one.corner = one.stays ? [goal - 26, floor - 7] : null
      base.start(one, w)
      Object.assign(one, { sat: 0, taken: 0 })
      if (one.stays) one.mode = 'lies'
    },
    step(one, w, dt) {
      if (!one.stays) {
        const h = w.hero
        const out = h.x - one.x > one.w / 2 - end && w.rests(h.ground, one)
        one.sat = out && h.sit > 0 ? one.sat + dt : 0
        // Getting up from the bench is enough here: nobody has to leave the house for another try.
        if (one.mode === 'home' && !h.sit) one.tired = false
        if (one.mode === 'flies') takesUp(one, w)
      }
      base.step(one, w, dt)
      if (one.mode === 'home') one.taken = 0
      // Whoever walks behind her comes in with her while it stands.
      one.firm = one.mode === 'home' || one.stays
      if (!one.stays && onNeedle(one)) onward(one, w, dt)
    },
    hear(one, w, call) {
      if (!one.stays) base.hear(one, w, call)
    },
  }
  return [{ ...it, kind }, ...crew]
}

/** Its square is the thirteenth of the ground, in the row of the terrace. It leaves once `pin` is out. */
export const house = () =>
  wrap(
    slab({
      id: 'house',
      map,
      things,
      when: (w, it) => w.on(it.land, 'pin') && it.sat > sits,
      sink: 20,
      drift: 64,
      turn: 1.2,
      minds: false,
      draw: drawHouse,
      look: hut,
    }),
  )
