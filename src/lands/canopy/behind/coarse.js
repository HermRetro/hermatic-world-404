import { speck } from '../../kit/paint/raster.js'

// Far out in the west there is a hill that will not get sharp: it is made of squares, and from here, where one sees
// everything as it is, that looks like a mistake of the eye. One of its squares cannot decide.
const R = Math.round
const size = 11
const rows = [
  '.....##......',
  '....####.....',
  '...######....',
  '..########.#.',
  '.############',
  '#############',
]
const tones = ['#8a5668', '#7a4a64', '#9b6068', '#6e4460']

const act = {
  name: 'coarse',
  paint(it, { d }, s) {
    const { w } = s
    const left = R(it.x) - (rows[0].length * size) / 2
    const top = R(it.y) - rows.length * size
    const visit = w.visits(it.land.id)
    for (const [j, row] of rows.entries())
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '#') continue
        const [x, y] = [left + i * size, top + j * size]
        const lone = i === 6 && j === 2
        const turn = lone ? Math.floor(s.t / 3.2) % 3 : 0
        const edge = rows[j - 1]?.[i] !== '#'
        d(edge ? '#c57f6a' : tones[R(speck(i, j, 151) * 3 + turn) % 4], x, y, size, size)
        // Whoever has looked at it often enough has made some of it out: grass, a fence, a window.
        if (speck(i, j, 152) * 24 > visit || !edge) continue
        d(tones[1], x, y + 3, size, size - 3)
        for (let u = 0; u < size; u += 2) d('#c57f6a', x + u, y + 1 + (u % 3), 1, 4)
        d('#ffcc87', x + 5, y + 6, 2, 2)
      }
  },
}

export const coarse = (options) => ({ act, ...options })
