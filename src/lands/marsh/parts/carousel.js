import { makeRoom } from '../sound.js'
import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { leap, mount, stand } from '../../kit/parts/rides/motion.js'
import { horse as lying } from '../look/buried.js'
import { gallop, horse } from '../look/horses.js'
import { twisted } from '../look/stands.js'
import { course } from './course.js'
import { edgeOf, middleOf } from './spot.js'

// A carousel with six horses and one bare pole. Wound up, it plays and turns. Whoever stays in the saddle until
// it comes round for the third time finds out where the seventh has gone.
const R = Math.round
const S = Math.sin
const turn = 2 * Math.PI
const places = 7
/** Half as wide as it goes round, seconds for one turn, and how high a horse sits over the deck. */
const [reach, round, saddle, up] = [96, 4.4, 27, 6]
const runs = 330
const patience = 40

/** The coats by place; the first place is the bare pole, until the one that was missing is back. */
const coatOf = (n) => (n ? n - 1 : 6)
const filled = (it, n) => (n ? true : it.seven) && it.out?.n !== n
const angle = (it, n) => turn * (it.part + n / places)
/** Where a place is now: `z` is 1 in front and -1 behind the pole. */
function placeOf(it, n) {
  const a = angle(it, n)
  const lift = it.reduced ? 0 : up * S(2 * a + n * 1.9)
  return { x: it.x + reach * S(a), y: it.y - 5 - lift - 3 * (1 - Math.cos(a)), z: Math.cos(a) }
}
/** How far a place still has to go until it is at the edge that looks east. */
const toEdge = (it, n) => (((0.25 - it.part - n / places) % 1) + 1) % 1

// ---- the deck

const tune = [0, 4, 2, 4, 7, 5, 4, 2, 5, 2, 0, 2, 4, 2, 1, -1]
function play(it, w) {
  const beat = Math.floor(it.part * 16)
  if (beat === it.beat) return
  it.beat = beat
  makeRoom(it, w, 420)
  const note = tune[((beat % 16) + 16) % 16]
  const how = { range: 420, volume: 0.6 * Math.min(1, it.speed * round) }
  w.noise('music-box', it.x, it.y - 110, { ...how, note })
  if (beat % 4 === 0)
    w.noise('organ', it.x, it.y - 110, { ...how, volume: how.volume * 0.4, note: note - 7 })
}

const deck = {
  always: true,
  layer: 1,
  start(it, w) {
    it.x = middleOf(it.land, it.col)
    it.y = edgeOf(it.land, it.at)
    // The one from the peat has come home while nobody was looking.
    it.seven = w.on(it.land, 'horse')
    it.line = course(it.land)
    Object.assign(it, { part: 0.02, speed: 0, out: null, beat: 0, lit: 0, wet: 40 })
  },
  step(it, w, dt) {
    it.reduced = w.reduced
    const h = w.hero
    const far = Math.abs(h.x - it.x) > 900
    if (!it.seven && far && w.on(it.land, 'horse')) it.seven = true
    if (it.seven && !far) it.wet = Math.max(0, it.wet - dt)
    const on = w.on(it.land, 'carousel')
    const { out } = it
    // Unwound, it still creeps on until the place of the one that comes home is where it left.
    const fetches = out?.phase === 'waits' && toEdge(it, out.n) > 0.012
    const goal = on ? 1 / round : fetches ? 0.09 : 0
    it.speed += Math.max(-dt * 0.12, Math.min(dt * 0.1, goal - it.speed))
    if (!on && fetches === false && out?.phase === 'waits') it.speed = 0
    if (it.speed < 0.004 && !goal) it.speed = 0
    it.part += it.speed * dt
    it.lit += Math.max(-dt, Math.min(dt, Number(on) - it.lit))
    if (it.speed) play(it, w)
    if (out) walk(it, out, w, dt)
  },
  paint(it, b, w, t) {
    const all = Array.from({ length: places }, (_, n) => ({ n, ...placeOf(it, n) }))
    all.sort((a, z) => a.z - z.z)
    const roof = it.y - 8 * 16 + 9
    let pole = false
    for (const { n, x, y, z } of all) {
      if (!pole && z > 0) {
        twisted(b, it.x, it.y - 8 * 16)
        pole = true
      }
      rod(b, R(x), roof, it.y, z)
      if (!filled(it, n)) continue
      const { ctx } = b
      const before = ctx.globalAlpha
      const like = { coat: coatOf(n), up: it.ready === n ? 3 : 0 }
      if (z < 0) ctx.globalAlpha=before*0.58
      horse(ctx, x, y, like)
      ctx.globalAlpha=before
      // A whistle gets one horse ready a turn early. The same
      // tassel lifts after a full turn in any saddle.
      if (it.ready===n || (it.chosen===n && it.until>w.time)) {
        b.d('#ffc861',R(x)+10,R(y)-38,3,7)
        b.d('#fff3bb',R(x)+9,R(y)-39,5,2)
      }
      // Behind the pole they stand in the shade of the roof.
      if (z < 0) {
        ctx.globalAlpha = before * 0.4
        b.d('#1b1a2c', R(x) + 1, roof, 2, y - roof - 30)
        ctx.globalAlpha = before
      }
      it.onto?.(b, w, t, n)
      if (!n && it.wet && w.ticks % 40 < 20)
        b.d('#a9cfc4', R(x) - 8, R(y) - 9 + (w.ticks % 20) / 2, 1, 3)
    }
    lamps(it, b, w, t)
  },
}

function rod(b, x, from, to, z) {
  b.d(ink, x - 1, from, 4, to - from)
  b.d(z < 0 ? '#8a4a4a' : '#c57351', x, from, 2, to - from)
  if (z > 0) b.d('#ffcc87', x, from, 1, to - from)
}

// Along the fringe, one after the other, and never two that lie side by side.
function lamps(it, b, w, t) {
  for (let n = 0; n < 15; n++) {
    const x = R(it.x - 126 + n * 18)
    const y = R(it.y - 8 * 16 + 13)
    const lit = it.lit * 15 > n && (w.reduced || (n + Math.floor(t * 1.6)) % 3 !== 0)
    b.d(ink, x - 2, y - 2, 5, 5)
    b.d(lit ? '#ffcc87' : '#6d6262', x - 1, y - 1, 3, 3)
    if (!lit) continue
    b.d('#fff9e0', x, y - 1)
    if (n % 2 === 0) emit(b.ctx, x, y, 46, '#ffcc87', 1)
  }
}

// ---- the walk

// It is a thing of its own out there, or nobody would paint it so far from its deck.
const walker = {
  always: true,
  layer: 20,
  start(it) {
    it.hub = it.land.things.find((one) => one.kind === deck)
  },
  step(it) {
    const { out } = it.hub
    if (out) [it.x, it.y] = [out.x, out.y]
  },
  paint(it, b, w) {
    const { out } = it.hub
    if (!out) return
    const stands = out.v < 20
    const pose = stands ? 'stand' : out.up ? 'fly' : gallop[Math.floor(out.gone / 26) % 4]
    const up = stands && w.time % 5 < 2 ? 3 : 0
    horse(b.ctx, out.x, out.y + 1, { coat: coatOf(out.n), pose, dir: out.dir, up })
  },
}
const inAir = (line, s) => line.leaps.some(([from, to]) => s > from + 6 && s < to - 6)

function walk(it, out, w, dt) {
  const { line } = it
  const aboard = !!out.trip && w.hero.ride === out.trip
  if (!aboard) out.trip = null
  if (out.phase === 'top') {
    out.v = 0
    if (aboard) return
    out.waited += dt
    if (out.waited > patience) goHome(out, w)
    return
  }
  if (out.phase === 'waits') {
    // Its place comes round, and it steps up again.
    if (toEdge(it, out.n) > 0.02) return
    if (out.trip) Object.assign(out.trip, { phase: 'round', turns: 0 })
    it.out = null
    w.noise('settle', out.x, out.y)
    return
  }
  const goal = out.way > 0 ? line.length : 0
  const left = Math.abs(goal - out.s)
  const fast = Math.min(runs * (out.trip || out.way > 0 ? 1 : 1.3), 40 + left * 3)
  out.v += Math.max(-900 * dt, Math.min(420 * dt, fast - out.v))
  const before = out.s
  out.s = Math.max(0, Math.min(line.length, out.s + out.way * out.v * dt))
  out.gone += Math.abs(out.s - before)
  const at = line.at(out.s)
  const flew = out.up
  out.up = inAir(line, out.s)
  out.x = at.x
  out.y = at.y
  if (Math.abs(at.tx) > 0.2) out.dir = Math.sign(at.tx) * out.way
  hooves(it, out, w, flew)
  if (left > 1) return
  out.v = 0
  if (out.way < 0) return void (out.phase = 'waits')
  out.phase = 'top'
  out.waited = 0
  w.noise('snuffle', out.x, out.y)
  done(w, it, { x: out.x, y: out.y - 20, sets: 'horse' })
}

function goHome(out, w) {
  Object.assign(out, { phase: 'runs', way: -1, up: false })
  w.noise('snuffle', out.x, out.y)
}

// Hooves on water splash, on boards they knock, and where it comes down from a leap one sees it.
const spray = ['#dff2d2', '#a9cfc4', '#3a6a70']
function hooves(it, out, w, flew) {
  const beat = Math.floor(out.gone / 52)
  const lands = flew && !out.up
  if ((beat === out.beat && !lands) || out.up) return
  out.beat = beat
  const wet = w.levelAt(out.x, out.y + 4) !== null
  w.noise('hooves', out.x, out.y, { speed: 0.8 })
  if (wet) {
    w.call('splash', out.x, out.y, it, 90)
    w.puff({
      x: out.x,
      y: out.y - 2,
      vx: -out.dir * 40,
      vy: -70,
      spread: 60,
      wide: 40,
      count: lands ? 12 : 6,
      gravity: 340,
      colors: spray,
    })
  } else if (lands)
    w.puff({
      x: out.x,
      y: out.y,
      vy: -20,
      spread: 40,
      wide: 34,
      count: 6,
      colors: ['#8b9a74', '#5d6f5f'],
    })
}

// ---- who sits on it

function ride(it, w, h, input, dt) {
  const { hub } = it
  const trip = h.ride
  if (h.rewound !== trip.rewound) return void (h.ride = null)
  trip.spent += dt
  const { out } = hub
  const walks = out?.trip === trip
  const { x, y } = walks ? out : placeOf(hub, it.n)
  if (trip.phase === 'in') {
    if (leap(h, trip, x, y - saddle)) {
      trip.phase = 'round'
      trip.turns = hub.chosen===it.n && hub.until>w.time ? 1 : 0
      hub.chosen=null
    }
    return
  }
  ;[h.x, h.y] = [x, y - saddle]
  h.vx = h.vy = 0
  h.lastFloor = h.y
  h.dir = walks ? out.dir : 1
  if (walks && out.phase === 'top') {
    const off = input.jump || input.use || input.left || input.right
    if (!input.held && !input.holdUse && !input.left && !input.right) trip.still = true
    if (!trip.still || !off) return
    stand(w, h, { x: out.x + 18, y: edgeOf(hub.land, 14) })
    return
  }
  if (input.jump) return jumpOff(hub, w, h)
  if (walks) return
  sitting(it, hub, w, trip, dt)
}

function jumpOff(hub, w, h) {
  h.ride = null
  hub.ready = null
  h.vy = -300
  h.flung = true
  const { out } = hub
  if (out && out.phase === 'runs' && out.way > 0) goHome(out, w)
}

// Twice round it is a carousel. By then the horse has made up its mind, and one can see that.
function sitting(it, hub, w, trip, dt) {
  trip.turns = hub.speed ? trip.turns + hub.speed * dt : 0
  if (hub.out) return
  const nearly = trip.turns > 1.1
  if (nearly && hub.ready !== it.n) w.noise('snuffle', it.x, it.y)
  hub.ready = nearly ? it.n : null
  if (trip.turns < 2 || toEdge(hub, it.n) > 0.02) return
  hub.ready = null
  const { x, y } = hub.line.at(0)
  hub.out = {
    n: it.n,
    trip,
    x,
    y,
    s: 0,
    way: 1,
    v: hub.speed * turn * reach,
    dir: 1,
    gone: 0,
    beat: 0,
    phase: 'runs',
    waited: 0,
  }
  w.call('crack', x, y, hub, 160, { sound: 'pop' })
  w.puff({ x, y: y - 4, vy: -30, spread: 40, count: 8, colors: ['#ffcc87', '#c57351', '#fff3bb'] })
}

const seat = {
  always: true,
  touchedBy:{flag(it,w) {
    it.hub.chosen=it.n
    it.hub.until=w.time+6
    w.noise('snuffle',it.x,it.y)
    return 'operate'
  }},
  toolPoint(it,w){
    if(Math.abs(it.x-w.hero.x)>168 || Math.abs(it.y-w.hero.y)>100) return null
    // If one saddle is in hand, signal that horse, even as its nose
    // moves past her. A longer whistle reaches the next one coming.
    const close=w.target(w.hero)?.it
    if(close?.kind===seat && close!==it) return null
    return { x:it.x+Math.max(-22,Math.min(22,w.hero.x-it.x)),y:it.y-24 }
  },
  acceptsTool: (it,w)=>w.on(it.land,'carousel') && !!seat.prompt(it,w),
  reach: 12,
  start(it) {
    it.hub = it.land.things.find((one) => one.kind === deck)
  },
  prompt(it, w) {
    const { hub } = it
    if (w.hero.ride) return null
    if (hub.out?.n === it.n) return hub.out.phase === 'top' ? 'Sit' : null
    return filled(hub, it.n) && placeOf(hub, it.n).z > -0.3 ? 'Sit' : null
  },
  // Whoever stands at the pole of one that stands still wants to wind it.
  first: ({ hub, n }) => (hub.speed ? 12 + 6 * placeOf(hub, n).z : -20),
  use(it, w, h) {
    const { hub } = it
    const { out } = hub
    const trip = {
      land: it.land.id,
      stance: 'sit',
      phase: 'in',
      safe: true,
      spent: 0,
      turns: 0,
      x: h.x,
      y: h.y,
      rewound: h.rewound,
      step: (hero, input, dt) => ride(it, w, hero, input, dt),
    }
    mount(h, trip)
    // From up there it only goes home, and takes her along.
    if (out?.n === it.n) {
      out.trip = trip
      goHome(out, w)
    } else w.noise('creak', it.x, it.y, { soft: true })
    return 'ride'
  },
  step(it) {
    const { hub } = it
    const at = hub.out?.n === it.n ? hub.out : placeOf(hub, it.n)
    it.x = at.x
    it.y = Math.max(at.y, hub.out?.n === it.n ? -Infinity : hub.y)
  },
}

// ---- the one in the peat

const peat = {
  layer: -4,
  start(it) {
    it.hub = it.land.things.find((one) => one.kind === deck)
  },
  paint(it, b) {
    if (it.hub.seven) {
      // It has left its shape there.
      const { ctx } = b
      ctx.globalAlpha = 0.35
      for (const [u, v, r] of [[2, 1, 8], [14, 3, 8], [26, 3, 8], [38, -9, 5]]) b.disk('#0b1022', it.x + u, it.y + v, r) // prettier-ignore
      ctx.globalAlpha = 1
      return
    }
    lying(b, R(it.x), R(it.y))
  },
}

// ---- on the day of the fair

// Then it was wound up by whoever had nothing in his hands, and never stopped. All seven are there.
const slow = 8
const oldDeck = {
  always: true,
  layer: 1,
  start(it) {
    it.x = middleOf(it.land, it.col)
    it.y = edgeOf(it.land, it.at)
    Object.assign(it, { part: 0, speed: 1 / slow, out: null, beat: 0, lit: 1, wet: 0, seven: true })
    it.onto = (b, w, t, n) => {
      if (n) return
      it.sits ??= it.land.things.find((one) => one.name === it.rider)
      it.sits?.kind.mounted(it.sits, b, w, t)
    }
  },
  step(it, w, dt) {
    it.reduced = w.reduced
    it.part += it.speed * dt
    if (w.hero.old && Math.abs(w.hero.x - it.x) < 420) play(it, w)
  },
  paint: (it, b, w, t) => deck.paint(it, b, w, t),
}
/** The one of the old page. `rider` is the name of whoever sits on its seventh horse. */
export const oldCarousel = ({ col, at, rider }) => ({
  id: 'old-carousel',
  kind: oldDeck,
  era: 'then',
  free: true,
  x: 0,
  y: 0,
  w: 2 * reach + 60,
  h: 120,
  col,
  at,
  rider,
})
/** Where one sits on the horse at a place of a deck. `z` is 1 in front and -1 behind the pole. */
export function saddleOf(it, n) {
  const { x, y, z } = placeOf(it, n)
  return { x, y: y - saddle, z }
}

/** By column and row of the land: the middle of the deck, and where the seventh lies. */
export function carousel({ col, at, lies }) {
  const all = { free: true, x: 0, y: 0, era: 'now' }
  return [
    { ...all, id: 'carousel', kind: deck, col, at, w: 2 * reach + 60, h: 120 },
    ...Array.from({ length: places }, (_, n) => ({
      ...all,
      id: 'horse:' + n,
      kind: seat,
      n,
      w: 34,
      h: 44,
    })),
    { ...all, id: 'walking-horse', kind: walker, w: 70, h: 50 },
    { ...all, id: 'horse-in-peat', kind: peat, ...lies, w: 70, h: 70 },
  ]
}
