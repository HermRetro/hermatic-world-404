import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'

// A picture of small tiles on the wall of the showers: a bather to whom it is all the same. Turned over it is the
// same picture, as with a playing card. A few tiles have come off, the same ones above and below.
const [across, down, tile] = [17, 25, 4]
const tones = {
  '.': '#1a4b54',
  o: '#dd8160',
  c: '#ffcc87',
  h: '#e0706a',
  s: '#ffb29a',
  e: '#24152f',
  w: '#dfe8c4',
  b: '#4a9392',
  g: '#8cc7b0',
}
// Upper half and the middle row. What is below is the same, turned round.
const rows = [
  '......hhhhh......',
  '.....hhwhwhh.....',
  '....hhhhhhhhh....',
  '....hwwwwwwwh....',
  '....sssssssss....',
  '....sesssssess...',
  '....sssssssss....',
  '.....sshhhss.....',
  '......sssss...ss.',
  '....wwwswww..ss..',
  '...sbbbbbbbsss...',
  '..sswwwwwwwss....',
  'ggggggggggggggggg',
]
const missing = new Set(['1,2', '15,6', '2,10', '13,1', '0,11'])

const at = (x, y) => {
  const [u, v] = y > 12 ? [across - 1 - x, down - 1 - y] : [x, y]
  return missing.has(u + ',' + v) ? null : rows[v][u]
}

const kind = {
  layer: -9,
  paint: (it, b) => it.draw(b.ctx, it.x, it.y),
}

const [wide, tall] = [across * tile + 8, down * tile + 8]
/** Its middle at a column and a row of the land. */
export const mural = ({ land, col, row, ...more }) => ({
  kind,
  x: land.at[0] + col * size,
  y: land.at[1] + row * size + tall / 2,
  w: wide,
  h: tall,
  draw: still(wide, tall, ({ d }) => {
    d('#13303d', 0, 0, wide, tall)
    for (const [x, y, w, h] of [
      [1, 1, wide - 2, 2],
      [1, tall - 3, wide - 2, 2],
      [1, 1, 2, tall - 2],
      [wide - 3, 1, 2, tall - 2],
    ])
      d('#a85c50', x, y, w, h)
    for (let y = 0; y < down; y++)
      for (let x = 0; x < across; x++) {
        const what = at(x, y)
        if (!what) continue
        const [u, v] = [4 + x * tile, 4 + y * tile]
        d(tones[what], u, v, tile - 1, tile - 1)
        if ((x * 7 + y * 3) % 5 === 0) d('#fff3bb', u, v, 1, 1)
      }
  }),
  ...more,
})
