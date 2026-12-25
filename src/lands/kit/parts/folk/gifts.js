import { got } from '../../text/gained.js'
import { collect } from '../../text/pages.js'
import { lend } from '../loads/lent.js'
import { split } from '../loads/pile.js'

// What people hand over and what they are handed. A thing somebody gave has a name of its own for good, so
// the save knows where it went, like any other load.

/** What a gift is known by in the save: its own name, or what it is. */
export const giftName = (gift) => (typeof gift === 'string' ? gift : (gift.id ?? gift.what ?? 'thing'))
/** Whether it is a thing that lies in the world, and not a paper, a tool or a mere name. */
export const lies = (gift) => !!gift?.kind

/** Hands her something: the name of a tool or of a thing of the world, a paper, or a thing to carry. */
export function give(it, w, gift) {
  if (typeof gift === 'string') {
    const name = gift.includes(':') ? gift : 'gear:' + gift
    w.found.add(name)
    got(w, name)
    w.event = 'gear'
  } else if (gift.leaves) {
    collect(w, gift)
    w.read(gift)
    w.event = 'read'
  } else {
    const way = Math.sign(w.hero.x - it.x) || it.dir
    lay(it, w, gift, it.x + way * 14, it.y - 16)
    w.event = 'drop'
  }
  // Her hand goes to whoever gives it, and what she reads from now on is hers.
  w.handled = { it, hers: true }
  w.puff({ x: it.x, y: it.y - 20, count: 6, colors: ['#fff3bb', '#ffcc87'] })
}

function lay(it, w, gift, x, y) {
  const id = gift.id ?? it.name + '-' + giftName(gift)
  if (it.land.things.some((one) => one.name === id && !one.gone)) return
  w.add(it.land, { ...gift, id, x, y, lasts: true })
}

/** After loading a thing that was given is there again. If it went on to somebody else, it knows that itself. */
export function giveAgain(it, w, gift) {
  if (lies(gift)) lay(it, w, gift, it.x + 14, it.y - 4)
}

/** Somebody takes what is on her head, for good. `place` is the name that is kept for it. */
export function takeFrom(w, place) {
  const load = split(w.carried)
  load.kind.given?.(load, w)
  lend(w, { id: place }, load)
  w.remove(load)
}
