import { roofOver, rope } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { load } from '../../../kit/parts/loads/load.js'
import { entrust, holderOf, release } from '../../../kit/parts/loads/holders.js'
import { shove } from '../../../kit/boxes.js'
import { size } from '../../../kit/tiles.js'
import { balloon, tatters } from '../../look/silk.js'

// A hand balloon lifts as much as she weighs. With its string in her hands she weighs nothing: she jumps high,
// comes down slowly, and no board or pan feels her. Let go it rises until the air is too thin for it.
const R = Math.round
const [string, high] = [30, 58]
const pace = 60
const fall = 70
// Rising she has half as much again from her jump.
const buoyancy = 240
// Above this row of the land it bursts, and so it does when it has bumped about under a roof for a while.
const thin = 5
const patience = 7
// So many may be about that hang on no cleat.
const most = 3

export const isBalloon = (it) => it?.what === 'balloon'
const every = (land) => land.things.filter((it) => isBalloon(it) && !it.gone)
const onCleat = (it) => !!holderOf(it)?.kind.cleat
const thinAir = (it) => it.land.top + thin * size

/** It goes to pieces, or with `quietly` it is only taken away. */
export function burst(it, w, quietly = false) {
  release(w, it)
  if (!quietly) {
    tatters(w, it.x, it.y - it.line - 12)
    w.call('pop', it.x, it.y - it.line, it, 170)
  }
  w.remove(it)
}

// Who unties a fourth finds that the first has gone home.
function makeRoom(it, w) {
  const out = every(it.land).filter((one) => one !== it && one !== w.carried && !onCleat(one))
  if (out.length < most) return
  out.sort((a, b) => a.out - b.out)
  burst(out[0], w)
}

function rise(it, w, dt) {
  // Only its string is a body, the silk above it keeps clear of the roof as well.
  const roof = roofOver(w, it.x, it.y - 4, 5)
  const room = roof === null ? Infinity : it.y - roof - high
  if (room > 1) {
    const { hitY } = shove(w, it, 0, -Math.min(room, pace * dt))
    if (!hitY) it.idle = 0
    else it.idle += dt
  } else it.idle += dt
  if (it.y - high < thinAir(it) || it.idle > patience) burst(it, w)
}

const made = load({
  name: 'balloon',
  w: 12,
  h: 2,
  weight: 0.01,
  // It falls upwards.
  turned: true,
  paint: () => {},
})

const kind = {
  ...made.kind,
  // Hook the actual string, even while it is rising. A balloon lashed to a
  // deck is part of the counterweight and must be untied by hand.
  touchedBy: { bobbin: true },
  acceptsTool: (it,w) => !w.carried && (!holderOf(it) || onCleat(it)),
  reach: 14,
  layer: 1,
  start(it, w) {
    // It belongs nowhere: left behind it is gone, and its cleat has another.
    if (it.born) return burst(it, w, true)
    it.born = true
    Object.assign(it, { slipX: 0, slipY: 0, loose: 0, idle: 0, out: 0, swell: 0, line: string })
    Object.assign(it, { vx: 0, vy: 0, broken: false, inside: false, stuck: false, under: null })
  },
  step(it, w, dt) {
    const ease = Math.max(0, 1 - dt * 12)
    it.slipX *= ease
    it.slipY *= ease
    it.loose += dt
    it.swell = toward(it.swell, 1, dt / 0.8)
    const holder = holderOf(it)
    if (w.carried !== it) {
      if (holder) [it.x, it.y] = holder.kind.seat(holder, it)
      else rise(it, w, dt)
    }
    if (it.gone) return
    const roof = roofOver(w, it.x, it.y - 4, 5)
    const free = roof === null ? string : Math.max(4, Math.min(string, it.y - roof - 30))
    it.line = toward(it.line, free, dt * 160)
  },
  buried() {},
  box: () => null,
  prompt: (it) => (holderOf(it) ? 'Untie' : 'Catch'),
  first: () => 4,
  use(it, w) {
    if (w.carried) return 'locked'
    makeRoom(it, w)
    it.out = w.time
    const event = w.gear.tools.carry.lift(it)
    if (event === 'lift') w.noise('twang', it.x, it.y)
    return event
  },
  wants: () => null,
  push(it, w, h, input, dt) {
    if (w.carried !== it || h.ground || h.hold || h.swimming || h.climbing) return
    if (h.vy < 0) h.vy -= Math.min(-h.vy, buoyancy * dt)
    else h.vy = Math.min(h.vy, fall)
  },
  paint(it, b, w, t) {
    const [x, foot] = [R(it.x + it.slipX), R(it.y + it.slipY)]
    if (w.carried===it) {
      // The load rides just above the crown. Her hand holds the loose
      // length below it, clear of her headphones.
      const {hero}=w
      const u=R(hero.x)+12*hero.dir
      const v=R(hero.y)-(hero.low?12:23)
      b.line('#452b3e',x,foot-1,u,v,3)
      b.line('#ffcc87',x,foot-1,u,v,1)
    }
    const lean = w.carried === it ? -Math.max(-9, Math.min(9, w.hero.vx * 0.05)) : 0
    const sway = (w.reduced ? 0 : Math.sin(t * 1.7 + it.homeX) * 2) + lean
    const top = foot - R(it.line)
    const parts = 5
    for (let n = 0; n < parts; n++) {
      const [a, z] = [n / parts, (n + 1) / parts]
      rope(b, R(x + sway * a * a), top + (foot - top) * (1 - z), top + (foot - top) * (1 - a), 3)
    }
    const r = Math.max(2, R(9 * it.swell))
    balloon(b, R(x + sway), top + 1, r, Math.max(2, R(10 * it.swell)), 1)
  },
}

const handBalloon = (x, y) => ({ ...made, kind, x, y })

/** A fresh balloon for a holder. The burst ones are blown up again before a new one is made. */
export function inflate(holder, w) {
  const [x, y] = holder.kind.seat(holder, null)
  const { land } = holder
  let it = land.things.find((one) => isBalloon(one) && one.gone)
  if (it) {
    Object.assign(it, { gone: false, born: false, homeX: x, homeY: y })
    w.begin(it)
  } else it = w.add(land, handBalloon(x, y))
  entrust(w, it, holder)
  it.slipX = it.slipY = 0
  w.call('blow', x, y - 20, it, 120)
  return it
}

/** Lets every balloon go home that hangs on no cleat. */
export function recall(land, w) {
  for (const it of every(land)) if (it !== w.carried && !onCleat(it)) burst(it, w)
}

// ---- whatever lets balloons be tied to it

const ties = (it) => (it.tied ??= [])
/** Those that are tied to a thing at this moment. */
export const tiedTo = (it) => {
  const list = ties(it)
  if (list.some((one) => one.gone || holderOf(one) !== it))
    it.tied = list.filter((one) => !one.gone && holderOf(one) === it)
  return it.tied
}
export function tie(it, w) {
  const one = w.carried
  ties(it).push(one)
  w.carried = null
  w.hero.carry = false
  entrust(w, one, it)
  w.noise('ropes', it.x, it.y)
  return 'operate'
}
/** All of them come off at once and are gone. */
export function untieAll(it, w) {
  for (const one of [...tiedTo(it)]) burst(one, w, true)
  it.tied = []
}
export const place = (n) => [-5, 5, 0][n % 3]
