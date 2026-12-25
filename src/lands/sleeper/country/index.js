import { hookOf, leftOf, lineOf, pieceAt, below, gone, standing } from '../line.js'
import { back } from './back.js'
import { bend } from './fold.js'
import { from, wide } from './ground.js'
import { bare, borne, pieces } from './pieces.js'

const size = 16

/** Everything of the country that shows between two world x. */
export function country(ctx, land, [left, right], t) {
  const y = land.top + from * size
  const { hooks } = lineOf(land)
  for (let hook = 0; hook < hooks.length; hook++) {
    if (gone(land, hook)) continue
    const x = leftOf(land, hook)
    if (x > right || x + wide < left - 100) continue
    // Where nothing hangs, one sees who stands behind it.
    const art = pieces[hooks[hook]] ?? back(t, { sits: standing(land) })
    bend(ctx, land, () => {}, { left: x, right: x + wide, art, y })
  }
}

/**
 * With reduced motion the country does not run past: beside every carriage stands a still picture of the piece
 * that covers most of it, and the next one comes up over it. Only what one can stand on goes by, with what
 * bears it.
 */
export function stills(ctx, land, [left, right]) {
  const y = land.top + from * size
  const first = Math.max(0, Math.floor((left - land.left) / wide))
  for (let room = first; room < 10 && land.left + room * wide < right; room++) {
    const x = land.left + room * wide
    const here = pieceAt(land, x + wide / 2)
    if (!here) continue
    const come = here.left + wide - (x + wide / 2)
    const before = here.hook ? here.hook - 1 : 12
    const show = (letter) => (bare[letter] ?? pieces[letter] ?? back(0, { still: true })).flat(ctx, x, y)
    const alpha = ctx.globalAlpha
    const fade = Math.min(1, come / 90)
    if (fade < 1) show(lineOf(land).hooks[before])
    ctx.globalAlpha = alpha * fade
    show(here.letter)
    ctx.globalAlpha = alpha
  }
  for (const [letter, art] of Object.entries(borne)) {
    const hook = hookOf(land, letter)
    const x = leftOf(land, hook)
    if (!below(land, hook) && x < right && x + wide > left)
      bend(ctx, land, () => {}, { left: x, right: x + wide, art, y })
  }
}
