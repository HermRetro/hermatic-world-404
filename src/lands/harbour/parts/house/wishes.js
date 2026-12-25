import { flown, means } from '../flags/grammar.js'

// What is wished of the house. For COME every mast in reach has one vote, and NOT COME is a vote for the other
// side; UP, NOT UP, HOLD and NOT HOLD follow whatever was said last.
const west = { lee: true, ada: true, bram: false }
/** The masts whose crews reach its ropes. */
export const near = Object.keys(west)
// A crew does not let go before it has read and stamped the next sentence, and not at once when none comes.
const lets = 8

/** One step: `it.pulls` is what each crew does with its rope just now. */
export function listen(it, dt) {
  for (const mast of near) {
    const now = flown(it.land, mast)
    if (now?.spread && now.obeyed !== undefined)
      it.pulls[mast] = means(now.read, 'kettle') ? { ...now.read, obeyed: now.obeyed, idle: 0 } : null
    else if (it.pulls[mast] && (it.pulls[mast].idle += dt) > lets) it.pulls[mast] = null
  }
}

const said = (it, ...acts) => near.filter((mast) => acts.includes(it.pulls[mast]?.act))

/** -1 to Ada, 1 to Bram, 0 for a tie. */
export function votes(it) {
  let sum = 0
  for (const mast of said(it, 'come')) sum += west[mast] === !it.pulls[mast].turned ? -1 : 1
  return Math.sign(sum)
}

/** `'up'`, `'down'`, `'hold'` or null. */
export function height(it) {
  const list = said(it, 'up', 'hold').map((mast) => it.pulls[mast])
  if (!list.length) return null
  list.sort((a, b) => b.obeyed - a.obeyed)
  const [{ act, turned }] = list
  if (act === 'hold') return turned ? null : 'hold'
  return turned ? 'down' : 'up'
}

export const shuttered = (it) => said(it, 'where').some((mast) => it.pulls[mast].turned)
