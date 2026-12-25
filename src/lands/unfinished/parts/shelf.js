import { ink } from '../../../art/brush.js'
import { potsOf } from './pot.js'

// Where pots go that lie about somewhere. A pot she has once had in her hands belongs to the shelf she was
// at last, and is there again as soon as nobody looks at it any more.
const near = 56
const gap = 16

const shelves = (land) => land.things.filter((it) => it.kind === kind)
const slot = (shelf, n) => shelf.homeX + (n - 2.5) * gap

/** Gives a pot its home on a shelf, by the shelf's name. */
export function belong(land, pot, name) {
  const shelf = shelves(land).find((it) => it.name === name)
  pot.homeX = slot(shelf, pot.number)
  pot.homeY = shelf.homeY
}

/** What the land remembers of a pot: '' where it stood first, a shelf, or '@' and the ring it is on. */
export function note(land, pot, value) {
  const { pots } = land.kept
  if (pots[pot.number - 1] !== value) land.kept.pots = pots.with(pot.number - 1, value)
}

// As it was saved: what belongs to this shelf stands on it, and what is on a ring will come back to it.
function setOut(it, w) {
  const { pots, shelf } = it.land.kept
  for (const pot of potsOf(it.land)) {
    const held = pots[pot.number - 1]
    if (held !== it.name && !(held.startsWith('@') && shelf === it.name)) continue
    belong(it.land, pot, it.name)
    if (pot !== w.carried) w.begin(pot)
  }
}

const kind = {
  always: true,
  layer: -2,
  start: (it) => (it.fresh = true),
  step(it, w) {
    if (it.fresh) setOut(it, w)
    it.fresh = false
    const { hero } = w
    if (Math.abs(hero.x - it.x) < near && Math.abs(hero.y - it.y) < 48) it.land.kept.shelf = it.name
    for (const pot of potsOf(it.land)) {
      const held = it.land.kept.pots[pot.number - 1]
      const taken = pot === w.carried || pot.gone
      if (held === '' && !taken) continue
      // One on a ring is the ring's to answer for.
      if (held.startsWith('@') || it.land.kept.shelf !== it.name || held === it.name) continue
      belong(it.land, pot, it.name)
      note(it.land, pot, it.name)
    }
  },
  // A long strip of blotting paper with four round marks where pots have stood.
  paint(it, { d }) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    d(ink, x - 36, y - 3, 72, 4)
    d('#6d3945', x - 35, y - 2, 70, 3)
    d('#ffcc87', x - 35, y - 2, 70, 1)
    for (let n = 1; n <= 4; n++) d('#1b3566', slot(it, n) - 5, y - 2, 10, 1)
  },
}

/** A shelf for the four pots. Its name is what the save says. */
export const potShelf = (id) => ({ kind, id, w: 72, h: 8 })
