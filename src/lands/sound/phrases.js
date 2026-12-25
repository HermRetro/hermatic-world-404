import { melody, bass } from '../../frontier/audio/score.js'

// The song of the old trails and what the lands make of it. Two bars at a time:
// `notes` says which step of the scale begins on which eighth, `roots` which key
// lies under each bar, `long` how many eighths there are.

/** @typedef {{ notes: Record<number, number>, roots: number[], long?: number }} Phrase */

/** The eight phrases of the song. @type {Phrase[]} */
export const phrases = melody.map((notes, i) => ({ notes, roots: [bass[i * 2], bass[i * 2 + 1]] }))

/** A phrase of a land's own. */
export const own = (notes, ...roots) => ({ notes, roots })

/** The same in three: twelve eighths instead of sixteen, and what crowds together falls away. */
export function waltzed({ notes, roots }) {
  const three = {}
  for (const [at, step] of Object.entries(notes)) three[Math.floor(+at * 0.75)] ??= step
  return { notes: three, roots, long: 12 }
}

/** So slow that nobody knows it any more: one phrase laid out over `times` as many bars. */
export const stretched = ({ notes, roots }, times) =>
  Array.from({ length: times }, (_, part) => {
    const mine = Object.entries(notes)
      .map(([at, step]) => [+at * times - part * 16, step])
      .filter(([at]) => at >= 0 && at < 16)
    const root = roots[Math.floor((part * roots.length) / times)]
    return { notes: Object.fromEntries(mine), roots: [root, root] }
  })

/** One of the short tunes she can play herself, twice, as a phrase of the music. */
export const quoted = ({ notes }) => ({
  notes: Object.fromEntries(
    [0, 8].flatMap((bar) => Object.entries(notes).map(([at, step]) => [+at + bar, step])),
  ),
  roots: [50, 47],
  long: 16,
})

/** Changes single notes of a phrase: `changed(phrases[0], { 5: 4, 12: null })`. */
export function changed(phrase, notes) {
  const all = Object.entries({ ...phrase.notes, ...notes }).filter(([, step]) => step !== null)
  return { ...phrase, notes: Object.fromEntries(all) }
}

/**
 * How many notes of a tune came before each of its phrases, so that `every fourth note`
 * means the same ones each time round.
 */
export function counted(tune) {
  let sum = 0
  return tune.map((phrase) => {
    const before = sum
    sum += phrase ? Object.keys(phrase.notes).length : 0
    return before
  })
}
