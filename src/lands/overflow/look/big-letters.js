import { still } from '../../kit/paint/decor.js'

// The letters of the fields, four pixels to a square. They are ground as well as letters: the low ones are
// two squares of the land high, the tall ones four, and all of them are two wide.
const low = `
.#####. .#####. .#####. ######. ##.###. .###### ..###.. ##....## ##...## #######. .#####.
.....## ##...## ##...## ##...## ###..## ##..... ...##.. ##....## ##...## ##.##.## ##...##
.....## ##...## ##...## ##...## ##..... ##..... ...##.. ##....## ##...## ##.##.## ##.....
.###### ####### ##...## ##...## ##..... .#####. ...##.. ##.##.## ##...## ##.##.## ##.....
##...## ##..... ##...## ##...## ##..... .....## ...##.. ##.##.## ##...## ##.##.## ##.....
##...## ##..... ##...## ##...## ##..... .....## ...##.. ##.##.## .###### ##.##.## ##.....
##...## ##...## ##...## ##...## ##..... .....## ...##.. ######## .....## ##.##.## ##...##
.###### .#####. .#####. ##...## ##..... ######. ..####. .##..##. .#####. ##.##.## .#####.`
const names = 'aeonrsiwymc'

const table = new Map()
const rows = low
  .trim()
  .split('\n')
  .map((row) => row.split(' '))
for (const [n, name] of [...names].entries())
  table.set(
    name,
    rows.map((row) => row[n]),
  )

const stem = (body, side) => [
  ...Array.from({ length: 8 }, () => (side < 0 ? '##.....' : '.....##')),
  ...body,
]
const o = table.get('o')
table.set('h', stem(table.get('n'), -1))
table.set('b', stem(['######.', ...o.slice(1, 7), '######.'], -1))
table.set('d', stem(['.######', ...o.slice(1, 7), '.######'], 1))
table.set('l', ['..###..', ...Array(14).fill('...##..'), '..####.'])

/** So wide is a letter, and so high a low one. A tall one is twice as high. */
export const wide = 32
const cell = 4
const tall = new Set('bdfhklt')

/** 'low', 'tall', 'dot' for the one that has something lying on it, or 'gap'. */
export const heightOf = (letter) =>
  letter === ' ' ? 'gap' : letter === 'i' ? 'dot' : tall.has(letter) ? 'tall' : 'low'
/** How high a letter stands, in pixels. */
export const highOf = (letter) => ({ low: wide, dot: wide, tall: 2 * wide, gap: 0 })[heightOf(letter)]

const tones = {
  // As long as nobody has read it, and for good after that.
  blue: { ink: '#0e1530', face: '#4f7fd0', light: '#9cc0f2', shade: '#345ba6' },
  read: { ink: '#0e1530', face: '#8a5a9e', light: '#c79ad0', shade: '#653f7c' },
  fresh: { ink: '#0e1530', face: '#e4f0f5', light: '#ffffff', shade: '#a9bfd6' },
}
const drawings = new Map()

function drawing(letter, tone, size) {
  const key = letter + tone + size
  let draw = drawings.get(key)
  if (draw) return draw
  const { ink, face, light, shade } = tones[tone]
  const shape = table.get(letter)
  if (!shape) throw Error('No letter ' + letter + ' was cut for the fields')
  const [w, h] = [8 * size + 4, shape.length * size + 4]
  const off = 2 + ((8 - shape[0].length) * size) / 2
  draw = still(w, h, ({ d }) => {
    const on = (u, v) => shape[v]?.[u] === '#'
    const each = (use) => shape.forEach((row, v) => [...row].forEach((_, u) => on(u, v) && use(u, v)))
    each((u, v) => d(ink, off + u * size - 1, 2 + v * size - 1, size + 2, size + 2))
    each((u, v) => {
      const [x, y] = [off + u * size, 2 + v * size]
      d(face, x, y, size, size)
      if (!on(u, v + 1)) d(shade, x, y + size - 1, size, 1)
      if (!on(u, v - 1)) d(light, x, y, size, 1)
      if (!on(u - 1, v) && size > 2) d(light, x, y, 1, size)
    })
  })
  drawings.set(key, draw)
  return draw
}

/**
 * Paints one letter, `x` its middle and `y` its foot. `tone` is `blue`, `read` or `fresh`, `size` the pixels
 * to a square, 4 for the ones she walks on.
 */
export const drawLetter = (b, letter, x, y, tone = 'blue', size = cell) =>
  drawing(letter, tone, size)(b.ctx, x, y + 2)
