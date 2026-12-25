import { addressed, described, held } from '../../words.js'

// What she has just got or handed over, in words for whoever does not see the picture. Everybody else sees it
// over her head.
const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1)
/** Who a letter is for, by the name it has in the save. */
export const addressee = (who) => addressed[who] ?? capital(who)

const spoken = { tape: capital, letter: addressee, item: (name) => name.replaceAll('-', ' ') }

/** What a name in the save stands for, or '' if it is nothing she could hold. */
export function called(name) {
  const [sort, rest] = name.split(':')
  return rest && Object.hasOwn(held, sort) ? held[sort](spoken[sort]?.(rest) ?? rest) : ''
}

/** Has a line read out for whoever listens to the page. What happens in one moment is one line. */
export function aloud(w, text) {
  const until = w.time + 6
  const already = w.beside?.until === until ? w.beside.text + ' ' : ''
  w.beside = { text: already + text, until }
}

/** She has got these things: names in the save, or what is written over a find. */
export function got(w, ...names) {
  if (names.length > 1 && names.every((name) => name.startsWith('letter:'))) {
    aloud(w, described.letters(names.map((name) => addressee(name.slice('letter:'.length)))))
    return
  }
  const all = names.map((name) => (/^\w+:\S/.test(name) ? called(name) : name)).filter(Boolean)
  if (all.length) aloud(w, described.gets(all))
}
