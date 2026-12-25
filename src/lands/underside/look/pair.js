import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'

// Drawings that are made for the floor and turned over for a ceiling, or for the lower side of a water.

/** A pen for the floor, or for the ceiling: everything a drawing puts down is measured from its foot upwards. */
export const penOf =
  (d, tall, turned) =>
  (tone, x, y, w = 1, h = 1) =>
    d(tone, x, turned ? y : tall - y - h, w, h)

const both = {
  layer: -5,
  paint(it, b) {
    it.draw[0](b.ctx, it.x, it.y)
    it.draw[1](b.ctx, it.x, it.y - it.h + it.tall)
  },
}

/**
 * The same thing on the floor and on the ceiling. `floor` is the first solid row below it and `face` the last
 * solid row over it; `paint(p, wide, tall)` draws it with `p(tone, x, height over the foot, wide, tall)`.
 */
export function twice({ land, col, floor, face, wide, tall, paint, ...more }) {
  const draw = [false, true].map((turned) =>
    still(wide, tall, ({ d }) => paint(penOf(d, tall, turned), wide, tall)),
  )
  return {
    kind: both,
    x: land.at[0] + (col + 0.5) * size,
    y: land.at[1] + floor * size,
    w: wide,
    h: (floor - face - 1) * size,
    tall,
    draw,
    ...more,
  }
}

const one = {
  layer: -5,
  paint(it, b) {
    it.draw(b.ctx, it.x, it.y)
    if (it.shines) emit(b.ctx, it.x, it.y - it.h / 2, it.shines, 0xffcc87, 0.8)
  },
}
/** One such thing with its foot at the upper edge of `row`; `turned` it hangs from there. */
export const lone = ({ land, col, row, turned = false, wide, tall, paint, ...more }) => ({
  kind: one,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + row * size + (turned ? tall : 0),
  w: wide,
  h: tall,
  draw: still(wide, tall, ({ d }) => paint(penOf(d, tall, turned), wide, tall)),
  ...more,
})
