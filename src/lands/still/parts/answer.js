import { inTower } from './riding.js'

// Whatever looks as if it would answer answers, in the time of this land: the first moment of it comes at once, the
// rest as she goes on, and while she stands it hangs in the air. If she sits long enough it has not happened.
const kick = 0.35
const forgets = 0.02

/** How long ago it was touched, in seconds of T and that first moment; -1 if nothing has happened to it. */
export const ageOf = (it, w) =>
  it.touched === null
    ? -1
    : (w.reduced ? kick : Math.min(kick, w.time - it.real)) + Math.max(0, it.land.kept.t - it.touched)

const present = (it) => !it.there || it.there(it.land.kept.t, it)

const kind = {
  layer: -1,
  start(it) {
    it.touched = null
    it.real = 0
    it.times = 0
    it.settle?.()
    it.begins?.(it)
  },
  step(it, w, dt) {
    it.settle?.()
    const { t } = it.land.kept
    if (it.touched !== null && t < it.touched - forgets) it.touched = null
    it.lives?.(it, w, dt)
  },
  // What a riddle needs comes before what is only there.
  first: () => -40,
  prompt: (it, w) => (it.says && present(it) && w.meets(it) && !it.busy?.(it, w) ? it.says : null),
  use(it, w, h) {
    it.touched = it.land.kept.t
    it.real = w.time
    const sound = Array.isArray(it.voice) ? it.voice[it.times % it.voice.length] : it.voice
    it.times++
    if (sound) w.noise(sound, it.x, it.y - it.h / 2)
    it.does?.(it, w, h)
    return 'operate'
  },
  hear(it, w, call) {
    it.hears?.(it, w, call)
  },
  paint(it, b, w) {
    if (present(it) && w.meets(it)) it.draw?.(b, Math.round(it.x), Math.round(it.y), ageOf(it, w), it, w)
  },
}

/**
 * Something small that is alive or that she can touch.
 *
 * - `says` the word on the button; without it nothing can be done to it
 * - `voice` a sound, or several that take turns; `does(it, w, h)` more of it
 * - `draw(b, x, y, age, it, w)` paints it. `age` is -1 until it is touched, see `ageOf`; everything else it moves by is
 *   `it.land.kept.t`
 * - `on` a storey of the tower it stands in, `col` and `row` there; else it is set down with `at`
 * - `there(t)` the time it exists, `busy(it, w)` when it does not answer
 * - `lives(it, w, dt)` each step, `hears(it, w, call)`
 *
 * @param {any} options
 */
export const answer = ({ on, col, row, ...more }) => ({
  kind: on ? riding : kind,
  w: 24,
  h: 24,
  ...more,
  ...(on ? inTower(on, col, row, more) : {}),
})
const riding = { ...kind, always: true }
