import { passed } from '../behind/hearing.js'
import { voices } from './voices.js'

// The first stone she ever struck here is still on its way. On a later visit its ring comes once more out of
// the west, as wide as a hall, through every wall, and goes by. Nothing is said about it.
const [settles, before, range] = [9, 520, 1500]

const kind = {
  always: true,
  layer: -9,
  start(it) {
    it.since = 0
  },
  step(it, w, dt) {
    const { land } = it
    if (w.kept(it)) return
    if (!land.kept.first) return void remember(it, w)
    if (w.visits(land.id) <= land.kept.firstVisit) return
    const { hero } = w
    const here = hero.x > land.left && hero.x < land.right && hero.y > land.top && hero.y < land.bottom
    // Not while something else sounds, or one would take it for an echo.
    it.since = here && passed(w, hero.x, hero.y, 100) > 3 ? it.since + dt : 0
    if (it.since < settles) return
    w.keep(it)
    const { note, pitch } = voices[land.kept.first]
    const x = Math.max(land.left + 8, hero.x - before)
    w.call('first', x, hero.y - 20, it, range, { voice: land.kept.first, note, pitch, sound: 'crystal' })
  },
}

// A stone on the upper floor or in the adit, struck by her own hand.
function remember({ land }, w) {
  const one = w.waves.find((call) => call.voice && call.name === 'chime' && !call.after)
  if (!one || one.x > land.left + 640 || one.y > land.top + 640) return
  land.kept.first = one.voice
  land.kept.firstVisit = w.visits(land.id)
}

/** Nothing to look at. Its place does not matter, it is always awake. */
export const firstNote = (options) => ({ kind, w: 8, h: 8, free: true, ...options })
