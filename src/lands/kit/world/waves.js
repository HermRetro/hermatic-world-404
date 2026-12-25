import { sense } from '../sense.js'

// In a land with `hears: { speed, wet, rings }` a sound needs time. It goes out as
// a ring, and whatever listens there hears it when the ring arrives, not before.
// Everything goes by the clock: what is drawn decides nothing.
//
//   speed  pixels a second through air, and through rock as well
//   wet    the same for what begins in water and is heard in the same water
//   rings  so many are under way at once, or fewer; the smallest are given up first
//   deaf   (x, y, w, land) => true where no sound begins, enters or leaves
const grain = 16

/** How far a ring has come, in pixels. */
export const radiusOf = (w, { at, wave }) => (w.time - at) * wave.law.speed
/** The same through the water it began in. */
export const wetRadiusOf = (w, { at, wave }) => (w.time - at) * (wave.law.wet ?? wave.law.speed)

// Whether a straight line from one place to the other stays in water.
function swims(w, from, x, y) {
  const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / grain)
  for (let i = 0; i <= steps; i++) {
    const u = steps ? i / steps : 0
    if (w.levelAt(Math.round(from.x + (x - from.x) * u), Math.round(from.y + (y - from.y) * u)) === null)
      return false
  }
  return true
}

/**
 * What of a call matters to her ears. It carries a little farther than its ring.
 * @param {{ range: number, note?: number, size?: number, pitch?: number }} call
 */
export const carried = ({ range, note, size, pitch }) => ({ range: range * 1.4, note, size, pitch })

const small = (call) => (call.name === 'step' || call.name === 'land' ? 0 : call.range)

export function travel(w) {
  function reached(call, x, y, range) {
    const far = (x - call.x) ** 2 + (y - call.y) ** 2
    if (far > range * range) return false
    if (far <= radiusOf(w, call) ** 2) return true
    return call.wave.wet && far <= wetRadiusOf(w, call) ** 2 && swims(w, call, x, y)
  }

  // Her own feet and hands she hears at once.
  const own = (call) => call.by && call.by === w.hero

  function toHer(call) {
    const { wave, x, y } = call
    const h = w.hero
    if (wave.told || !h) return
    if (!own(call) && !reached(call, h.x, h.y - sense(h) * 20, call.range)) return
    wave.told = true
    if (small(call) && !wave.law.deaf?.(h.x, h.y - sense(h) * 20, w, wave.land))
      w.noise(call.sound ?? call.name, x, y, carried(call))
  }

  function toThings(call) {
    const { wave } = call
    for (const it of w.awake) {
      if (!it.kind.hear || it.land !== wave.land || wave.heard.has(it)) continue
      const y = it.y - it.h / 2
      if (!reached(call, it.x, y, call.range + (it.keen ?? 0))) continue
      wave.heard.add(it)
      if (!wave.law.deaf?.(it.x, y, w, wave.land)) w.tell(it, call)
    }
  }

  return {
    begin(call, land) {
      const law = land.def.hears
      const wet = w.levelAt(Math.round(call.x), Math.round(call.y)) !== null
      call.wave = { land, law, wet, heard: new Set(), told: false }
      w.waves.push(call)
      if (own(call)) toHer(call)
      if (w.waves.length <= (law.rings ?? 28)) return
      // The first of the smallest makes room.
      const least = w.waves.reduce((a, b) => (small(b) < small(a) ? b : a))
      w.waves.splice(w.waves.indexOf(least), 1)
    },
    step() {
      if (!w.waves.length) return
      // What answers now begins a ring of its own, which starts with the next step.
      for (const call of [...w.waves]) {
        toHer(call)
        toThings(call)
      }
      const over = (call) => radiusOf(w, call) > call.range + keenest(w)
      w.waves = w.waves.filter((call) => !over(call))
    },
  }
}

// The best ears in sight decide how long a ring is worth following.
const keenest = (w) =>
  w.awake.reduce((most, it) => (it.kind.hear ? Math.max(most, it.keen ?? 0) : most), 0)
