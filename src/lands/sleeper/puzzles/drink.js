import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { afloat, ice, iceOf } from '../parts/ice.js'
import { studying } from '../parts/postcard.js'
import { about } from '../parts/leaves.js'
import { thawing } from '../parts/thaw.js'
import { signs } from '../texts.js'

// A Long Drink. The shelf is eight squares up. If the tank stands over the hatch long enough the floor comes to
// the shelf; how long that is depends on how far the Inspector has to come.
const chair = afloat({
  layer: 0,
  box: (it) => ({ left: it.x - 8, right: it.x + 8, top: it.y - 11, bottom: it.y - 7, ledge: true }),
  paint(it, { d }) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    d(ink, x - 10, y - 30, 5, 30)
    d('#7fb6c6', x - 9, y - 29, 3, 28)
    d(ink, x - 9, y - 12, 19, 5)
    d('#a9d3d8', x - 8, y - 11, 17, 2)
    d(ink, x + 5, y - 8, 4, 8)
    d('#7fb6c6', x + 6, y - 8, 2, 7)
    // What becomes of a snowman who sits in a warm draught.
    d('#7fb6c6', x - 14, y - 1, 31, 1)
  },
})

// Tells everybody in the van that the Moon stands before the window, and how the last drink went.
const watch = {
  always: true,
  step(it, w) {
    const { land } = it
    const high = iceOf(land)
    const lit = (about(land, 'm', 2) || studying(w, land, 'hodge')) && high < 1
    if (lit !== !!w.on(land, 'moonlit')) w.set(land, 'moonlit', lit)
    it.top = Math.max(it.top ?? 0, high)
    if (high || !it.top) return
    if (it.top > 6) land.state.short = it.top < 76
    it.top = 0
  },
}

export const drink = [
  ice.map(({ col, ...slab }) => at(col, 33, { ...slab, dx: -8 })),
  at(101, 33, { kind: chair, id: 'hodge-chair', era: 'now', free: true, w: 18, h: 30 }),
  at(110, 25, thawing({ sets: 'cold' })),
  at(94, 19, label({ text: signs.coldVanHatch, look: 'stake', era: 'now' })),
  at(100, 30, { kind: watch, id: 'cold-watch', era: 'now', free: true, w: 16, h: 16 }),
]
