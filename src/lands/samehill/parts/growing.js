import { ring } from '../../kit/parts/finds/rings.js'

const size = 16

/** With a warm evening and the right tune the tree grows while she looks on, from its foot up. */
const growing = 2.6
export function grow(land, w) {
  const { state } = land
  const { tree } = state
  if (
    state.lastTree === 'now' &&
    tree === 'tall' &&
    w.on(land, 'evergreen') &&
    land.kept.hill < 3 &&
    state.seen
  ) {
    state.grew = w.time
    w.call('hull', land.left + 134 * size, land.top + 16 * size, null, 500)
    ring(w, land, land.left + 134 * size, land.top + 12 * size, { from: 10, to: 120, lasts: 2 })
  }
  state.lastTree = tree
  state.seen = true
}
/** How much of it stands already, from 0 to 1. */
export const grown = ({ state }, w) =>
  w.reduced ? 1 : Math.min(1, (w.time - (state.grew ?? -9)) / growing)
