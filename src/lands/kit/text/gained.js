// What she has just got or handed over, in words for whoever does not see the picture. Everybody else sees it
// over her head.
const tools = {
  handheld: 'the handheld. Press E to play, hold E to look',
  cable: 'the cable. Press E at a socket or a ring',
  umbrella: 'the umbrella. Hold Up to open it',
}

const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1)
const several = { calwyn: 'Cal and Wyn', arrow: 'The Arrow' }
/** Who a letter is for, by the name it has in the save. */
export const addressee = (who) => several[who] ?? capital(who)

const sorts = {
  gear: (name) => tools[name] ?? 'the ' + name,
  tape: (name) => 'a tape, ' + capital(name),
  letter: (name) => 'a letter for ' + addressee(name),
  sky: (name) => 'a square of ' + name,
  odd: () => 'something odd',
  square: () => 'a loose square',
  item: (name) => 'the ' + name.replaceAll('-', ' '),
}

/** What a name in the save stands for, or '' if it is nothing she could hold. */
export function called(name) {
  const [sort, rest] = name.split(':')
  return rest && Object.hasOwn(sorts, sort) ? sorts[sort](rest) : ''
}

/** Has a line read out for whoever listens to the page. What happens in one moment is one line. */
export function aloud(w, text) {
  const until = w.time + 6
  const already = w.beside?.until === until ? w.beside.text + ' ' : ''
  w.beside = { text: already + text, until }
}

/** She has got these things: names in the save, or what is written over a find. */
export function got(w, ...names) {
  const all = names.map((name) => (/^\w+:\S/.test(name) ? called(name) : name)).filter(Boolean)
  if (!all.length) return
  const last = all.pop()
  aloud(w, 'She has ' + (all.length ? all.join(', ') + ' and ' : '') + last + '.')
}

/** A thing without a name of its own: `a spoon`, `an egg`. */
export const some = (look) => (/^[aeiou]/.test(look) ? 'an ' : 'a ') + look
