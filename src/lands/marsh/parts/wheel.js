import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { bar, sweep } from '../../kit/parts/movers/machinery.js'
import { leap, mount } from '../../kit/parts/rides/motion.js'
import { foggy } from './sight.js'
import { middleOf, edgeOf } from './spot.js'

// The great wheel of the fair, twice: drowned up to its uppermost seat, and upright in the meadow it once stood
// in. Eight seats under scalloped roofs hang from it and always the right way up. One after the other it brings
// them to a place where somebody can get in, and waits there for a moment.
const R = Math.round
const seats = 8
// Keep the boarding step level with the meadow and leave room
// for her head under the ceiling at the top of the old page.
const span = (era) => 13 * 16 - (era==='then'?8:0)
const drop = 32
const lamps = 32

/** Eighths of a turn in a second, alone and with her, and how long a seat waits. */
const pace = { alone: 0.25, aboard: 0.25 }
const waits = { now: 3, then: 1.6 }

const paints = {
  now: {
    rim: ['#0a1626', '#3d7680', '#66a6a2'],
    cloth: ['#553f76', '#9f514b'],
    edge: '#c9b48c',
    wood: '#6d6262',
  },
  then: {
    rim: [ink, '#bf7161', '#ffcc87'],
    cloth: ['#c57351', '#fff3bb'],
    edge: '#ffcc87',
    wood: '#c57351',
  },
}

const angleOf = (n) => (n * 2 * Math.PI) / seats

/** Whether the drowned one turns by itself: at night, in fog, and always once somebody has seen to it. */
export function turns(land, w) {
  if (w.on(land, 'low')) return false
  if (land.state.borrowed>w.time) return true
  return w.on(land, 'wheel') || w.on(land, 'fair') || w.hour() >= 20 || w.hour() < 5.5 || foggy(land)
}

// ---- the hub

// The seat whose lamp blinks: whoever stays in it for a whole turn is kept at the top for a minute.
const blinking = 3
const minute = 60

/** Eighth by eighth she has gone all the way round in the seat that blinks, and hangs at the top now. */
function wholeTurn(it, w) {
  const { trip } = it
  trip.eighths = (trip.eighths ?? 0) + 1
  const top = (Math.floor(it.part) + trip.seat) % seats === 0
  return trip.seat === blinking && trip.eighths >= seats && top && !!w.hero
}

function stopAtTheTop(it, w) {
  it.part = Math.floor(it.part) % seats
  it.speed = 0
  it.trip.eighths = 0
  it.rest = it.view = minute
  w.noise('settle', it.x, it.axle - it.radius)
  const seat = it.land.things.find((one) => one.hub === it && one.n === blinking)
  done(w, seat)
}

function run(it, w, dt) {
  const aboard = !!it.trip && w.hero.ride === it.trip
  if (!aboard) it.trip = null
  const going = it.era === 'then' || turns(it.land, w)
  // Somebody's weight on a seat at rest lets it creak a little and swing back.
  it.sway = Math.max(0, it.sway - dt / 3)
  it.lit += Math.max(-dt, Math.min(dt * 0.8, (going ? 1 : 0) - it.lit))
  if (it.rest > 0) {
    it.rest -= dt
    // Up there it waits for nobody but her.
    if (it.view && (!aboard || it.rest <= 0)) it.view = it.rest = 0
    if (it.rest > 0 && (it.view || !(aboard && going))) return
    it.rest = 0
  }
  const at = it.part % 1
  if (!going && at === 0) return
  const fast = aboard ? pace.aboard : pace.alone
  // It slows into the place where it waits, unless she sits in it and wants to see something.
  const left = 1 - at
  const goal = aboard && going ? fast : Math.min(fast, 0.03 + left * 1.1)
  it.speed += Math.max(-dt * 0.4, Math.min(dt * 0.16, goal - it.speed))
  const before = it.part
  it.part += it.speed * dt
  if (Math.floor(before * 4) !== Math.floor(it.part * 4)) w.noise('creak', it.x, it.axle, { soft: true })
  if (Math.floor(before) === Math.floor(it.part)) return
  if (aboard && going) {
    if (wholeTurn(it, w)) stopAtTheTop(it, w)
    return
  }
  it.part = Math.floor(it.part) % seats
  it.speed = 0
  it.rest = waits[it.era]
  if (it.era === 'then') {
    // The little flag waits for her at the crest.
    const seat=w.hero.ground
    if (seat?.hub===it && (it.part+seat.n)%seats===0) {
      it.rest=4
      w.noise('settle',seat.x,seat.y)
    }
    return
  }
  const [x, y] = [it.x, it.axle - it.radius + drop]
  w.call('splash', x, y, it, 150, { sound: 'pour' })
}

const hub = {
  always: true,
  layer: -3,
  start(it) {
    it.x = middleOf(it.land, it.col)
    it.axle = edgeOf(it.land, it.at) + 13 * 16 - it.radius
    it.y = it.axle + it.radius
    Object.assign(it, { part: 0, rest: 1, view: 0, speed: 0, sway: 0, trip: null, lit: 0 })
  },
  step: run,
  paint(it, b, w, t) {
    const { rim, wood } = paints[it.era]
    const { x, axle: y, radius } = it
    const turn = angleOf(it.part + shift(it, w))
    const at = (a, r) => [x + r * Math.sin(a), y - r * Math.cos(a)]
    const rail = (color, a, r, a1, r1, thick) => bar(b, color, ...at(a, r), ...at(a1, r1), thick)
    if (it.era === 'then') legs(b, x, y, radius)
    for (let n = 0; n < seats; n++) {
      const a = turn + angleOf(n)
      rail(rim[0], a, 12, a, radius - 6, 5)
      rail(wood, a, 12, a, radius - 6, 2)
    }
    for (let n = 0; n < lamps; n++) {
      const a = turn + (n * 2 * Math.PI) / lamps
      const next = a + Math.PI / lamps
      rail(rim[1], a, radius - 18, next, radius - 3, 1)
      rail(rim[1], next, radius - 3, a + (2 * Math.PI) / lamps, radius - 18, 1)
    }
    ring(it.era)(b.ctx, x, y + radius + 6)
    for (let n = 0; n < lamps; n++) {
      const [u, v] = at(turn + (n * 2 * Math.PI) / lamps, radius)
      // They come on one after the other, all the way round.
      const lit = it.lit * lamps > n
      b.d(ink, u - 3, v - 3, 7, 7)
      b.d(lit ? '#ffcc87' : rim[1], u - 2, v - 2, 5, 5)
      b.d(lit ? '#fff3bb' : rim[2], u - 1, v - 1, 3, 3)
      if (lit) emit(b.ctx, u, v, n % 2 ? 26 : 62, '#ffcc87', n % 2 ? 1.6 : 1.3)
    }
    b.disk(ink, x, y, 13)
    b.disk(rim[1], x, y, 11)
    b.disk(wood, x, y, 7)
    b.d(rim[2], x - 7, y - 8, 11, 1)
    void t
  },
}
// In the meadow it stands on two pairs of legs. The drowned one has kept its own, see look/fair.js.
function legs(b, x, y, radius) {
  for (const side of [-1, 1]) {
    bar(b, ink, x, y, x + side * 78, y + radius + drop, 9)
    bar(b, '#bf7161', x, y, x + side * 78, y + radius + drop, 6)
  }
}

const shift = (it, w) => (it.sway && !w.reduced ? 0.03 * it.sway * Math.sin(it.sway * 14) : 0)

const rings = {}
function ring(era) {
  const radius=span(era)
  return (rings[era] ??= still(2 * radius + 12, 2 * radius + 12, (b, wide) => {
    const m = wide / 2
    const { rim } = paints[era]
    for (const [r, thick] of [
      [radius, 4],
      [radius - 20, 3],
    ])
      for (const [n, tone] of rim.entries()) {
        const steps = R(r * 7)
        for (let i = 0; i < steps; i++) {
          const a = (i * 2 * Math.PI) / steps
          if (n === 2 && Math.sin(a) > -0.1) continue
          const size = [thick + 2, thick, 1][n]
          b.d(tone, m + r * Math.cos(a) - size / 2, m + r * Math.sin(a) - size / 2, size, size)
        }
      }
  }))
}

// ---- its seats

const stools = {}
function stool(era, odd) {
  return (stools[era + odd] ??= still(44, 48, (b, w, h) => {
    const { cloth, edge, wood } = paints[era]
    const m = w / 2
    // A roof like a tulip upside down.
    for (let v = 0; v < 15; v++) {
      const half = R(3 + 15 * Math.sin((v / 14) * 1.45) ** 0.8)
      b.d(ink, m - half - 1, v + 1, 2 * half + 2, 1)
      for (let u = -half; u < half; u++) {
        const stripe = Math.floor((u / half) * 2.5 + 2.5) % 2
        b.d(cloth[(stripe + odd) % 2], m + u, v + 1, 1, 1)
      }
      b.d(edge, m - half, v + 1, 1, 1)
    }
    for (let n = -3; n < 3; n++) {
      b.d(ink, m + n * 6, 16, 6, 4)
      b.d(cloth[Math.abs(n + odd) % 2], m + n * 6, 16, 6, 2)
      b.d(cloth[Math.abs(n + odd) % 2], m + n * 6 + 1, 18, 4, 1)
    }
    b.d(ink, m - 2, 0, 4, 3)
    for (const side of [-1, 1]) {
      b.d(ink, m + side * 16 - 1, 17, 3, h - 21)
      b.d(edge, m + side * 16, 17, 1, h - 21)
    }
    // A bench with a back, on a floor of two boards.
    b.d(ink, m - 15, h - 21, 30, 8)
    b.d(cloth[odd], m - 14, h - 20, 28, 6)
    b.d(edge, m - 14, h - 20, 28, 1)
    b.d(ink, m - 18, h - 6, 36, 6)
    b.d(wood, m - 17, h - 5, 34, 4)
    b.d(edge, m - 17, h - 5, 34, 1)
  }))
}

const spotOf = (it, w) => {
  const {radius}=it.hub
  const a = angleOf(it.hub.part + it.n + shift(it.hub, w))
  return [R(it.hub.x + radius * Math.sin(a)), R(it.hub.axle - radius * Math.cos(a)) + drop]
}

// She sits as long as she likes. A jump takes her out, wherever that is.
function ride(it, w, h, input, dt) {
  const trip = h.ride
  const [x, y] = [it.x, it.y - 5]
  if (h.rewound !== trip.rewound) return void (h.ride = null)
  trip.spent += dt
  if (trip.phase === 'in') {
    if (leap(h, trip, x, y)) trip.phase = 'go'
    return
  }
  ;[h.x, h.y] = [x, y]
  h.vx = h.vy = 0
  h.lastFloor = h.y
  trip.stance = 'sit'
  if (!input.jump) return
  h.ride = null
  h.y -= 5
  h.vy = -300
  h.flung = true
  it.hub.trip = null
}

// In the meadow one walks in: at the bottom its floor hangs a low step over the grass, clear enough of it
// that the grass does not take her off again.
const sunk = (it) => (it.era === 'then' ? 4 : 5)

/** A low step she takes by herself: she looks at her handheld and has no jump to spare. */
function takeOn(it, h) {
  const top = it.y - sunk(it)
  const step = h.y - top
  if (!h.old || h.ride || !h.ground || h.ground === it || step < 1 || step > sunk(it) + 1) return
  if (Math.abs(h.x - it.x) > 14) return
  h.y = top
  h.ground = it
}

const seat = {
  always: true,
  // A single lamp can carry the wheel through half a turn. Only
  // the switch in the booth will keep it going all day.
  touchedBy:{lens(it,w) {
    it.land.state.borrowed=w.time+21
    w.noise('light',it.x,it.y-28)
    return 'operate'
  }},
  acceptsTool:(it,w)=> it.era==='now' && !turns(it.land,w) && !w.on(it.land,'low'),
  toolPoint:it=>({x:it.x,y:it.y-28}),
  layer: 1,
  reach: 10,
  start(it, w) {
    it.hub = it.land.things.find((one) => one.kind === hub && one.era === it.era)
    ;[it.x, it.y] = spotOf(it, w)
    it.wet = true
  },
  box: (it) => ({
    left: it.x - 17,
    right: it.x + 17,
    top: it.y - sunk(it),
    bottom: it.y + 5,
    ledge: true,
  }),
  prompt: (it, w) => (w.hero.ride ? null : 'Sit'),
  use(it, w, h) {
    const trip = {
      land: it.land.id,
      stance: 'stand',
      phase: 'in',
      seat: it.n,
      spent: 0,
      x: h.x,
      y: h.y,
      rewound: h.rewound,
      step: (hero, input, dt) => ride(it, w, hero, input, dt),
    }
    mount(h, trip)
    it.hub.trip = trip
    if (!turns(it.land, w)) {
      it.hub.sway = 1
      w.noise('creak', it.x, it.y)
    }
    return 'ride'
  },
  step(it, w) {
    const [x, y] = spotOf(it, w)
    // Its place is counted from the foot; the hub has moved already.
    if (x !== it.x || y !== it.y) sweep(w, it, x, y)
    if (it.era === 'then') return void (w.hero && takeOn(it, w.hero))
    const wet = w.levelAt(it.x, it.y - 20) !== null
    if (it.wet && !wet) it.dried = w.time
    it.wet = wet
    // Streaming, for as long as it hangs over the water.
    if (!wet && it.dried && w.time - it.dried < 4 && w.ticks % 10 === 0)
      w.puff({
        x: it.x,
        y: it.y - 28,
        vy: 10,
        spread: 8,
        wide: 32,
        count: 2,
        gravity: 260,
        colors: ['#a9cfc4', '#3a6a70'],
      })
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y) + 5 - sunk(it)]
    stool(it.era, it.n % 2)(b.ctx, x, y)
    // One of them blinks, whether the others burn or not.
    const odd = it.era === 'now' && it.n === blinking
    const lit = it.land.state.borrowed>w.time || (odd ? w.reduced || (t * 0.7) % 1 < 0.5 : it.hub.lit > it.n / seats)
    b.d(ink, x - 2, y - 30, 5, 5)
    b.d(lit ? '#fff3bb' : '#6d6262', x - 1, y - 29, 3, 3)
    if (lit) emit(b.ctx, x, y - 26, 64, '#ffcc87', 1.4)
    if (it.era === 'then') {
      if (w.hero.ground===it && it.y<edgeOf(it.land,8)) {
        b.d('#6d6262',x-14,y-46,2,17)
        for (let i=0;i<6;i++) b.d(i<3?'#fff3bb':'#ffcc87',x-25+Math.abs(3-i)*2,y-46+i,11-Math.abs(3-i)*2,1)
      }
      return
    }
    // Weed under it, and pearls of air along the lip of its roof while it is under water.
    for (const [u, long] of [
      [-13, 9],
      [-6, 5],
      [9, 12],
    ])
      for (let v = 0; v < long; v++)
        b.d(
          v % 3 ? '#27443f' : '#44634f',
          x + u + (w.reduced ? 0 : Math.sin(t * 1.3 + v * 0.4 + u)),
          y + v,
        )
    if (it.wet) for (let u = -15; u < 16; u += 6) b.d('#a9cfc4', x + u, y - 28 + (u % 4 ? 0 : 1), 2, 1)
  },
}

// In the meadow there is nothing to do but to stand in one and to go on looking.
const oldSeat = { ...seat, reach: 0, prompt: undefined, use: undefined }

/** The wheel with its eight seats. `col`, `at` are column and row of its axle, `era: 'then'` the one of the old page. */
export function wheel({ col, at, id, era = 'now' }) {
  const radius=span(era)
  const all = { col, at, free: true, x: 0, y: 0, era }
  return [
    { ...all, id, kind: hub, radius, w: 2 * radius, h: 2 * radius },
    ...Array.from({ length: seats }, (_, n) => ({
      ...all,
      id: `${id}:${n}`,
      kind: era === 'then' ? oldSeat : seat,
      n,
      w: 34,
      h: 46,
    })),
  ]
}
