import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { summon } from '../../kit/parts/rides/motion.js'
import { board } from '../../kit/parts/rides/trip.js'

const R = Math.round
const gravity = 700
const enough = 4
// Seconds from one lump to the next, and how long the paws are out with one.
const beat = 1.5
const shove = 0.45

const lump = still(16, 12, (b) => {
  b.d(ink, 2, 2, 12, 9)
  b.d(ink, 1, 4, 14, 6)
  b.d('#5a2f4c', 2, 4, 12, 6)
  b.d('#7a3f49', 3, 3, 9, 5)
  b.d('#c57351', 4, 3, 5, 1)
  b.d('#c57351', 3, 5, 2, 1)
  b.d('#d6b28c', 10, 6, 2, 1)
})

// Where the earth comes out of the wall: a round hole that has been widened with a spoon.
const mouthOf = still(34, 30, (b) => {
  b.disk('#5a2f4c', 17, 16, 15, 13)
  b.disk(ink, 17, 16, 13, 11)
  b.disk('#150c1c', 17, 17, 12, 10)
  b.d('#c57351', 9, 4, 11, 1)
  b.d('#c57351', 5, 7, 3, 1)
})

const funnel = still(38, 40, (b) => {
  // Into this it falls at the other end, and nobody has asked where it goes from there.
  for (let v = 0; v < 18; v++) {
    const half = 17 - R(v * 0.6)
    b.d(ink, 19 - half - 1, 6 + v, 2 * half + 2, 1)
    b.d('#54303f', 19 - half, 6 + v, 2 * half, 1)
    b.d('#7b4442', 19 - half, 6 + v, R(half * 1.1), 1)
    b.d('#a65d4a', 19 - half, 6 + v, 3, 1)
  }
  b.d(ink, 0, 3, 38, 4)
  b.d('#d08a5c', 1, 4, 36, 2)
  b.d('#ffcc87', 1, 4, 20, 1)
  b.d(ink, 13, 24, 13, 16)
  b.d('#7b4442', 14, 24, 11, 16)
  b.d('#a65d4a', 14, 24, 3, 16)
  b.d(ink, 11, 30, 17, 4)
  b.d('#8d7b7a', 12, 31, 15, 2)
})

const upper = (it) => ({ x: it.ride.x + 36 * (it.ride.side ?? 1), y: it.ride.ends[1].y })
const rest = (it) => it.ride.s < 1 && it.ride.bound === null && !it.ride.trip

/** The fourth lump: hers goes up, with whoever is in it. */
function rise(it, w) {
  const { ride } = it
  done(w, it, { x: ride.x, y: ride.y - 24 })
  it.rose = w.time
  w.call('clank', ride.x, ride.y - 40, it, 260)
  if (w.hero.ground === ride && !w.hero.ride) board(ride, w, w.hero, 0)
  else summon(ride, 1)
}

function fall(it, w, one, dt) {
  one.vy += gravity * dt
  one.y += one.vy * dt
  one.x += one.vx * dt
  const tub = upper(it)
  const left = one.vx < 0
  const goal = left ? tub.y - 12 : it.y + 6
  if (one.y < goal) return false
  w.noise('thud', one.x, one.y, { soft: true, range: 260 })
  w.puff({ x: one.x, y: one.y - 4, vy: -40, spread: 30, count: 6, colors: ['#c57351', '#7a3f49'] })
  if (!left || w.on(it.land, it.sets)) return true
  it.n++
  it.ride.jolt = 0.2
  w.noise('knock', tub.x, tub.y - 50, { pitch: 0.7 + 0.15 * it.n })
  if (it.n >= enough) rise(it, w)
  return true
}

const kind = {
  always: true,
  layer: 0,
  start(it, w) {
    it.lumps = []
    it.n = w.on(it.land, it.sets) ? enough : 0
    it.shown = it.n
    it.next = it.rose = 0
    it.pushed = -9
    it.ride = it.belt = null
    for (const part of it.parts ?? []) w.remove(part)
    it.parts = [w.add(it.land, { kind: before, of: it, x: it.x, y: it.y, w: 400, h: 240, free: true })]
  },
  step(it, w, dt) {
    const find = (id) => it.land.things.find((one) => one.name === id)
    if (!it.ride) {
      it.ride = find(it.runs[0])
      it.belt = find(it.runs[1])
      it.rider = find(it.runs[2])
      const { x, y } = it.ride.ends[0]
      // It only lets her climb in. The earth belongs to the works,
      // so the step carries no wiring of its own.
      const step=w.add(it.land,{kind:footboard,x:x+10,y,w:16,h:40})
      Object.defineProperty(step,'works',{value:it})
      it.parts.push(step)
    }
    const { belt } = it
    it.shown += Math.max(-dt * 5, Math.min(dt * 5, it.n - it.shown))
    const [left, right, top] = [belt.x - belt.w / 2, belt.x + belt.w / 2, belt.y - 16]
    it.next -= dt
    if (it.next <= 0) {
      it.next = beat
      it.pushed = w.time
      it.lumps.push({ x: it.x, y: top - 3, vx: 0, vy: 0, on: false })
      if (w.near?.(it) ?? true) w.noise('dig', it.x, top, { soft: true, range: 240 })
    }
    it.lumps = it.lumps.filter((one) => {
      if (one.vx) return !fall(it, w, one, dt)
      one.y = Math.min(top, one.y + 30 * dt)
      one.x += belt.pace * dt
      if (one.x < left - 3 || one.x > right + 3)
        Object.assign(one, { vx: Math.sign(belt.pace) * 34, vy: -40 })
      return true
    })
    // He stays where his lunch is, and she gets the side where there is no tea.
    if (it.rider) Object.assign(it.rider, { x: R(it.ride.x) - 5, y: R(it.ride.y) - 5 })
    const { trip } = it.ride
    if (trip && !trip.aside) trip.aside = 7
    // Up there she hops over the other shaft, onto a belt that by then goes her way again.
    const lands = trip?.phase === 'out' && it.ride.s > 1
    if (lands) trip.spot = { x: left + 10, y: top }
    if (lands || (it.rose && it.ride.s > it.ride.line.length - 1)) {
      it.rose = 0
      if (w.on(it.land, belt.reverse)) w.set(it.land, belt.reverse, false)
    }
  },
  paint(it, b, w) {
    if (!it.belt) return
    const { belt } = it
    const top = belt.y - 16
    mouthOf(b.ctx, it.x, top + 3)
    // Two paws with the next one, back again before anybody has seen whose.
    const s = (w.time - it.pushed) / shove
    if (s < 1 && !w.reduced) {
      const out = R(7 * Math.sin(Math.PI * s))
      for (const side of [-1, 1]) {
        b.d(ink, it.x + side * 7 - 3, top - 12 + out, 6, 8)
        b.d('#f39b9b', it.x + side * 7 - 2, top - 11 + out, 4, 6)
        b.d('#c06a78', it.x + side * 7 - 2, top - 7 + out, 4, 1)
      }
    }
    funnel(b.ctx, belt.x + belt.w / 2 + 20, it.y)
  },
}

// What moves is before the belt and the tubs, and so is the wire with the four beads.
const before = {
  always: true,
  layer: 2,
  paint({ of: it }, b) {
    if (!it.ride?.ends) return
    for (const one of it.lumps) lump(b.ctx, R(one.x), R(one.y))
    const { ride } = it
    const [x, y] = [R(ride.x + 18 + 62 * (ride.side ?? 1)), R(ride.wheelY) + 12]
    b.d(ink, x - 1, y - 6, 3, 56)
    b.d('#c9b3a8', x, y - 6, 1, 56)
    for (const v of [-7, 49]) {
      b.d(ink, x - 5, y + v, 11, 4)
      b.d('#d08a5c', x - 4, y + v + 1, 9, 2)
    }
    for (let n = 0; n < enough; n++) {
      // The last one lies lowest. What has come down is weight.
      const down = Math.max(0, Math.min(1, it.shown - n))
      const v = R(y + (enough - 1 - n) * 7 + down * 22)
      b.disk(ink, x, v, 5, 4)
      b.disk(down === 1 ? '#ff9a51' : '#9f514b', x, v, 4, 3)
      b.d(down === 1 ? '#fff3bb' : '#d08a5c', x - 2, v - 2, 2, 1)
    }
  },
}

const footboard = {
  layer: -1,
  reach: 8,
  paint({x,y,works},b,w){
    if(w.on(works.land,works.sets)||!rest(works)) return
    // His place is on the left. A little folding brass step hangs from the free side.
    b.d(ink,x-7,y-4,16,4)
    b.d('#d08a5c',x-6,y-3,14,2)
    for(const u of [-4,0,4]) b.d('#ffcc87',x+u,y-3,2,1)
  },
  // Before the fourth lump there is nothing to ride yet, but room beside him.
  prompt: ({ works }, w) =>
    !w.on(works.land, works.sets) && rest(works) && w.hero.ground !== works.ride ? 'Climb in' : null,
  first: () => 30,
  wants: (it, w) => footboard.prompt(it, w),
  use({ works }, w, h) {
    const { ride } = works
    const from = { x: h.x, y: h.y }
    let spent = 0
    h.ride = {
      land: works.land.id,
      stance: 'stand',
      step(hero, input, dt) {
        spent += dt
        const u = Math.min(1, spent / 0.3)
        hero.x = from.x + (ride.x + 7 - from.x) * u
        hero.y = from.y + (ride.y - 5 - from.y) * u - 64 * u * (1 - u)
        hero.vx = hero.vy = 0
        if (u < 1) return
        hero.ride = null
        hero.ground = ride
        hero.lastFloor = hero.y
      },
    }
    h.ground = h.hold = null
    w.noise('step wood', ride.x, ride.y)
    return 'operate'
  },
}

/**
 * Where the moles' earth goes round: lumps come out of the wall onto a belt and fall into a funnel at its
 * end, or, when it runs the other way, into the upper of two tubs. The fourth sets the signal and sends the
 * other tub up. `runs` names the ride, the belt and who has his lunch in the ride; its square is the hole in the wall.
 * @param {{ runs: string[], sets: string, [more: string]: any }} options
 */
export const earthworks = ({ of, sets, ...more }) => ({
  kind,
  of,
  sets,
  w: 40,
  h: 40,
  free: true,
  ...more,
})
