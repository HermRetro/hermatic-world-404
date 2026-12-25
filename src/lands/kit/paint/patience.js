// Pictures that are made once are made in short sittings, as generators: every `yield` is a place to stop.
// One frame never makes more of them than it has time for, whatever comes into sight in it.
const clock = () => globalThis.performance?.now?.() ?? globalThis.__now?.() ?? 0

/**
 * How many milliseconds of a frame go into pictures that are in sight already, into those she will see next, and
 * into the old ground on the screen of the handheld. A tool that wants every picture finished and exact sets
 * `sight` to Infinity.
 */
export const patience = { sight: 8, ahead: 3, old: 2 }

let until = Infinity
let count = 0
/** A new frame, with new time for what is in sight. */
export function begin() {
  until = clock() + patience.sight
  count++
}
/** Which frame this is, also where the time of the world stands still. */
export const frame = () => count
export const ahead = (time = patience.ahead) => clock() + time

/**
 * Goes on with `it.job` and puts what it returns into `it.image`. False if the time was over before it was done.
 * @param {{ job: Generator | null, image: any }} it
 */
export function goOn(it, limit = until) {
  while (it.job) {
    if (clock() >= limit) return false
    const { value, done } = it.job.next()
    if (!done) continue
    it.image = value ?? it.image
    it.job = null
  }
  return true
}
