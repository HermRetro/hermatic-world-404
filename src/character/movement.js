import originals from './movement.json' with { type: 'json' }
import { bust } from './bust.js'
import { cells, stamp, K } from './cells.js'
import { leg, R } from './limbs.js'

// Her run, her jump and how she lands are finished drawings: the first she ever had. A pose names one of them
// with `drawn`, and says where in it her head, hips and hands are, for whatever she wears, holds and carries.

// Their corner, in the cells of her portrait.
const corner = [-5, -2]
// So much of her portrait goes over each of them: her head, and under it what lies between her sleeves.
const face = 17
const chin = 20
const [from, to] = [5, 14]

const drawings = {}
const poses = {}
// Her hands and boots are in the drawing already.
const hand = (shoulder, at) => ({ path: [shoulder, at], hand: 'none', behind: false })

// They look to the right, and she looks to the left. `ankles` has where her boots are, the far one first.
function draw(name, right, ankles, hips = 30) {
  const rows = right.map((row) => [...row].reverse().join(''))
  const top = rows.findIndex((row) => row.includes('K'))
  const crownAt = [rows[top].indexOf('K') - 15, top - 3]
  const [x, y] = [crownAt[0] - corner[0], crownAt[1] - corner[1]]
  const sheet = cells(rows)
  for (let j = 0; j < chin; j++)
    for (const [i, value] of bust[j].entries())
      if (j < face || (value && i >= from && i < to)) sheet[y + j][x + i] = value
  // Her mouth.
  sheet[y + 16][x + 8] = K
  drawings[name] = sheet
  const down = crownAt[1]
  poses[name] = {
    drawn: name,
    crownAt,
    chest: [0, 0],
    arms: [hand([12, 23 + down], [14, 27 + down]), hand([7, 23 + down], [2, 20 + down])],
    legs: ankles.map(([u, v], n) => {
      const hip = [n ? 8 : 11, hips]
      return leg(hip, [R((hip[0] + u) / 2), R((hips + v) / 2)], [u, v])
    }),
  }
}

const ways = [
  [[11, 32], [12, 34]],
  [[15, 34], [9, 34]],
  [[16, 33], [4, 34]],
  [[16, 32], [6, 34]],
  [[14, 32], [9, 34]],
  [[11, 31], [12, 34]],
  [[13, 33], [7, 34]],
  [[14, 32], [9, 34]],
] // prettier-ignore
for (const [n, row] of originals.run.entries()) draw('run' + n, row, ways[n])
draw('up', originals.jumpUp, [[14, 30], [8, 29]], 26) // prettier-ignore
draw('top', originals.jumpTop, [[14, 30], [8, 30]], 26) // prettier-ignore
draw('fall0', originals.fall[0], [[14, 30], [7, 32]], 27) // prettier-ignore
draw('fall1', originals.fall[1], [[13, 32], [9, 32]], 27) // prettier-ignore
draw('land', originals.land, [[16, 31], [9, 34]], 31) // prettier-ignore

/** So many of the drawings of her run follow each other in a second. */
export const pace = 14
export const strides = ways.length

/** One of the eight drawings of her run. */
export const running = (n) => poses['run' + (n % strides)]

/** Off the ground: on her way up, at the top, and down again in two drawings. */
export function leaping(v, n = 0) {
  if (Math.abs(v) < 55) return poses.top
  return v < 0 ? poses.up : poses['fall' + (n % 2)]
}

/** In the moment in which she comes down. */
export const landing = poses.land

/** Puts a finished drawing where a figure is drawn from parts. */
export const stampDrawn = (put, name) => stamp(put, drawings[name], ...corner)
