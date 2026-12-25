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

// Distance sets the pace. Speed changes both the weight and length of a stride.
// The road supplies its own surface, the lands know the square at her feet.
export function feet(say) {
  let last
  let stride = 0
  let side = 1
  let since = 0
  let direction = 0

  return function step(w, h, steps, weather, dt = 1 / 120, marked = false) {
    const before = last
    const { x, y, vx, vy, ground, swimming, hold, climbing } = h
    const riding = h.ride || w?.rewinding
    const hand = climbing ? 'ladder' : hold?.kind
    const way = before && x !== before.x ? Math.sign(x - before.x) : 0
    last = { h, x, y, vy, on: !!ground, swimming, hand, way, riding }
    if (
      !before ||
      before.h !== h ||
      riding ||
      before.riding ||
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
    const dx = Math.abs(x - before.x)
    const dy = Math.abs(y - before.y)
    const s = sense(h)
    const groundAt = () => (typeof steps === 'string' ? steps : under(w, h, steps, weather))
    function speak(act, loud, material = groundAt(), weight = 1) {
      stride = since = 0
      side = -side
      if (material === false) return
      // A landing and a stride have the same floor voice but a different touch.
      const name = ground && !hand && !swimming ? 'step ' + material : act
      say(name, loud * (1 + side * 0.035), { act, material, weight })
    }
    if (swimming) {
      if (!before.swimming && !before.on) return speak('splash', 0.8, 'water')
      stride += Math.hypot(dx, dy)
      if (stride >= 58) return speak('swim', 0.7, 'water')
    } else if (hand) {
      if (!['rope', 'ladder', 'cable', 'cord'].includes(hand)) return
      const it = hold?.thing
      const material =
        it?.steps ??
        it?.kind?.steps ??
        (hand === 'cable' ? 'metal' : hand === 'ladder' ? 'ladder' : 'rope')
      if (hand !== before.hand) return speak('grip', 0.78, material)
      if (hand === 'rope' || hand === 'ladder') stride += dy
      if (stride >= 30) return speak('grip', 0.61, material)
    } else if (ground) {
      if (!before.on && !before.hand) {
        const fall = Math.max(0, h.impact ?? before.vy * s)
        return speak('land', 0.86, groundAt(), Math.min(2.4, 0.45 + fall / 300))
      }
      if (!way) {
        if (before.way && stride > 9 && since > 0.09) {
          direction = 0
          return speak('stop', 0.6)
        }
        return
      }
      stride += dx
      if (since < 0.095) return
      const pace = Math.min(1, Math.abs(vx) / speed)
      if (h.sliding) {
        if (since > 0.17) return speak('slide', 0.55 + 0.3 * pace)
        return
      }
      const turning = direction && way !== direction && since < 0.42
      direction = way
      if (turning) return speak('turn', 0.75)
      const start = !before.way && before.on
      if (!start && stride < (h.low ? 24 : 30 + 14 * pace) + side) return
      const wet = w?.surface?.(h)
      if (wet != null && (y - wet) * s > 1) return speak('wade', 0.67)
      if (h.low) return speak('crawl', 0.65)
      speak(start ? 'start' : 'step', 0.48 + 0.28 * pace)
    } else if (before.on && vy * s < -150) speak('jump', 0.8)
  }
}
