import { brush } from '../../../art/brush.js'
import { leftOf, lineOf, pieceAt, below } from '../line.js'
import { bend } from './fold.js'
import { from, wide } from './ground.js'
import { pieces } from './pieces.js'

const size = 16

/** Everything of the country that shows between two world x. The gap shows nothing but what holds it together. */
export function country(ctx, land, [left, right], t) {
  const y = land.top + from * size
  const { hooks } = lineOf(land)
  for (let hook = 0; hook < hooks.length; hook++) {
    if (below(land, hook)) continue
    const x = leftOf(land, hook)
    if (x > right || x + wide < left - 100) continue
    const art = pieces[hooks[hook]]
    if (art) bend(ctx, land, () => {}, { left: x, right: x + wide, art, y })
    else gap(brush(ctx), x, land.top, t)
  }
}

// The missing piece: two ropes from edge to edge, and between them the night.
function gap({ d }, x, top, t) {
  for (const [row, sag] of [
    [27, 34],
    [33, 12],
  ])
    for (let u = 0; u < wide; u += 2) {
      const n = u / wide
      const y = Math.round(
        top + row * size + sag * 4 * n * (1 - n) + (row === 27 ? Math.sin(t * 0.7 + u * 0.01) : 0),
      )
      d('#5c344a', x + u, y + 1, 2, 2)
      d('#d4a27c', x + u, y, 2, 1)
      if (u % 32 === 0) d('#e8c99a', x + u, y - 1, 4, 5)
    }
}

/**
 * With reduced motion the country does not run past: beside every carriage stands a still picture of the piece
 * that covers most of it, and the next one comes up over it.
 */
export function stills(ctx, land, [left, right], t) {
  const y = land.top + from * size
  const first = Math.max(0, Math.floor((left - land.left) / wide))
  for (let room = first; room < 10 && land.left + room * wide < right; room++) {
    const x = land.left + room * wide
    const here = pieceAt(land, x + wide / 2)
    if (!here) continue
    const come = here.left + wide - (x + wide / 2)
    const before = here.hook ? here.hook - 1 : 12
    const show = (letter) =>
      pieces[letter] ? pieces[letter].flat(ctx, x, y) : gap(brush(ctx), x, land.top, t)
    const alpha = ctx.globalAlpha
    const fade = Math.min(1, come / 90)
    if (fade < 1) show(lineOf(land).hooks[before])
    ctx.globalAlpha = alpha * fade
    show(here.letter)
    ctx.globalAlpha = alpha
  }
}
