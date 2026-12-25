import { ink, peach, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { prompts } from '../../../words.js'

// Three knocks are the polite knock, everywhere. Once the one door it begins with
// has answered to it (`w.agreed.knock`), the first door she
// knocks at three times in each land answers three times, once.
const R = Math.round

export const polite = 3

// So long after the last knock they are counted. The answer comes after a moment, and slower than hers.
const pause = 0.85
const thinks = 0.6
const slow = 0.55

export function silence(it) {
  it.knocks = []
  it.answers = []
  it.counted = false
  it.jolt = 0
}

/** One knock of hers. */
export function knock(it, w) {
  // Whoever is answering is not interrupted.
  if (it.answers.length) return 'operate'
  if (it.counted) silence(it)
  it.beyond = w.hero.x < it.x ? 1 : -1
  it.knocks.push(w.time)
  w.call('knock', it.x, it.y - 20, it, 180)
  return 'operate'
}

/**
 * One step of a thing that can be knocked at. Counts once she has stopped, lets it answer, and says how
 * many knocks there were in the step they are counted, else 0.
 */
export function counting(it, w, dt) {
  const { knocks } = it
  if (!knocks.length) return 0
  it.jolt = Math.max(0, it.jolt - dt)
  for (const answer of it.answers)
    if (!answer.done && w.time >= answer.at) {
      answer.done = true
      it.jolt = 0.12
      w.call('knock-back', it.x, it.y - 20, it, 220)
    }
  const quiet = w.time - (it.answers.at(-1)?.at ?? knocks.at(-1))
  if (it.counted) {
    if (quiet > pause + 0.5) silence(it)
    return 0
  }
  if (quiet < pause) return 0
  it.counted = true
  if (answers(it, w, knocks.length))
    it.answers = knocks.map((_, n) => ({ at: w.time + thinks + n * slow, done: false }))
  return knocks.length
}

function answers(it, w, n) {
  if (it.replies) return n === (it.code ?? polite)
  const mark = 'knocked:' + it.land.id
  if (n !== polite || !w.on(it.land, w.agreed.knock) || w.found.has(mark)) return false
  w.found.add(mark)
  return true
}

/** A ring for each knock, on the far side of the door: that is where it is heard. The answer fills them. */
export function showKnocks(it, b) {
  const { knocks, answers, beyond } = it
  const y = R(it.y) - 30
  for (let n = 0; n < knocks.length; n++) {
    const x = R(it.x) + beyond * (21 + n * 12)
    b.disk(ink, x, y, 5)
    b.disk(peach, x, y, 4)
    b.disk(ink, x, y, 2)
    if (answers[n]?.done) b.disk(cream, x, y, 3)
  }
}

const wood = {
  layer: 0,
  reach: 12,
  start: silence,
  prompt: () => prompts.knock,
  wants: (it, w) => (w.hero.low ? null : prompts.knock),
  // What takes her load comes first.
  first: (it, w) => (w.carried ? -6 : 0),
  grip: (it, h) => [it.x + Math.max(-6, Math.min(6, h.x - it.x)), it.y - 19],
  use: knock,
  step(it, w, dt) {
    const n = counting(it, w, dt)
    if (n && it.replies && n === (it.code ?? polite) && it.sets) w.set(it.land, it.sets, true, true)
  },
  near: showKnocks,
}

/**
 * Something she can knock at that the land itself has painted: a wardrobe, a boarded door, the side of a
 * coach.
 *
 *   k: knockable({ tall: 3 })
 *
 * - `tall` in squares: where the key to press stands over it
 * - `replies` it always answers, `code` how many knocks it wants for that, by itself three
 * - `sets` a signal kept for good once it has answered
 */
export const knockable = ({ tall = 3, ...own } = {}) => ({ kind: wood, w: 20, h: tall * size, ...own })
