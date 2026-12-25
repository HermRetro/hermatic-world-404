import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { pan } from '../../kit/parts/movers/pan.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { write } from '../../kit/text/write.js'
import { labels } from '../texts.js'

// Secret 5. Marmalade, an airship made of what was left over. She lifts exactly as much as whoever stands on her pan,
// until the square that is missing from her side is back: then a second ring goes round her neck.
const R = Math.round
const [half, high] = [66, 27]
/** Her middle, over the deck. */
const over = 94
/** So far she sinks when nobody needs her up there, and so long she waits first. */
const patience = 6

const silks = [
  ['#e17c50', '#f39b57', '#b5533f'],
  ['#ead9b4', '#fff3bb', '#cfa982'],
  ['#f39b57', '#ffcc87', '#c57351'],
  ['#c57351', '#e17c50', '#8f4346'],
]
const patches = [
  [-44, -8, 15, 12, 1],
  [-20, -20, 13, 11, 3],
  [22, -17, 17, 9, 1],
  [38, 1, 13, 13, 2],
  [-34, 9, 12, 9, 2],
  [27, 11, 13, 8, 3],
]
const hull = still(2 * half + 40, 2 * high + 20, (b, w, h) => {
  const [x, y] = [w / 2, h / 2]
  // The fin at her stern, sewn from a blue door curtain.
  for (let u = 0; u < 22; u++) {
    const tall = 8 + u * 0.75
    b.d(ink, x - half - 14 + 22 - u, y - tall - 1, 1, 2 * tall + 3)
    b.d(u % 6 ? '#2f7f97' : '#1c5a72', x - half - 14 + 22 - u, y - tall, 1, 2 * tall + 1)
  }
  for (let v = -high; v <= high; v++) {
    const wide = R(half * Math.sqrt(1 - (v / (high + 1)) ** 2))
    b.d(ink, x - wide - 1, y + v, 2 * wide + 3, 1)
    for (let u = -wide + 1; u < wide; u++) {
      const seam = Math.floor(((u / (wide + 1) + 1) / 2) * 6)
      const [base, lit, dim] = silks[[0, 2, 0, 3, 0, 2][seam] ?? 0]
      b.d(v < -high * 0.45 ? lit : v > high * 0.5 ? dim : base, x + u, y + v, 1, 1)
    }
  }
  b.d(ink, x - half + 14, y - high, 1, 1)
  for (const [u, v, wide, tall, tone] of patches) {
    b.d('#7a3344', x + u - 1, y + v - 1, wide + 2, tall + 2)
    b.d(silks[tone][0], x + u, y + v, wide, tall)
    b.d(silks[tone][1], x + u, y + v, wide, 1)
    for (let n = 0; n < wide; n += 3) b.d('#41234b', x + u + n, y + v - 1, 1, 3)
    for (let n = 0; n < wide; n += 3) b.d('#41234b', x + u + n, y + v + tall - 1, 1, 3)
  }
})

const mended = (it, w) => w.on(it.land, 'home:undercroft-3')

function ship(it, b, w, t) {
  const [x, deck] = [R(it.x), R(it.y) - it.h]
  const calm = w.reduced ? 0 : 1
  const y = deck - over + R(Math.sin(t * 0.8) * 1.4 * calm)
  it.middle = y
  // Four ropes from her net to the corners of the deck.
  for (const [u, v] of [
    [-34, -46],
    [34, 46],
  ]) {
    const foot = [x + Math.sign(u) * (it.w / 2 - 5), deck]
    b.line(ink, x + v, y + 18, foot[0], foot[1], 3)
    b.line('#d48a59', x + v, y + 18, foot[0], foot[1], 1)
    b.d(ink, foot[0] - 3, deck - 3, 7, 4)
    b.d('#6b7ba6', foot[0] - 2, deck - 2, 5, 2)
  }
  hull(b.ctx, x, y + high + 10)
  // Her screw, which only the wind turns.
  const turn = t * 1.7 * calm + 0.6
  const wide = R(Math.abs(Math.cos(turn)) * 11)
  b.d(ink, x + half, y - 2, 8, 5)
  b.d('#6b7ba6', x + half, y - 1, 7, 3)
  b.d(ink, x + half + 7, y - wide - 1, 4, 2 * wide + 3)
  b.d('#a9b6cf', x + half + 8, y - wide, 2, 2 * wide + 1)
  // One ring round a neck for each that she can carry.
  for (let n = 0; n < (mended(it, w) ? 2 : 1); n++) {
    b.d(ink, x - 9, y + high + n * 5 - 1, 19, 5)
    b.d('#ffcc87', x - 8, y + high + n * 5, 17, 1)
    b.d('#4a2f56', x - 8, y + high + n * 5 + 1, 17, 2)
  }
  write(b, labels.airship, x, y + 16, { font: 'small', color: '#41234b', align: 'center' })
}

function marmalade() {
  const [it, ...crew] = pan({
    id: 'marmalade',
    wide: 5,
    rise: 11,
    pace: 44,
    chains: null,
    beads: false,
    // The goose goes over the deck all day and is not taken along.
    lift: (one) => one.load,
    raise: (w, one) => mended(one, w) && w.rests(w.hero.ground, one),
    lower: (w, one) => one.idle > patience,
  })
  const base = it.kind
  const kind = {
    ...base,
    start(one, w) {
      one.idle = patience + 1
      one.middle = one.y - one.h - over
      base.start(one, w)
    },
    step(one, w, dt) {
      const h = w.hero
      const used = w.rests(h.ground, one) || (h.y < one.y - 60 && Math.abs(h.x - one.x) < 230)
      one.idle = used ? 0 : one.idle + dt
      base.step(one, w, dt)
    },
    paint(one, b, w, t) {
      ship(one, b, w, t)
      base.paint(one, b, w, t)
    },
  }
  return [{ ...it, kind }, ...crew]
}

const side = (w, it) => {
  it.ship ??= it.land.things.find((one) => one.name === 'marmalade')
  return it.ship ? [it.ship.x, it.ship.middle + 13] : [it.homeX, it.homeY]
}

export const airship = [
  at(254, 33, marmalade()),
  at(254, 27, hole({ art: 'undercroft-3', view: 'stars', place: side, layer: 2 })),
].flat(2)
