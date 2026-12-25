import { handAt } from '../../character/climbing.js'
import { drawnPull, hangs, pullAt, runged } from '../kit/her/hangs.js'
import { onIce, steps as footfalls } from '../kit/her/steps.js'
import { dripping, seated, sitting, strokeAt, swimming, travel } from '../kit/her/timing.js'
import { sense } from '../kit/sense.js'
import { speed } from '@hermretro/hermatic-engine/physics/collision'

const natural = new Set([1, 4, 5])

/** The same ground may be something else on another page. */
export function under(w, h, all, weather) {
  const steps = all.pages ? { ...all, ...all.pages[w.plane.pageAt(h.x, h.y - 8, h.old)] } : all
  const { ground } = h
  // A thing may say what walking on it sounds like with `steps`.
  if (ground?.land) return ground.steps ?? ground.kind.steps ?? 'wood'
  if (ground?.kind === 'boards') return steps.boards
  const y = h.y + 5 * sense(h)
  const land = w.plane.landAt(h.x, y)
  if (!land) return steps[1]
  const stuff = w.plane.stuffAt(h.x, y, h.old) || 1
  if (natural.has(stuff) && weather.sky > 0.6) {
    if (weather.cover > 0.4) return 'snow'
    if (weather.wet > 0.5 && (steps[stuff] === 'dirt' || steps[stuff] === 'grass')) return 'mud'
  }
  return steps[stuff]
}

const grips = new Set(['rope', 'ladder', 'cable', 'cord', 'pole'])

function climbs(h) {
  if (h.ride?.stance === 'climb' && h.ride.phase === 'go') return 'pole'
  if (h.climbing) return h.climbing.access === 'lift' ? 'lift' : 'ladder'
  return h.hold?.kind
}

function held(w, h, now, before, since, speak) {
  const { hand, pull, slides } = now
  if (!grips.has(hand)) return
  const it = h.hold?.thing ?? h.ride?.ride
  const metal = hand === 'cable' || hand === 'pole'
  const wood = hand === 'ladder' || (hand === 'rope' && runged(w, h))
  const material = it?.steps ?? it?.kind?.steps ?? (metal ? 'metal' : wood ? 'ladder' : 'rope')
  if (hand !== before.hand) return speak('grip', 0.54, material)
  if (hand === 'cord' || hand === 'cable') return
  if (slides) {
    if (!before.slides || since >= 0.21) speak('slideDown', 0.57, material)
    return
  }
  const down = pull < before.pull
  if (handAt(pull, down) !== handAt(before.pull, down)) speak('grip', 0.4, material)
}

// The road supplies its own surface, the lands know the square at her feet.
export function feet(say) {
  let last
  let stride = 0
  let side = 1
  let since = 0
  let direction = 0
  let distance = 0
  let dry = Infinity
  const rope = hangs()
  const swim = swimming()
  const walk = footfalls()

  function follow(w, h, dt) {
    const { x, y, vx, vy, ground, dir, ride } = h
    const hand = climbs(h)
    rope.follow(h, dt)
    const slides = !!hand && rope.slidingDown(w, h)
    const pull = hand ? drawnPull(pullAt(h), w?.reduced, !!h.ladderStart) : 0
    const way = last && x !== last.x ? Math.sign(x - last.x) : 0
    const water = swim(w, h, dt, w?.reduced)
    distance += travel(h, dt)
    const stroke = strokeAt(distance)
    const { brake, slipping, planted } = walk.watch(h, last ?? h, dt, w?.reduced)
    const ice = slipping && !h.low && !h.sliding && onIce(w, h)
    const sat = h.low && !h.recording && h.sit > sitting + (w?.reduced ? 0 : seated)
    dry = h.swimming ? 0 : dry + dt
    const shake = !h.swimming && ground && Math.abs(vx) < 1 && dry < dripping
    if (shake) dry = Infinity
    return {
      h,
      x,
      y,
      vx,
      vy,
      dir,
      ground: !!ground,
      planted,
      brake,
      ice,
      sat,
      shake,
      hand,
      pull,
      slides,
      way,
      swimming: h.swimming,
      water,
      stroke,
      ride,
      phase: ride?.phase,
      rewind: w?.rewinding,
    }
  }

  return function step(w, h, steps, weather, dt = 1 / 120, marked = false) {
    const before = last
    const now = follow(w, h, dt)
    last = now
    const { x, y, vx, vy, ground, swimming, hand, way, ride } = now
    if (
      !before ||
      before.h !== h ||
      now.rewind ||
      before.rewind ||
      Math.hypot(x - before.x, y - before.y) > 90
    ) {
      stride = 0
      direction = 0
      since = 1
      return
    }
    since += dt
    if (marked) {
      stride = since = 0
      return
    }
    const s = sense(h)
    const groundAt = () => (typeof steps === 'string' ? steps : under(w, h, steps, weather))
    function speak(act, loud, material = groundAt(), weight = 1) {
      stride = since = 0
      side = -side
      if (material === false) return
      const name = ground && !hand && !swimming ? 'step ' + material : act
      say(name, loud * (1 + side * 0.035), { act, material, weight })
    }
    if (ride && !hand) {
      if (before.phase !== 'in' || now.phase !== 'go') return
      const it = ride.ride
      if (ride.stance === 'hang') return speak('grip', 0.5, 'metal')
      return speak('land', 0.41, it?.steps ?? it?.kind?.steps ?? 'wood', 0.7)
    }
    if (before.ride && !ride) {
      if (before.phase === 'out' && ground) speak('land', 0.41, groundAt(), 0.7)
      return
    }
    if (hand) return held(w, h, now, before, since, speak)
    if (swimming) {
      if (!before.swimming && !before.ground) return speak('splash', 0.42, 'water')
      if (now.water === 'dive' && before.water !== 'dive') return speak('dive', 0.7, 'water')
      if (now.water === 'stroke' && before.stroke < 0.24 && now.stroke >= 0.24)
        speak('swim', 0.29, 'water')
      return
    }
    if (ground) {
      if (now.shake) speak('drips', 0.85, 'water')
      if (!before.ground && !before.hand) {
        const fall = Math.max(0, h.impact ?? before.vy * s)
        return speak('land', 0.34, groundAt(), Math.min(2.4, 0.45 + fall / 300))
      }
      if (now.sat && !before.sat) return speak('sit', 0.66)
      if (now.ice) {
        if (!before.ice) speak('slip', 0.64)
        return
      }
      if (now.brake && !before.ice) {
        direction = 0
        return speak('stop', 0.58)
      }
      if (!way) {
        if (before.way && !before.ice && stride > 9 && since > 0.09) {
          direction = 0
          return speak('stop', 0.6)
        }
        return
      }
      stride += Math.abs(x - before.x)
      if (since < 0.095) return
      const pace = Math.min(1, Math.abs(vx) / speed)
      if (h.sliding) {
        if (since > 0.17) return speak('slide', 0.55 + 0.3 * pace)
        return
      }
      const turning = direction && way !== direction && since < 0.42
      direction = way
      if (turning) return speak('turn', 0.75)
      const start = !before.way && before.ground
      if (!start && (h.low ? stride < 24 : !now.planted)) return
      const wet = w?.surface?.(h)
      if (wet != null && (y - wet) * s > 1) return speak('wade', 0.67)
      if (h.low) return speak('crawl', 0.65)
      speak(start ? 'start' : 'step', 0.32 + 0.08 * pace)
    } else if (before.ground && vy * s < -150) speak('jump', 0.8)
  }
}
