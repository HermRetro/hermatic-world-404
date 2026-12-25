// The band of dark and light stitches: on his foot, where it lies on its side, and as the cabinet has it, with
// the heel at the bottom. '#' is a dark stitch, and an open drawer.
const foot = [
  '........',
  '.#....##',
  '###..###',
  '#######.',
  '###.#...',
  '.#..###.',
  '.....##.',
  '........',
]

/** The rows of the band as it goes round his foot. */
export const onFoot = foot.map((row) => [...row].map((sign) => sign === '#'))

/** The same with the heel, which is at its left, turned down. */
export const upright = onFoot.map((_, row) => onFoot.map((line) => line[7 - row]))

const [dark, pale] = ['#5a2338', '#e8c79a']

/**
 * Knits the band into a drawing. Every stitch is a small heart, `size` pixels wide.
 * @param {(row: number, col: number) => boolean} [whole] where the moths have not been
 */
export function band(b, rows, x, y, size, whole = () => true) {
  for (const [row, line] of rows.entries())
    for (const [col, on] of line.entries()) {
      const [u, v] = [x + col * size, y + row * size]
      if (!whole(row, col)) {
        b.d('#1a0f22', u, v, size, size)
        if ((row * 3 + col) % 5 === 1) b.d('#a65d4a', u, v + 1, size - 1, 1)
        continue
      }
      b.d(on ? dark : pale, u, v, size, size)
      if (size < 3) continue
      b.d(on ? '#3b1730' : '#b98a72', u + (size >> 1), v, 1, size >> 1)
      if (size > 5) b.d(on ? '#8a3a4a' : '#fff3bb', u + 1, v + 1, (size >> 1) - 2, size >> 1)
    }
}
