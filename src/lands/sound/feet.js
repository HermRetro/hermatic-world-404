import { sense } from '../kit/body.js'

const natural = new Set([1, 4, 5])

/** What is under her feet: `dirt`, `stone`, `wood`, … */
export function under(w, h, all, weather) {
  const { ground } = h
  // The same ground may be something else on another page of the land.
  const steps = all.pages ? { ...all, ...all.pages[w.plane.pageAt(h.x, h.y - 8)] } : all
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

/**
 * Listens to her body and says what it does: `say(name, volume)` for every footfall, stroke and landing.
 * @param {(name: string, volume: number) => void} say
 */
export function feet(say) {
  let last = null
  let stride = 0

  return function step(w, h, steps, weather) {
    const before = last
    last = { x: h.x, y: h.y, on: !!h.ground, wet: h.swimming, held: !!h.hold, vy: h.vy }
    const gone = before && Math.hypot(h.x - before.x, h.y - before.y)
    if (!before || gone > 90 || h.ride || w.rewinding) {
      stride = 0
      return
    }
    const s = sense(h)
    if (h.swimming) {
      if (!before.wet && !before.on) return say('splash', 0.8)
      stride += gone
      if (stride > 64) {
        stride = 0
        say('swim', 0.55)
      }
    } else if (h.hold) {
      stride += h.hold.kind === 'rope' ? Math.abs(h.y - before.y) : 0
      if (stride > 38) {
        stride = 0
        say('step wood', 0.4)
      }
    } else if (h.ground) {
      if (!before.on && !before.held) {
        stride = 0
        const weight = Math.min(1, (before.vy * s) / 540)
        return say('step ' + under(w, h, steps, weather), 0.6 + 0.5 * weight)
      }
      stride += Math.abs(h.x - before.x)
      if (stride < (h.low ? 26 : 44)) return
      stride = 0
      say('step ' + under(w, h, steps, weather), h.low ? 0.32 : 0.7)
    } else if (before.on && h.vy * s < -150) say('jump', 0.8)
  }
}
