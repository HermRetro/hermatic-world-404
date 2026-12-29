import { ink, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { equipped } from '../../../game/inventory.js'
import { copy, tag } from './postcard.js'
import { leftOf, lineOf, pieceAt, wide } from '../line.js'
import { asleep, owlOf } from './inspector.js'

// The enamel strip: ten little boxes for the ten carriages, and below them whatever is beside them now, one
// tile for every piece of the country. Everything the line does can be read here, without a sound.
const cell = 10
const long = 10 * cell
const [w, h] = [long + 8, 22]
/** A drawing made once, set down by its upper left corner. */
const small = (w, h, paint) => {
  const draw = still(w, h, paint)
  return (ctx, x, y) => draw(ctx, x + w / 2, y + h)
}

/** Nine by nine: a roof, a sheep, a tree, a pole, a drop, an arch, a boat, a moon, a stone, a bell, gorse, a fence. */
const signs = {
  h: ['....#....', '...###...', '..#####..', '.#######.', '..#...#..', '..#.#.#..', '..#.#.#..'],
  s: ['.........', '..####...', '.######..', '.#######.', '.######.#', '..#..#...', '..#..#...'],
  w: ['...###...', '..#####..', '.#######.', '.#######.', '....#....', '....#....', '...###...'],
  p: ['.#######.', '....#....', '..#####..', '....#....', '....#....', '....#....', '....#....'],
  a: ['....#....', '....#....', '...###...', '..#####..', '..#####..', '..#####..', '...###...'],
  t: ['..#####..', '.#######.', '.##...##.', '##.....##', '##.....##', '##.....##', '##.....##'],
  o: ['....#....', '....##...', '....###..', '....#....', '.#######.', '..#####..', '.........'],
  m: ['...###...', '..##.....', '.##......', '.##......', '.##......', '..##.....', '...###...'],
  r: ['.........', '.#######.', '..#...#..', '..#...#..', '..#...#..', '..#...#..', '.##...##.'],
  c: ['....#....', '...###...', '..#####..', '..#####..', '.#######.', '.........', '....#....'],
  g: ['.........', '..#...#..', '.#.#.#.#.', '..#####..', '.#######.', '..#####..', '...###...'],
  f: ['.........', '.#..#..#.', '#########', '.#..#..#.', '#########', '.#..#..#.', '.#..#..#.'],
}
const night = { t: '#1a1f3f', a: '#2f6f8a', m: '#3a4a86', h: '#9f514b', c: '#8c2f3c', w: '#2f5b57' }

const plate = small(w, h, ({ d }) => {
  d(ink, 0, 0, w, h)
  d('#9b4c40', 1, 1, w - 2, h - 2)
  d('#ffcc87', 1, 1, w - 2, 1)
  d('#e8dcc0', 3, 3, w - 6, h - 6)
  for (let n = 0; n < 10; n++) {
    const x = 4 + n * cell
    d('#5c344a', x, 4, cell - 1, 4)
    d('#a85c50', x, 4, cell - 1, 1)
    d('#2a2140', x + 1, 8, 2, 1)
    d('#2a2140', x + 6, 8, 2, 1)
  }
  for (const [u, v] of [
    [1, 1],
    [w - 3, 1],
    [1, h - 3],
    [w - 3, h - 3],
  ])
    d(ink, u, v, 2, 2)
})

const tiles = Object.fromEntries(
  Object.entries(signs).map(([letter, rows]) => [
    letter,
    small(cell, 9, ({ d }) => {
      d(night[letter] ?? '#5a4a6a', 0, 0, cell - 1, 9)
      for (const [v, row] of rows.entries())
        for (const [u, sign] of [...row].entries()) if (sign === '#') d(cream, u, v + 1, 1, 1)
    }),
  ]),
)

const kind = {
  layer: -1,
  toolPoint: it=>({x:it.x, y:it.y+5}),
  touchedBy: {
    ink(it,w) {
      const middle = it.land.left + (it.carriage+0.5)*wide
      return copy(it,w,pieceAt(it.land,middle)?.letter)
    },
  },
  paint(it, b, world) {
    const { land } = it
    const { d, ctx } = b
    const line = lineOf(land)
    const [x, y] = [Math.round(it.x - w / 2), Math.round(it.y - h)]
    // Read the strip up close. From the aisle it's dark enamel.
    const before = ctx.globalAlpha
    if (line.rest === null && Math.abs(world.hero.x - it.x) > 70)
      ctx.globalAlpha = before * 0.54
    plate(ctx, x, y)
    const tile = (at) => x + 4 + Math.round(((at - land.left) * cell) / wide)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x + 4, y + 9, long - 1, 9)
    ctx.clip()
    for (const [hook, letter] of line.hooks.entries()) {
      const u = tile(leftOf(land, hook))
      if (letter && letter !== 'x' && u > x - cell && u < x + w) tiles[letter](ctx, u, y + 10)
    }
    ctx.restore()
    // A lip that dispenses a little ticket. It hangs clear of the beam.
    d(ink,it.x-7,it.y-1,14,4)
    d('#d4b28a',it.x-4,it.y,8,6)
    d(ink,it.x-3,it.y+2,5,1)
    // Where the reader is, and where the Inspector.
    const here = x + 4 + it.carriage * cell
    d('#ffcc87', here, y + 3, cell - 1, 1)
    d('#fff3bb', here, y + 4, cell - 1, 2)
    const owl = owlOf(land)
    if (owl) {
      const u = Math.max(x + 4, tile(owl.x) - 1)
      d(ink, u - 1, y + 3, 5, 5)
      d(asleep(land) ? '#77708c' : '#efa855', u, y + 4, 3, 3)
      d(ink, u + 1, y + 5, 1, 1)
    }
    ctx.globalAlpha = before
    if (land.state.card && (world.time-it.pressed<2 || (Math.abs(world.hero.x-it.x)<90 && equipped(world)==='ink')))
      tag(b, it.x, it.y + 23, land.state.card, true)
    const stands = line.rest !== null
    const lamp = x + w - 1
    d(ink, lamp, y + 6, 8, 10)
    d('#5c344a', lamp, y + 7, 7, 8)
    d(stands ? '#ff6a52' : '#3f8f6a', lamp + 1, y + (stands ? 8 : 11), 4, 3)
    emit(
      ctx,
      lamp + 3,
      y + 10,
      stands ? 26 : 14,
      stands ? 0xff5a3c : 0x3fcf8a,
      world.reduced ? 0.4 : 0.5,
    )
  },
}

/** On the wall of a carriage; its square is the middle of its lower edge. `carriage` counts from the tail. */
export const strip = ({ carriage, ...more }) => ({
  kind,
  id: 'strip-' + carriage,
  era: 'now',
  carriage,
  free: true,
  w,
  h,
  ...more,
})
