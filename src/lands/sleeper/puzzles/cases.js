import { at } from '../../kit/place.js'
import { belonging } from '../parts/belonging.js'
import { looseCase } from '../parts/case.js'
import { hole } from '../parts/hole.js'
import { about, isAway } from '../parts/leaves.js'
import { people } from '../texts.js'

// Whose is whose. Four passengers hold on to four cases of the same make, and every one is a little unhappy.
// The fifth case belongs to nobody on board. Without it there is nothing to give for another.
const size = 16
const personOf = (it) => (it.owner ??= it.land.things.find((one) => one.name === it.who))

/** What the wrong case does to whoever sits beside it, by the letter of the case. */
const troubles = {
  // His newspaper is wet, and so is he.
  w({ d, ctx }, x, y, t) {
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * 0.8
    d('#a9d3d8', x - 15, y - 1, 34, 2)
    d('#6d9ab8', x - 11, y, 26, 1)
    ctx.globalAlpha = before
    for (let n = 0; n < 3; n++) {
      const u = (t * 0.7 + n * 0.37) % 1
      d('#a9d3d8', x - 7 + n * 7, y - 30 + Math.round(28 * u * u), 1, 3)
    }
  },
  c: null,
  // Dark glasses, at that hour.
  b: null,
  d: null,
  n: null,
}

const cased = (who, letter, room, place, more = {}) =>
  at(
    ...place,
    belonging({
      who,
      view:letter,
      lines: people[who],
      looksAway(it) {
        const owner = personOf(it)
        return owner ? isAway(owner) : about(it.land, letter, room)
      },
      around(b, it, w, t, now) {
        const owner = personOf(it)
        if (owner && !isAway(owner)) troubles[now]?.(b, Math.round(owner.x), Math.round(owner.y), t)
      },
      ...more,
    }),
  )

// The ice under Hodge's chair rises and sinks, and his case with it.
function onIce(it, w) {
  const from = it.homeY - 7 * size
  let top = it.homeY
  for (const box of w.boxes)
    if (box.left <= it.x && box.right > it.x && box.top >= from && box.top < top) top = box.top
  for (let y = from; y < top; y += 4) if (w.plane.filled(it.x, y, y + 1)) top = y
  it.y = top
}

// Once Burl has moved into the garden, his case has moved with him.
function besideHim(it) {
  const owner = personOf(it)
  if (!owner) return
  it.x = Math.round(owner.homeX) - 26
  it.y = Math.round(owner.homeY)
}

export const cases = [
  cased('hodge', 'm', 2, [97, 33], { follow: onIce }),
  cased('burl', 'a', 1, [54, 33], { follow: besideHim }),
  cased('delve', 't', 6, [246, 27], { dx: 8, dy: -21 }),
  cased('amble', 'm', 6, [258, 27], { dx: 3, dy: -21 }),
  // On the floor of the little room in the luggage, that has a window and nobody in it.
  at(291, 27, looseCase({ id: 'loose-case' })),
  at(245, 34, hole()),
]
