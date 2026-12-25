// The pale marks in the paper are the windows, seen from in front. Nothing opens there. But whoever knocks at
// one is heard on the other side: the shutters go open by a crack there, warm light comes through the sheet for
// a moment, and it is knocked back from inside, once more than she did.
import { emit } from '../../../lighting/lights.js'
import { frames } from '../look/frames.js'
import { across, down } from '../look/places.js'
import { tall, wide } from './windows/shutters.js'
import { prompts } from '../../words.js'

const hears = 0.9
const answers = [1.3, 1.65]
const ends = 2.9
/** Only right before the middle of one, so that the rest of the white leaves E to her handheld. */
const middle = 13
const low = 45

const kind = {
  layer: -4,
  // Whatever stands before one answers first.
  first: () => -50,
  start: (it) => (it.since = null),
  prompt: (it, w) =>
    it.since === null && !w.hero.old && Math.abs(w.hero.x - it.x) < middle ? prompts.knock : null,
  use(it, w) {
    it.since = 0
    w.call('knock', it.x, it.y - 20, it, 120)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.since === null) return
    const was = it.since
    it.since += dt
    for (const [n, moment] of answers.entries())
      if (was < moment && it.since >= moment)
        w.noise('knock-back', it.x, it.y - 20, { volume: 0.8 - 0.2 * n })
    if (it.since > ends) it.since = null
  },
  // It comes and goes in steps of two pixels, never at once.
  paint(it, b, w) {
    if (it.since === null || it.since < hears) return
    const share = Math.min(1, (it.since - hears) / 0.5, (ends - it.since) / 0.7)
    const half = w.reduced ? 4 : 2 * Math.round(3 * Math.max(0, share))
    if (!half) return
    const [x, top] = [Math.round(it.x), Math.round(it.y) - tall]
    b.d('#ffe3a3', x - half - 1, top + 3, 2 * half + 2, tall - 6)
    b.d('#fff1c4', x - half, top + 3, 2 * half, tall - 6)
    // Somebody stands in the crack, and it is not known who.
    b.d('#e8cf9c', x - 1, top + 16, 3, tall - 19)
    b.d('#e8cf9c', x - 2, top + 12, 5, 5)
    emit(b.ctx, x, top + tall / 2, 40, '#ffcc87', 0.25 * Math.max(0, share))
  },
}

export const marks = frames.map((frame) => ({
  kind,
  id: 'mark-' + frame.name,
  // The low ones hang over the floor, higher than her head. To the others she has to climb.
  reach: frame.row > low ? 48 : 8,
  x: across(frame.front) + wide / 2,
  y: down(frame.row) + tall,
  w: wide,
  h: tall,
}))
