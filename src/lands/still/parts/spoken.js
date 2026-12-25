// Words that belong to the fall: one more arrives with every third of a second of T, none while she stands, and
// when T runs back they go back into the mouth they came from, the last one first. The plate is the same as
// everybody's, see kit/text/speech.js; only its clock is another one.
const pace = 3
// In the game's own time letters arrive at this speed, so a count of letters can be told as a time.
const letters = 42
const lingers = 2.2

/** Something that can be said this way. `it` is whose mouth it is. */
export const mouth = (it) => ({ it, text: null, from: 0, line: null, whole: false })

export const words = (text) => text.split(' ')
const lengthOf = (text, count) => words(text).slice(0, count).join(' ').length

/** Begins to say a text at this moment of T. `whole` says all of it at once, for a moment that does not pass. */
export function begin(own, text, t, whole = false) {
  Object.assign(own, { text, from: t, whole })
  own.line = { text, it: own.it, murmur: false, over: false, rest: [], at: 0, until: 0, whole }
}

/** Says nothing any more. */
export function silent(own, w) {
  if (own.line && w.line === own.line) w.line = null
  own.text = own.line = null
}

/**
 * Shows as much as has been said by now. Answers 'taken' when T went back behind the first word, 'over' some time
 * after the last, and 'said' once all of it stands there.
 */
export function speak(own, w, t) {
  const age = t - own.from
  if (!own.whole && age < -0.05) return 'taken'
  const count = own.whole ? Infinity : Math.floor(age * pace)
  const all = words(own.text).length
  // Somebody else may be speaking.
  if (w.line && w.line !== own.line && !w.line.over) return null
  w.line = count > 0 ? own.line : null
  own.line.at = w.time - (lengthOf(own.text, count) + 0.5) / letters
  own.line.until = w.time + 9
  if (count < all) return null
  return age > all / pace + lingers ? 'over' : 'said'
}
