import { period } from '../fold.js'
import { grow } from './growing.js'

// Two things that are found by doing them, and that no thing in the land could see.
const size = 16

/** With the handheld up there is no fog and no fold: whoever walks west like that is simply over the hill. */
function unfolded(land, w) {
  const h = w.hero
  const col = (h.x - land.left) / size
  const before = land.state.walked100 ?? col
  land.state.walked100 = col
  if (!h.old || !land.kept.hill || h.y > land.top + 30 * size) return
  if (before < 100 || col >= 100 || before - col > period / 2 || w.on(land, 'unfolded')) return
  w.set(land, 'unfolded', true, true)
  w.event ??= 'mend'
}

/** The great square has taken her once round everything and sits where it sat, a little ashamed. */
function round(land, w) {
  const great = (land.state.great ??= land.things.find((it) => it.w === 80 && it.art === 'samehill'))
  // It is down again, and she has not got up yet.
  if (great.trip?.phase !== 'out' || !great.rounds || w.on(land, 'round')) return
  w.set(land, 'round', true, true)
  w.event ??= 'mend'
}

/** Whoever has knocked at its roof is greeted by its lamp three times. */
function greeted(land, w) {
  const { state } = land
  const since = w.time - (state.met ?? -9)
  if (since > 4 || !w.on(land, 'hello')) return
  if ([1.5, 3].some((at) => since >= at && since < at + 0.05)) state.nod = w.time
}

export function step(land, w) {
  greeted(land, w)
  grow(land, w)
  unfolded(land, w)
  round(land, w)
}
