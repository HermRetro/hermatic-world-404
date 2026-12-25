import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { measure, write } from '../../kit/text/write.js'
import { ink, mix, paper, spines, wood } from '../look/tones.js'
import { dry, wet } from '../parts/line.js'

// How a piece of furniture comes to its place, and the two things that stand about everywhere: books that lie
// one on the other, with something to read on their backs, and boards on the wall that carry them.

/** A piece on one side: `piece(wet, 24, 40, paint)(col, row, { dy: -8 })`. All of them stand behind everybody. */
export function piece(page, w, h, paint, options = {}) {
  const kind = decor({ w, h, paint, layer: -4, ...options })
  return (col, row, more = {}) => at(col, row, { kind, w, h, page, ...more })
}
export const onDry = (...one) => piece(dry, ...one)
/**
 * `glow` shines for the eye only: in the sea a light that counts would call MOTHS away from where it is going.
 * @param {number} w
 * @param {number} h
 * @param {(b: any, w: number, h: number) => void} paint
 * @param {any} [options]
 */
export const inSea = (w, h, paint, { glow = null, live = null, ...options } = {}) =>
  piece(wet, w, h, paint, {
    ...options,
    live: (it, b, world, t) => {
      if (glow) emit(b.ctx, it.x, it.y + glow.y, glow.radius, glow.color, glow.power)
      live?.(it, b, world, t)
    },
  })

/** Something screwed to a dry wall: it stays exactly there, whatever the ground below does. */
export const onWall = (w, h, paint, options) => {
  const set = onDry(w, h, paint, { layer: -5, ...options })
  return (col, row, more) => set(col, row, { free: true, ...more })
}

const thick = 9
const wideOf = (title) => measure(title, 'small') + 17
const across = (titles) => Math.max(...titles.map(wideOf)) + 8

/** Books that lie flat, their backs to the room. `eaten` takes a bite out of the lowest one. */
function lie(b, titles, x, y, { eaten = false } = {}) {
  const { d, rnd } = b
  for (const [n, title] of titles.entries()) {
    const wide = wideOf(title)
    const top = y - (titles.length - n) * thick
    const u = Math.round(x - wide / 2 + (rnd() - 0.5) * 7)
    const tone = spines[Math.floor(rnd() * spines.length)]
    d(ink, u - 1, top, wide + 2, thick + 1)
    d(mix(tone, ink, 0.22), u, top + 1, wide, thick - 1)
    d(mix(tone, paper.light, 0.22), u, top + 1, wide, 1)
    d(wood.gold, u + 3, top + 2, 1, thick - 3)
    d(wood.gold, u + wide - 4, top + 2, 1, thick - 3)
    write(b, title, u + 8, top + 3, { font: 'small', color: '#f3dfae' })
    if (!eaten || n < titles.length - 1) continue
    // What the worm has had of it: three round bites, and the crumbs.
    for (const [v, r] of [
      [0, 5],
      [-7, 4],
      [3, 4],
    ])
      b.disk(ink, u + wide + v - 3, top + 4 + (v === 3 ? 4 : 0), r)
    for (const v of [6, 11, 15]) d(paper.face, u + wide + v, y - 1, 1, 1)
  }
}

/** A heap of flat books on the floor, or on whatever has its top there. */
export function heap(titles, options) {
  const w = across(titles) + 24
  return onDry(w, titles.length * thick + 2, (b, wide, high) => lie(b, titles, w / 2, high - 1, options))
}

/** A board on two brackets, dark enough that nobody jumps for it. The foot of the thing is its lower edge. */
export function board(b, x, y, wide) {
  const { d } = b
  for (const u of [x - wide / 2 + 8, x + wide / 2 - 11]) {
    for (let v = 0; v < 8; v++) d(ink, u + (u < x ? -1 : 2 - 7 + v), y + 4 + v, u < x ? 9 - v : 9 - v, 1)
    d('#6a5660', u, y + 4, 2, 9)
  }
  d(ink, x - wide / 2, y - 1, wide, 6)
  d(wood.face, x - wide / 2 + 1, y, wide - 2, 4)
  d(wood.light, x - wide / 2 + 1, y, wide - 2, 1)
}

/** Books on a board that is screwed to the wall. The row counts to the underside of its brackets. */
export function shelf(titles, options) {
  const w = across(titles) + 26
  return onWall(w, titles.length * thick + 16, (b, wide, high) => {
    board(b, w / 2, high - 14, w - 10)
    lie(b, titles, w / 2, high - 14, options)
  })
}
