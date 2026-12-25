import { got } from '../../text/gained.js'

// What Pim has in his bag for her: the further she has come round, the more. Sixteen people get a letter
// from her hand, Cal and Wyn one between them. The last one is his own.
const rounds = [
  { after: 0, names: ['toma', 'fen', 'una', 'mott', 'ren', 'hob'] },
  { after: 2, names: ['osa', 'ada', 'bram', 'ash', 'ori'] },
  { after: 6, names: ['calwyn', 'luz', 'sol', 'arrow'] },
  { after: 15, names: ['nell'] },
  { after: 16, names: ['pim'] },
]

/** The names of all letters he would give her now, in the order of his rounds: not in her bag, not sent. */
export function bagOf(w) {
  const names = rounds.flatMap((round) => round.names)
  const sent = names.filter((name) => w.found.has('sent:' + name)).length
  return rounds
    .filter((round) => sent >= round.after)
    .flatMap((round) => round.names)
    .filter((name) => !w.found.has('letter:' + name) && !w.found.has('sent:' + name))
}

/** Puts them into her bag and says which. */
export function handOver(w) {
  const names = bagOf(w)
  for (const name of names) w.found.add('letter:' + name)
  got(w, ...names.map((name) => 'letter:' + name))
  return names
}
