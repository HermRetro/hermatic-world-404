import { emit } from '../../../lighting/lights.js'
import { prompts } from '../../words.js'

// The small things of the houses. Nothing is won with them and nobody says a word about it: she touches something
// that looks as if it would answer, and it answers.

const R = Math.round

const kind = {
  passing: true,
  reach: 6,
  start(it) {
    it.hit = -99
    it.n = 0
    it.open = 0
    it.up = false
  },
  prompt(it, w) {
    // In the air E is for her own things, and whatever is still busy is left to it.
    if (!w.hero.ground || !w.meets(it)) return null
    if (it.busy && w.time - it.hit < it.lasts) return null
    return prompts[(it.up && it.shuts) || it.word]
  },
  // With full hands she throws or sets down, and does not play.
  wants: () => null,
  first: () => -3,
  use(it, w) {
    const sounds = [it.sound].flat()
    const sound = sounds[it.n % sounds.length]
    const high = it.y - it.high
    if (it.notes) w.play(it, it.notes[it.n % it.notes.length], { name: sound, up: it.high, range: 120 })
    else w.noise(sound, it.x, high)
    it.n++
    it.hit = w.time
    if (it.stays) it.up = !it.up
    if (it.puff && (!it.stays || it.up)) w.puff({ x: it.x, y: high, ...it.puff })
    it.then?.(it, w)
    return 'operate'
  },
  step(it, w, dt) {
    const goal = it.up ? 1 : 0
    const pace = w.reduced ? 9 : 5
    it.open += Math.max(-dt * pace, Math.min(dt * pace, goal - it.open))
    it.goes?.(it, w, dt)
  },
  light(it, w) {
    const k = it.glow ? glowing(it, w) : 0
    return k > 0.1 ? { x: it.x, y: it.y - (it.glow.up ?? it.high), radius: it.glow.radius * k } : null
  },
  paint(it, b, w, t) {
    const age = w.time - it.hit
    const { ctx } = b
    const k = it.glow ? glowing(it, w) : 0
    if (k > 0.05)
      emit(ctx, it.x, it.y - (it.glow.up ?? it.high), it.glow.radius * k, it.glow.color, 0.8 * k)
    ctx.save()
    ctx.translate(R(it.x), R(it.y))
    it.shows(b, {
      it,
      w,
      t,
      age,
      u: Math.min(1, age / it.lasts),
      busy: age < it.lasts,
      still: w.reduced,
    })
    ctx.restore()
  },
}

const glowing = (it, w) => (it.stays ? it.open : Math.max(0, 1 - (w.time - it.hit) / it.lasts))

/** How far something that was pushed still swings: `much` pixels at first, and less and less. */
export const sway = ({ still, busy, age, u }, much = 3, pace = 13) =>
  still || !busy ? 0 : R(much * Math.sin(age * pace) * (1 - u))

/**
 * Something of the furniture that answers E, for the pleasure of it.
 *
 *   at(26, 10, answers({ word: 'tap', sound: 'clank', high: 30, shows: (b, s) => … }))
 *
 * - `word` a name from `prompts`; `shuts` another one for while it is open
 * - `sound` a name or several, one after the other; with `notes` they are played as steps of the scale
 * - `lasts` seconds until it is still again, `busy` it does not answer meanwhile
 * - `stays` it stays open until she shuts it: `it.open` goes from 0 to 1
 * - `high` pixels over the floor: where it is heard, puffs and shines; `puff`, `glow: { radius, color }`
 * - `shows(b, { it, w, t, age, u, busy, still })` draws it from the middle of its foot, up is negative
 * - `then(it, w)` once it was touched, `goes(it, w, dt)` in every step
 * @param {Record<string, any>} options
 */
export const answers = ({
  word = 'touch',
  sound = 'knock',
  lasts = 1,
  high = 18,
  layer = 0,
  ...own
}) => ({
  kind: layers[layer] ?? (layers[layer] = { ...kind, layer }),
  word,
  sound,
  lasts,
  high,
  w: 16,
  h: 34,
  era: 'now',
  shows: () => {},
  ...own,
})
/** @type {Record<number, any>} */
const layers = {}
