import { got } from '../../text/gained.js'

// The postman's bag. Which letters there are, and when he has them, is in `w.rounds`: a list of
// `{ after, names }`, handed in by whoever makes the world.

/** The names of all letters he would give her now, in the order of his rounds: not in her bag, not sent. */
export function bagOf(w) {
  const { rounds } = w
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
