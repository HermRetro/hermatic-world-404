import { hookOf, below, gone, leftOf } from '../line.js'
import { bend } from '../country/fold.js'

// What of the country can be stood on or held: it is where its piece is, and takes along whoever is on it.
// Below the train nothing of it is there, only the ride back (`round.js`).
const size = 16

const place = (it) => leftOf(it.land, it.hook) + it.col * size
const there = (it) => !below(it.land, it.hook) && it.hung

const kind = {
  always: true,
  layer: 3,
  start(it, w) {
    it.hook = hookOf(it.land, it.of)
    it.hung = !it.needs || !!w.on(it.land, it.needs)
    it.away = !there(it)
    it.x = place(it)
    it.y = it.homeY
  },
  step(it, w) {
    // Hung on another hook, it changes its place while it is below.
    if (it.away) it.hook = hookOf(it.land, it.of)
    // Nothing appears before her eyes: it is there from the first or comes in at the front.
    if (!it.hung && gone(it.land, it.hook)) it.hung = !!w.on(it.land, it.needs)
    const away = !there(it)
    const goal = place(it)
    if (away || it.away || Math.abs(goal - it.x) > 4 * size) it.x = goal
    else if (Math.round(goal) !== Math.round(it.x)) w.glide(it, goal, it.y)
    it.away = away
  },
  box(it) {
    if (it.away || !it.levels) return null
    return it.levels.map(([from, to, row, solid]) => ({
      left: Math.round(it.x) + from * size,
      right: Math.round(it.x) + to * size,
      top: it.y + row * size,
      bottom: it.y + row * size + (solid ? size : 4),
      ledge: !solid,
    }))
  },
  rope: (it) => (it.away || !it.rope ? null : [Math.round(it.x) + 8, it.y, it.y + it.rope * size]),
  light: (it) =>
    it.away || !it.shines ? null : { x: it.x + it.shines[0], y: it.y + it.shines[1], radius: 70 },
  paint(it, b, w, t) {
    // It goes down over the roller with its piece, when nobody can stand on it any more.
    if (!it.hung || gone(it.land, it.hook)) return
    bend(b.ctx, it.land, () => it.draw(b, Math.round(it.x), it.y, it, w, t), {
      left: it.x,
      right: it.x + it.span,
      art: it.art,
      y: it.y - (it.rise ?? 0),
    })
  },
}

/**
 * A part of a piece of the country, standing in its square at (`col`, `row`) of the piece.
 *
 * - `of` the letter of the piece
 * - `levels` floors: `[from, to, row, solid]`, columns and rows counted from its square, `to` not included
 * - `rope` squares of rope to climb instead
 * - `art` a drawing (`still`), `span` its width, `rise` how far it reaches above its square
 * - `needs` a signal without which it does not hang there; it first comes in at the front
 * - `draw(b, x, y, it, w, t)` what moves on it
 */
export const moving = ({ land, col, row, draw = () => {}, ...more }) => ({
  kind,
  era: 'now',
  col,
  x: land[0] + col * size,
  y: land[1] + row * size,
  free: true,
  w: more.span,
  h: 160,
  draw,
  ...more,
})
