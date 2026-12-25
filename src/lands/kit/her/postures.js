import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ground } from '../../../character/figure.js'
import * as as from '../../../character/stances.js'
import { hangs } from './hangs.js'
import { laddering, pull } from '../../../character/climbing.js'
import { clutching, holding } from '../../../character/holding.js'
import { reaching, wanting } from '../../../character/handling.js'
import { hauling, pacing } from '../../../character/gait.js'
import { aloft, balancing, landed } from '../../../character/leaps.js'
import { leaning, sunk } from '../../../character/limbs.js'
import { firm, fits, slopeUnder, stature } from '../body.js'
import { hop } from '../parts/rides/motion.js'
import { sense } from '../sense.js'
import { cellOf } from './cells.js'

// How she looks where she is not on her feet: on the ground, in the water, on a rope and on whatever holds or
// carries her.

// Faster than this she swims up or down, and does not only bob.
const bobbing = 85
const plunge = 0.3
// Her body bends no further along a slope than two cells in four.
const steepest = 2
const S = Math.sin
const R = Math.round
const arriving = new Set(['stand', 'sit', 'hold', 'crank'])

/** What she has in her hands, or nothing. A load sits on her head and is not in them. */
export function busy(w, h) {
  if (h.holds) return h.holds
  if (h.looking) return 'look'
  if (w?.paper) return h.reads ? '' : 'read'
  if (w?.gear.tools.stick.lit) return 'stick'
  return w?.gear.tools.umbrella.open > 0.5 ? 'umbrella' : w && h.shows > w.time ? 'gift' : ''
}

export function postures() {
  let clock = 0
  let way = 0
  let sway = 0
  let spin = 0
  let speed = 0
  let stood = null
  let late = 0
  const ropes = hangs()
  let lean = 0
  let bank = 0
  let fell = { at: -1, wet: false }

  const breathing = (still) => (still || S(clock * 2.7) < 0.3 ? 0 : 1)

  function follow(w, h, dt, still) {
    clock += dt
    ropes.follow(h, dt)
    // Ground is made of small steps: how it leans she feels over a few of them.
    const falls = w && h.ground ? slopeUnder(w, h) * h.dir * 4 : 0
    lean += (falls - lean) * Math.min(1, dt * 14)
    if (Math.abs(lean - bank) > 0.7) bank = clamp(R(lean), -steepest, steepest)
    const ahead = h.vx * h.dir
    if (h.swimming && !fell.wet) fell.at = !still && h.vy * sense(h) > 150 ? clock : -1
    fell.wet = !!h.swimming
    if (Math.abs(h.vx) > 1) way += Math.abs(h.vx) * dt
    speed = h.vx
    // Her legs trail behind what her hands do, and swing on for a moment.
    const goal = still ? 0 : clamp(ahead / 45, -4, 4)
    spin += ((goal - sway) * 70 - spin * 9) * dt
    sway = still ? 0 : clamp(sway + spin * dt, -4, 4)
    // What carries her sets off or stops, and her head comes a moment later.
    late = still ? 0 : clamp(R((goal - sway) / 1.6), -2, 2)
  }

  const gliding = (still) => ({
    name: 'glide',
    pose: as.glide(R(sway), still ? 0 : Number(S(clock * 12) > 0)),
  })

  // While she sits: breath, a look up, a foot that taps, eyes that fall shut.
  function rest(w, h, still) {
    const breath = still || S(clock * 1.9) < 0.2 ? 0 : 1
    const u = still ? 0 : (h.sit ?? 0) % 19
    const between = (a, b) => u > a && u < b
    const face = between(4, 6)
      ? 'up'
      : between(6.3, 7.4)
        ? 'back'
        : (w.quiet === 1 && between(9.5, 16)) || between(2.9, 3.05) || between(8.1, 8.25)
          ? 'shut'
          : 'open'
    const tap = between(1.4, 3.9) || between(16.5, 18.5) ? Number(S(clock * 7) > 0) : 0
    return { breath, face, tap, tilt: face === 'shut' && breath ? -1 : 0 }
  }

  /** On the ground she lies along it, however it leans. */
  function low(w, h, still, last) {
    const next = lowly(w, h, still, last)
    return next.name === 'dangle' ? next : { ...next, pose: leaning(next.pose, bank) }
  }
  function lowly(w, h, still, last) {
    if (h.sliding) return seated(h, still)
    if (Math.abs(h.vx) > 1) return { name: 'crawl', pose: as.crawl(still ? 0 : cycle(20, 20)) }
    if (!(h.sit > 0.16)) {
      const crawled = last === 'crawl'
      const under = !fits(w, h, R(h.x), R(h.y), stature)
      return under || crawled ? { name: 'crawl', pose: as.crawl(0) } : { name: 'duck', pose: as.duck() }
    }
    const idle = rest(w, h, still)
    if (h.recording) return { name: 'record', pose: as.record(idle.breath) }
    if (!fits(w, h, R(h.x), R(h.y), stature))
      return { name: 'lie', pose: as.lie(0, idle.face, Number(h.sit > 0.5)) }
    if (atEdge(w, h))
      return { name: 'dangle', pose: as.dangle({ ...idle, swing: still ? 0 : R(1.6 * S(clock * 2.4)) }) }
    return { name: 'sit', pose: as.sit(idle) }
  }

  // On her seat, feet first, down whatever is too steep or too smooth.
  function seated(h, still) {
    const wind = still ? 0 : Math.min(3, R(Math.hypot(h.vx, h.vy) / 110))
    return { name: 'slide', pose: as.sledge(wind) }
  }
  const slide = (h, still) => ({ name: 'slide', pose: leaning(seated(h, still).pose, bank) })

  // Nothing before her feet: then her legs hang over the edge.
  function atEdge(w, h) {
    if (!firm(h.ground)) return false
    const s = sense(h)
    const y = R(h.y)
    return [8, 15].every((d) => {
      const x = R(h.x) + h.dir * d
      return s > 0 ? !w.plane.filled(x, y - 2, y + 12, h.old) : !w.plane.filled(x, y - 12, y + 2, h.old)
    })
  }

  // Around once every so many pixels of the way, in a fixed number of drawings.
  const cycle = (length, count) => Math.floor(((way / length) % 1) * count) / count
  const beat = (rate, count) => Math.floor(((clock * rate) % 1) * count) / count

  function afloat(w, h, still) {
    const s = sense(h)
    const surface = w?.surface(h) ?? null
    const depth = surface === null ? 0 : (h.y - surface) * s
    const v = h.vy * s
    const u = still ? 0 : beat(0.9, 14)
    // Fallen in she goes under feet first, before she thinks of swimming.
    if (fell.at >= 0 && clock - fell.at < plunge && v > 0)
      return { name: 'plunge', pose: { ...aloft(1), rise: 3, face: 'shut' } }
    if (v > bobbing) return { name: 'dive', pose: as.dive(still ? 0 : beat(1.6, 10)) }
    if (v < -bobbing && (!w || depth > 34)) return { name: 'rise', pose: as.dive(u, true) }
    if (Math.abs(h.vx) > 24) return { name: 'stroke', pose: as.stroke(still ? 0 : cycle(128, 18)) }
    return { name: 'tread', pose: as.tread(u) }
  }

  // The cable or rope above her leans, and her hands lie along it.
  function slopeOf(h) {
    const { x, y } = h.hold ?? {}
    if (x === undefined) return 0
    const rise = Math.max(8, Math.abs(h.y - sense(h) * ground - y))
    return clamp(R((((x - h.x) * -h.dir) / rise) * 4) / 4, -1.5, 1.5)
  }

  // On the ropes and vines of the old trails, and on their ladders, which she faces.
  function climb(w, h, still) {
    if (!h.ladderStart) return ropes.pose(w, h, still)
    const [u, turns] = [-h.y / pull, still ? 4 : 32]
    return { name: 'climb', pose: laddering(Math.floor((u - Math.floor(u)) * turns) / turns) }
  }

  // What holds or carries her may say how she does it.
  function stanced(w, h, by, still) {
    const breath = breathing(still)
    const wind = Math.min(3, R(Math.hypot(h.vx, h.vy) / 110))
    switch (by.stance) {
      case 'sit':
        return { name: 'ride', pose: as.ride({ breath, sway: wind, lean: late, grip: wind > 1 }) }
      case 'slide':
        return slide(h, still)
      // Flat on what carries her, as on the ground.
      case 'rest':
        return { name: 'sit', pose: { ...as.sit(rest(w, h, still)), sway: wind } }
      case 'hold':
        return { name: 'brace', pose: as.brace(breath, wind) }
      // What she drags is tied to something behind her.
      case 'haul':
        return { name: 'haul', pose: hauling(pacing(still ? 0 : h.x * h.dir)) }
      case 'swim':
        return afloat(w, h, still)
      case 'fall':
        return { name: 'air', pose: aloft(0.6) }
      case 'lie':
        return { name: 'lie', pose: as.lie(still ? 0 : beat(0.5, 12)) }
      case 'crank': {
        const grips = by.hands?.(h) ?? by.ride?.art.hands?.(by.ride, h)
        if (grips) return { name: 'crank', pose: turning(h, by, grips) }
        // Whoever knows how far its handle has turned says so.
        const u = by.turn ?? by.ride?.art.turns?.(by.ride) ?? (still ? 0 : clock * 0.9)
        return { name: 'crank', pose: as.crank(Math.floor((((u % 1) + 1) % 1) * 16) / 16) }
      }
      case 'hang':
      case 'swing':
        return { name: 'hang', pose: hanging(h, by.stance, still) }
      case 'glide':
        return { name: 'glide', pose: as.glide(R(sway)) }
      case 'climb':
        // Up over an edge, and then a low step onto it.
        if (h.hold?.spot && Math.abs(h.y - h.hold.spot.y) < 2)
          return { name: 'down', pose: sunk(as.stand(), still ? 0 : 4) }
        return ropes.pose(w, h, still)
    }
    return { name: 'stand', pose: holding(busy(w, h), { ...riding(breath), sway: wind }) }
  }

  // On her feet on something that moves: her knees give when it sets off and when it stops.
  function riding(breath) {
    const pose = as.stand(breath)
    if (!late) return pose
    const [x, y] = pose.crownAt
    return landed({ ...balancing(1), crownAt: [x + late, y] }, 1)
  }

  // Hands on what goes round or up and down. Her feet stay where they were when she took hold of it.
  function turning(h, by, grips) {
    const [near, far] = grips.map((at) => cellOf(h, ...at))
    if (stood?.by !== by) stood = { by, gone: [wanting(near, by.room)[0], 0] }
    return reaching(near, stood.gone, far)
  }

  // Quick on a swing she throws her legs ahead and tucks them behind her.
  function hanging(h, stance, still) {
    if (stance === 'hang' && h.hold?.x === undefined) return as.hang(R(sway))
    if (still || Math.abs(speed) < 90) return as.swing(R(sway), slopeOf(h))
    return as.pump(R(clamp(-sway / 3, -1, 1) * 4) / 4, slopeOf(h))
  }

  function held(w, h, still) {
    const { hold } = h
    if (hold.kind === 'rope') {
      const { name, pose } = ropes.pose(w, h, still)
      return { name, pose: clutching(busy(w, h), pose) }
    }
    // On a bench or a stool, legs over its edge.
    if (hold.kind === 'seat')
      return {
        name: 'seat',
        pose: as.dangle({ ...rest(w, h, still), swing: still ? 0 : R(1.4 * S(clock * 2)) }),
      }
    // Afloat in her umbrella she sits as she does on the ground.
    if (hold.kind === 'boat') return { name: 'sit', pose: as.sit(rest(w, h, still)) }
    return stanced(w, h, hold, still)
  }

  function aboard(w, h, still) {
    const { phase, spent = 1 } = h.ride
    // Getting on and off is a hop: up, over and down.
    if (phase === 'in' || phase === 'out') {
      const u = still ? 0.5 : clamp(spent / hop, 0, 1)
      return { name: 'air', pose: aloft(R((2 * u - 1) * 6) / 6) }
    }
    const next = stanced(w, h, h.ride, still)
    // And her knees give as she arrives in it.
    const give = still || !arriving.has(h.ride.stance) ? 0 : R(3 * (1 - spent / 0.16))
    return give > 0 ? { ...next, pose: sunk(next.pose, give) } : next
  }

  return {
    follow,
    low,
    slide,
    afloat,
    climb,
    held,
    aboard,
    gliding,
    /** Standing and doing nothing, with her breath and her eyes. */
    standing: (still) => as.stand(breathing(still), !still && clock % 3.7 > 3.56 ? 'shut' : 'open'),
  }
}
