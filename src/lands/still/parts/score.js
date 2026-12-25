import { broken, end } from '../tower/times.js'
import { lasts, stoneAt } from '../tower/stones.js'
import { inBelfry } from '../tower/way.js'
import { wet } from '../look/rain.js'

// What one hears of the fall. Eight chords stand over forty seconds, and one hears how far it has come: standing she
// holds one, sitting she hears them backwards. What breaks knocks like somebody at a very large door, in both
// directions, and what comes down is heard where it comes down. Below the beginning they are all at the table.
const knocks = [
  ...new Set([broken.roof, broken.supperRoof, broken.workshop, broken.stumpRoof, broken.breach]),
]

const landings = Array.from({ length: 9 }, (_, j) => broken.workshop + lasts(j))

/** `[time, voice, column, row, more]`, in the order in which it happens. */
const events = [
  ...knocks.map((t) => [t, 'knock', 37, 8 + 2.7 * t, { size: 2.4, volume: 1.5, range: 1500 }]),
  [broken.ground, 'knock', 37, 66, { size: 3, volume: 1.5, range: 1500 }],
  [24, 'knock', 37, 77, { size: 3, volume: 1.5, range: 1500 }],
  // The dresser, the workshop, the wall.
  [broken.supperRoof + 0.1, 'porcelain', 42, 34, { range: 500 }],
  [8.15, 'glass', 41, 35, { range: 420, volume: 0.7 }],
  [9.15, 'glass', 41, 35, { range: 420, volume: 0.6, pitch: 1.2 }],
  [broken.workshop + 0.15, 'rubble', 40, 42, { range: 900 }],
  [broken.breach + 0.1, 'rubble', 49, 64, { range: 700 }],
  [16, 'slab', 36, 46, { size: 1.6, range: 900 }],
  // Nine stones, nine dents.
  ...landings.map((t, j) => {
    return [t, 'stone', stoneAt(j, t)[0] + 1.5, 66, { range: 620, pitch: 1.15 - j * 0.04 }]
  }),
  // The belfry works in its joints for as long as it is in the air, and comes down softly.
  ...[11.4, 14.6, 17.9, 21.3, 25.6, 29.8, 32.6].map((t, n) => [
    t,
    n % 3 === 1 ? 'chain' : 'creak',
    ...inBelfry(6 + 5 * (n % 3), 11, t),
    { range: 620, volume: 0.7, size: 1.4 },
  ]),
  [35, 'settle', 106, 65, { size: 2, volume: 1.4, range: 900 }],
  [36.4, 'behind:thunder', 90, 20, { volume: 0.8, range: 1600 }],
].sort((a, b) => a[0] - b[0])

// Next door somebody plays. Steps of the scale, one in half a second of T.
const tune = [0, 2, 4, 2, 5, 4, 2, null, 1, 2, 4, 1, 0, null, null, null]
const mod = (n, m) => ((n % m) + m) % m

const kind = {
  always: true,
  start: (it) => (it.was = null),
  step(it, w) {
    const { land } = it
    const { state, kept } = land
    const { t } = kept
    const was = it.was ?? t
    it.was = t
    const h = w.hero
    if (w.landOf(h.x, h.y - 8) !== land) return
    const place = (col, row) => [land.left + col * 16, land.top + row * 16]
    const goes = state.goes !== 0
    // At the end the last of them dies away as well.
    const late = Math.min(1, Math.max(0, (end - t) / 3))
    if (late) w.hold('chord', { id: it.id, at: mod(t, end) / 5, gain: (goes ? 0.5 : 0.34) * late })
    // The last stretch of a fall starts at the dent when she winds back.
    const j = landings.findIndex((at) => t < at && t > at - 1)
    if (goes && j >= 0) {
      const near = 1 - (landings[j] - t)
      const [col, row] = stoneAt(j, t)
      const [x, y] = place(col + 1.5, row + 1)
      w.hold('wind', { id: it.id + '-stone', x, y, range: 440, pitch: 3 - 6 * near, gain: 0.5 * near })
    }
    if (late && goes && t > 27 && wet(land, w))
      w.hold('water', { id: it.id + '-rain', pitch: 2, gain: 0.16 * late })
    if (goes && t > 11.5 && t < 34.5) {
      const [x, y] = place(...inBelfry(12, 6, t))
      w.hold('wind', { id: it.id + '-wind', x, y, range: 700, gain: 0.22, pitch: 2 })
    }
    // Whoever is set to another time by a jump has not heard anything in between.
    if (was === t || Math.abs(t - was) > 0.5) return
    const [from, to] = [Math.min(was, t), Math.max(was, t)]
    for (const [at, voice, col, row, more] of events)
      if (at > from && at <= to) w.noise(voice, ...place(col, row), more)
    supper(w, place, from, to)
  },
}

function supper(w, place, from, to) {
  const beat = Math.floor(to * 2)
  if (beat === Math.floor(from * 2) || to > broken.stumpRoof) return
  const [x, y] = place(38, 33)
  const before = to < 0
  const step = tune[mod(beat, tune.length)]
  if (step !== null)
    w.noise('fiddle', x, y, { note: step, range: before ? 900 : 620, volume: before ? 0.8 : 0.45 })
  if (!before) return
  if (beat % 5 === 0) w.noise('spoon', x - 40, y, { range: 700 })
  if (mod(beat, 7) === 3) w.noise('giggle', x + 30, y, { range: 700, volume: 0.7 })
  if (mod(beat, 6) === 1) w.noise('glass', x - 10, y, { range: 700, volume: 0.5, pitch: 0.85 })
}

export const score = () => ({ kind, id: 'score', x: 0, y: 0, free: true })
