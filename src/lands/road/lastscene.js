import { cream, ink, peach } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { setTime } from '../../nature/simulation.js'
import { opening } from '../../scene/camera.js'
import { gapOf } from '../../scene/title.js'
import { floorAt, spawnX } from '../../trails/atlas.js'
import { halo, smooth } from '../kit/behind/marks.js'
import { seen } from '../kit/paint/flood.js'
import { looks } from '../kit/parts/folk/index.js'
import { deliver } from '../kit/parts/squares/company.js'
import { drawSquare } from '../kit/parts/squares/faces.js'
import { allHome } from '../kit/parts/squares/gold.js'
import { sounds } from './bridge.js'
import { head, leg } from './giant.js'
import { murmurs } from './texts.js'

// The very last scene, which is no ending. Everything else is home and the gold square lies by the fire. She carries
// it to the middle of the bridge and sits down. Somebody tall comes and puts it where it belongs, and then everybody
// she has met sits with her for as long as she likes.
const R = Math.round
const middle = 251
const free = 84
// When each foot is set down, and when the head has come down, taken the square, set it in and gone again.
const feet = [1.8, 4, 6.2, 8.4, 10.6]
const reach = (n) => 512 - n * 42
const [comes, stays, takes, lifts, sets, goes, gone] = [11.4, 15, 20.5, 22.4, 26, 28.5, 33]
const pace = 44

/** Whether it is still to come. */
export const waits = (w) => allHome(w) && !w.found.has('home:gold')
const goldOf = (w) => w.lands.get('road').things.find(({ art }) => art === 'gold')

// ---- the bank

// Two rows on the grass, with a gap that is just as wide as a girl.
const front = [-58, -43, -28, -13, 38, 53, 113, 126, 139, 152]
const behind = [-50, -35, -20, -5, 45, 61, 107, 120, 146]
const rows = [...front.map((x) => ({ x, row: 0 })), ...behind.map((x) => ({ x, row: 1 }))]
const both = { calwyn: ['cal', 'wyn'] }

/** Everybody she has talked to or brought a letter, by the names of their looks. */
export function met(w) {
  const names = [...w.found].flatMap((name) => {
    const [, who] = /^[a-z]+\/([a-z]+)\/met$/.exec(name) ?? /^sent:([a-z]+)$/.exec(name) ?? []
    return both[who] ?? who ?? []
  })
  return [...new Set(names)].filter((who) => looks[who])
}

// Whoever sits farthest from the cabin comes first.
function invite(it, w) {
  const seats = [...rows].slice(0, met(w).length).sort((a, b) => b.x - a.x)
  const who = met(w).slice(0, seats.length)
  it.guests = seats.map((seat, n) => {
    const look = looks[who[n]]
    const { x, row } = seat
    return { look, voice: look.voice, h: look.tall, to: x, row, x: -300 - n * 19, y: 0, dir: 1, n }
  })
}

function walk(it, w, dt) {
  for (const one of it.guests) {
    const goal = it.leaving !== null && w.time - it.leaving > one.n * 1.1 + 0.6 ? -330 : one.to
    const left = goal - one.x
    one.walks = Math.abs(left) > 1
    if (!one.walks) {
      one.x = goal
      one.dir = goal > free ? -1 : 1
      continue
    }
    one.dir = Math.sign(left)
    one.x = w.reduced ? goal : one.x + Math.sign(left) * Math.min(Math.abs(left), pace * dt)
    one.y = floorAt(one.x)
  }
}

function together(it, w, dt) {
  const h = w.hero
  walk(it, w, dt)
  it.lit = Math.min(1, it.lit + dt / 5)
  const sits = Math.abs(h.x - free) < 16 && h.sit > 0.5
  if (sits) {
    it.sat += dt
    // One step back, so that everybody is in the picture.
    w.gaze = { x: 118, y: floorAt(free) - 62, until: w.time + 0.2 }
  }
  if (it.leaving !== null) return leave(it, w)
  if ((it.sat > 2 && !h.sit) || Math.abs(h.x - free) > 560) {
    it.leaving = w.time
    it.said = 0
  }
}

// They get up and talk about kettles, and then it is evening, as always.
function leave(it, w) {
  const since = w.time - it.leaving
  const says = it.guests[it.said]
  if (says && it.said < murmurs.shore.length && since > 0.4 + it.said * 2.6) {
    w.say(murmurs.shore[it.said], says, { murmur: true })
    it.said++
  }
  if (it.guests.some((one) => one.x > -320) && Math.abs(w.hero.x - free) < 900) return
  if (since < 3) return
  it.since = it.leaving = null
  it.guests = []
  it.land.state.gathering = false
  setTime(w.game.world, { hour: w.hour() })
}

// ---- the bird

function stride(it, w, from, to) {
  for (const [n, at] of feet.entries()) {
    if (from >= at || to < at) continue
    for (const u of [0, 1]) sounds(w, 316 - n * 26 - u * 14, { loud: 2 })
    w.noise('heron-step', reach(n), 250)
  }
}
const passed = (at, from, to) => from < at && to >= at

function lifted(it, w) {
  const gold = goldOf(w)
  // It is hers until it clicks: a game that ends here goes on with it.
  w.found.add('with:gold')
  w.carried = null
  w.hero.carry = false
  gold.mode = 'home'
  w.noise('settle', w.hero.x, w.hero.y - 46)
}

function clicked(it, w) {
  deliver(w, 'gold')
  w.noise('great-home', middle, 60)
  w.event = 'found'
  it.land.state.gathering = true
  invite(it, w)
  Object.assign(it, { lit: 0, sat: 0, leaving: null })
}

function begin(it, w) {
  it.since = 0
  w.noise('hush', middle, 200)
}

const kind = {
  layer: -2,
  start(it) {
    it.land.state.gathering = false
    Object.assign(it, { since: null, leaving: null, guests: [], lit: 0, sat: 0, set: false, hum: 0 })
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.since === null) {
      if (!waits(w)) return
      // Whenever she comes to the shore for it, it is the evening of the first picture.
      const away = Math.abs(h.x - 40)
      if (!it.set && away < 1400 && away > 620) {
        it.set = true
        setTime(w.game.world, { hour: 17.5, weather: 'clear' })
      }
      const there = w.carried === goldOf(w) && Math.abs(h.x - middle) < 32
      it.hum = there ? it.hum + dt : 0
      if (there && Math.floor(it.hum / 1.8) !== Math.floor((it.hum - dt) / 1.8))
        w.noise('chime', h.x, h.y - 46, { soft: true })
      if (there && h.sit > 0.7) begin(it, w)
      return
    }
    const from = it.since
    const to = (it.since += dt)
    if (from < gone) {
      stride(it, w, from, to)
      if (passed(takes, from, to)) lifted(it, w)
      if (passed(sets, from, to)) clicked(it, w)
      // The picture goes with the bird, or the zero would be outside of it.
      if (to > lifts - 0.6 && to < gone - 1.5)
        w.gaze = { x: 104, y: floorAt(free) - 62, until: w.time + 0.2 }
    }
    if (to > sets) together(it, w, dt)
  },
  // She stays where she is while the bird bends down to her. She may get up, though.
  push(it, w, h) {
    if (it.since === null || it.since > sets) return
    h.x = Math.max(middle - 32, Math.min(middle + 32, h.x))
    h.vx = 0
  },
  // Behind her and before the grass: whoever sits on the bank, and the lamps they have brought.
  atop(it, b, w, t) {
    dents(b, w)
    if (it.since === null || it.since < sets) return
    for (const row of [1, 0]) for (const one of it.guests) if (one.row === row) sitter(b, w, one, t)
    for (const [n, x] of [-66, 70, 98, 160].entries()) {
      if (it.lit < (n + 1) / 5 || it.leaving !== null) continue
      const y = R(floorAt(x)) + 1
      b.d(ink, x - 3, y - 8, 7, 8)
      b.d('#ffc46f', x - 2, y - 6, 5, 5)
      b.d('#fff3bb', x - 1, y - 5, 3, 3)
      halo(b.ctx, x, y - 4, 13, '#ffc46f')
      emit(b.ctx, x, y - 5, 40, '#ffc46f', 0.6)
    }
  },
  near(it, b, w) {
    if (it.since === null || it.since > gone) return
    const place = gap(b, w.hero)
    if (it.since > comes) bends(it, b, w, place)
    if (it.since > sets) runs(it, b, place, w.reduced)
  },
}

function sitter({ ctx }, w, one, t) {
  const { look, x, row, dir, walks, n } = one
  const blink = (t + n * 1.3) % 4.1 < 0.14
  const pose = walks
    ? { act: 'walk', n: 0, step: Math.floor(x / 5) & 3, gaze: 0, mouth: 0 }
    : { act: 'idle', n: 0, seat: 0, gaze: 0, mouth: w.line?.it === one ? 1 : 0, blink }
  look.show(ctx, x, R(floorAt(x)) + 1 - row * 3, pose, dir)
}

// Where the last stone belongs in the picture as it stands just now.
function gap(b, h) {
  const { left, top, right, bottom } = seen(b)
  const [W, H] = [right - left, bottom - top]
  const one = gapOf({ W, H, phone: W < 460 })
  const offset = R((opening(W) - left) * 1.55 + (spawnX - h.x) * 1.44)
  const x = left + offset + one.x
  return { x, y: top + Math.max(0, -top - 120) + one.y, w: one.w, h: one.h, top, right }
}

const mix = (a, b, u) => a + (b - a) * smooth(u)
function bends(it, b, w, place) {
  const h = w.hero
  const u = it.since
  const sky = { x: place.x + 230, y: place.top - 150 }
  const hers = { x: h.x + 26, y: h.y - 52 }
  const close = { x: h.x + 7, y: h.y - 45 }
  const there = { x: place.x + place.w, y: place.y + place.h / 2 }
  /** @type {any[][]} */
  const ways = [
    [comes, stays, sky, hers],
    [takes - 1.4, takes, hers, close],
    [lifts, sets, close, there],
    [goes, gone, there, sky],
  ]
  const last = ways.filter(([from]) => u >= Number(from)).at(-1)
  // Without motion she is simply at one place, and then at the next.
  const part = w.reduced ? 1 : (u - last[0]) / (last[1] - last[0])
  const [x, y] = [R(mix(last[2].x, last[3].x, part)), R(mix(last[2].y, last[3].y, part))]
  const holds = u > takes && u < sets ? () => drawSquare(b.ctx, 'gold', x - 11, y - 8) : null
  const blinks = !w.reduced && u > 17 && u < 18.4 ? Math.abs((u - 17.7) / 0.7) : 1
  const look = u < lifts ? [-0.6, 0.7] : u < sets ? [-0.7, -0.5] : [-0.5, 0.9]
  head(b, { x, y, from: sky, open: blinks, look, holds })
}

// Gold runs once round the zero, slowly. Without motion all of it is lit for as long.
function runs(it, { d, ctx }, { x, y, w: a, h: c }, still) {
  const u = (it.since - sets) / 6
  if (u > 1) return
  // The zero is seven stones wide and nine high, and the last one is in its right side.
  const [left, top, wide, high] = [x - a * 6, y - c * 4, a * 7, c * 9]
  const round = 2 * (wide + high)
  const at = (s) => {
    const p = ((s % round) + round) % round
    if (p < wide) return [left + p, top]
    if (p < wide + high) return [left + wide - 1, top + p - wide]
    if (p < 2 * wide + high) return [left + wide - 1 - (p - wide - high), top + high - 1]
    return [left, top + high - 1 - (p - 2 * wide - high)]
  }
  for (let n = 0; n < (still ? round / 6 : 24); n++) {
    const [px, py] = at(still ? n * 6 : u * round * 1.08 - n * 3)
    d(n < 5 ? cream : n < 13 ? '#ffe3a6' : '#ffcc87', R(px) - 1, R(py) - 1, 3, 3)
  }
  const [gx, gy] = at(u * round)
  emit(ctx, gx, gy, 36, peach, 0.7)
}

// By the fire there is a dent in the grass where the gold square used to sit. Since that evening there are two.
function dents({ d }, w) {
  if (!w.found.has('home:gold')) return
  for (const x of [40, free]) {
    const y = R(floorAt(x))
    d('#30223f', x - 9, y, 18, 2)
    d('#a45658', x - 7, y + 1, 14)
    for (const u of [-11, -9, 9, 11]) d('#e69468', x + u, y - 3, 1, 3)
  }
}

export const lastscene = {
  kind,
  id: 'last',
  x: middle,
  y: floorAt(middle),
  w: 520,
  h: 200,
  always: true,
}

/** The legs stand in the lake, behind both of its banks, so they are painted with what lies far behind the road. */
export const legs = {
  on: 'lake',
  x: middle,
  y: 239,
  act: {
    name: 'giant',
    paint(it, b, s) {
      const last = s.w.lands.get('road').things.find(({ name }) => name === 'last')
      const { since } = last
      if (since === null || since > gone + 3) return
      const foot = 252
      for (const side of [1, 0]) {
        const n = feet.reduce((last, at, i) => (i % 2 === side && since >= at - 1.5 ? i : last), -1)
        if (n < 0) continue
        const u = s.w.reduced ? 1 : Math.min(1, (since - feet[n] + 1.5) / 1.5)
        const x = mix(reach(n) + 84, reach(n), u)
        const away = since > goes ? (since - goes) * 90 : 0
        leg(b, R(x), foot, s.top - 20, R(62 * Math.sin(u * Math.PI) + away * 1.6), side)
      }
    },
  },
}
