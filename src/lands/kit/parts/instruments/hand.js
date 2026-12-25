import { ink, peach, cream } from '../../../../art/brush.js'
import { hands } from '../../../stance.js'
import { sense } from '../../body.js'

// The four instruments she finds are used up by nothing and lie in no menu. She takes one out
// where it answers, and it is seen in her hand for as long as that takes.
const R = Math.round

const pictures = {
  fork(b, x, y, dir, w) {
    // Two edges to each tine say that it sings.
    const shiver = w.reduced ? 0 : Math.floor(w.time * 24) % 2
    b.d(ink, x - 4, y - 13, 8, 11)
    b.d(ink, x - 2, y - 3, 4, 8)
    b.d('#8d88a8', x - 3 - shiver, y - 12, 2, 8)
    b.d('#8d88a8', x + 1 + shiver, y - 12, 2, 8)
    b.d('#e9fffb', x - 3 - shiver, y - 12, 1, 7)
    b.d('#e9fffb', x + 1 + shiver, y - 12, 1, 7)
    b.d('#8d88a8', x - 2, y - 5, 4, 2)
    b.d(peach, x - 1, y - 3, 2, 7)
  },
  lens(b, x, y) {
    b.disk(ink, x, y - 6, 6)
    b.disk('#c9744c', x, y - 6, 5)
    b.disk('#4c7691', x, y - 6, 4)
    b.d('#97f5e7', x - 2, y - 9, 3, 1)
    b.d('#97f5e7', x - 3, y - 8, 1, 3)
    b.d(cream, x - 4, y - 10, 3, 1)
  },
  ink(b, x, y, dir) {
    // Held out and tipped over, its neck to the front.
    b.d(ink, x - 5, y - 6, 10, 9)
    b.d('#234a83', x - 4, y - 5, 8, 7)
    b.d('#14234a', x - 4, y - 2, 8, 4)
    b.d(cream, x - 3, y - 4, 1, 3)
    b.d(ink, dir > 0 ? x + 4 : x - 7, y - 4, 4, 5)
    b.d('#dfeeff', dir > 0 ? x + 5 : x - 6, y - 3, 1, 3)
  },
}

/** Whether she has found one of these: `'item:key'`, `['item:lens', 'thumbnail/lent']`. */
export const owns = (w, it, names) => [names].flat().some((name) => w.on(it.land, name))

/** Whether her map keeps it: until it is done for good, or as long as she has nothing yet that would help. */
export const unsolved = (it, w, names) => (it.done || (!it.keep && owns(w, it, names)) ? null : 'left')

/** Takes an instrument out for some seconds: `fork`, `lens` or `ink`. The key is seen in its hole. */
export function takeOut(it, w, name, seconds = 0.7) {
  it.shows = { name, until: w.time + seconds }
}

/** Draws what she took out, in her hand. Belongs into `near`. */
export function inHand(it, b, w) {
  const h = w.hero
  if (!it.shows || w.time > it.shows.until || h.ride) return
  // Gone on already, she has put it away.
  if (Math.hypot(h.x - it.x, h.y - 17 - it.y + it.h / 2) > 74) return
  // With a load on her head, or in the water, she reaches out from below.
  const free = !w.carried && !h.swimming
  const { x, y } = free ? hands(h).front : { x: R(h.x) + h.dir * 11, y: R(h.y) - sense(h) * 15 }
  pictures[it.shows.name](b, x, y, h.dir, w)
}

/**
 * Keeps a part where the thing is that it belongs to: `on` is that thing's id, `at` where on it, in
 * pixels from its foot, or `(host) => [dx, dy]` for one that turns round.
 */
export function follow(it, w) {
  if (!it.on) return
  it.host ??= it.land.things.find((one) => one.name === it.on && !one.gone)
  if (!it.host) throw Error(it.id + ' belongs to ' + it.on + ', which is not in this land')
  if (it.host.gone) return void w.remove(it)
  const [dx, dy] = typeof it.at === 'function' ? it.at(it.host) : (it.at ?? [0, 0])
  it.x = R(it.host.x + dx)
  it.y = R(it.host.y + dy)
}

/** Turns its signal on where it was kept, so that a loaded game finds it as she left it. */
export function recall(it, w) {
  it.done = !!it.keep && w.kept(it)
  if (it.done && it.sets) w.set(it.land, it.sets, true, true)
}

// Two wings and a waist, at any angle: the shape of the key's hole and of the key's own bow.
const wings = Array.from({ length: 4 }, (_, pose) => {
  const a = (pose * Math.PI) / 4
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const spots = []
  for (let y = -3; y <= 3; y++)
    for (let x = -3; x <= 3; x++) {
      const [along, across] = [Math.abs(x * c + y * s), Math.abs(y * c - x * s)]
      if (Math.hypot(x, y) < 3.7 && across <= Math.max(0.4, along * 0.8)) spots.push([x, y])
    }
  return spots
})

/** The butterfly, its middle at x, y. `turn` counts whole turns. */
export function butterfly(b, x, y, turn, color = ink) {
  const pose = ((R(turn * 8) % 4) + 4) % 4
  for (const [u, v] of wings[pose]) b.d(color, x + u, y + v)
}
