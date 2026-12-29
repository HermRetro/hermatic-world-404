import { studying } from './postcard.js'
import { usual, wide, xOf } from '../line.js'

// Some passengers go by the country and not by a clock: when their piece comes to their carriage they get up,
// and a little after it has gone they sit down again. If the country stands, they stay where they are.

/** Whether a piece is beside the middle of a carriage, or will be in `before` seconds, or was `after` ago. */
export function about(land, letter, room, before = 1.5, after = 2.5) {
  const middle = land.left + room * wide + wide / 2
  const left = xOf(land, letter)
  return left <= middle + before * usual && left + wide > middle - after * usual
}

const round = 20
const half = round / 2

/**
 * A day for a `person`: at home until the piece `letter` comes to carriage `room`, then `there`, a stop
 * like any other with the way `by`; `back` is the way home.
 */
export const leavesFor = (letter, room, { there, back = [], home = {}, pace = 60 }) => ({
  pace,
  every: round,
  excuse: null,
  stops: [
    { ...there, at: 0, name: 'out' },
    { to: [0, 0], ...home, by: back, at: half, name: 'home' },
  ],
  clock(w, land, it) {
    const out = about(land, letter, room) || studying(w,land,it.name)
    if (it.isOut !== out) {
      // Whoever is met for the first time has been where he is for a while.
      it.since = it.isOut === undefined ? w.time - half : w.time
      it.isOut = out
    }
    const spent = Math.min(half - 0.1, w.time - it.since)
    return out ? spent : half + spent
  },
})

/** Whether somebody is far enough from the place where he sits not to see what happens there. */
export const isAway = (one) =>
  !one || one.away || Math.abs(one.x - one.homeX) > 22 || Math.abs(one.y - one.homeY) > 20
