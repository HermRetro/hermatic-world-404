import { stilt } from '../../kit/behind/index.js'
import { groundAt } from '../../kit/behind/stage.js'
import { dotAt, dotted, seenIn } from '../look/figure.js'
import { airAt, mix } from '../look/tones.js'

// The heron of this world wades through the valley. In the dark it is thirty dots, and what it is one finds out by
// the way it puts its feet.

const size = 16
const head = ['       KK  ', '       KKoo', '       K   ', '      KK   ']
const bowed = ['           ', '           ', '           ', '           ']
const trunk = ['  EEEBB    ', 'EEBBBBB    ', '  BBBBB    ']
const reach = ['  EEEBBKK  ', 'EEBBBBB K  ', '  BBBBB KK ', '         Koo']
const legs = [
  Array(8).fill('   K  K    '),
  ['   K  K    ', '   K  KK   ', '   K   K   ', '   K  K    ', '   K  K    ', '   K       ', '   K       ', '   K       '], // prettier-ignore
  ['   K  K    ', '   K  K    ', '   K   K   ', '  K    K   ', '  K    K   ', '  K     K  ', '  K     K  ', ' K      K  '], // prettier-ignore
  ['   K  K    ', '  K   K    ', ' K    K    ', '  K   K    ', '  K   K    ', '      K    ', '      K    ', '      K    '], // prettier-ignore
]
const grids = [head, bowed].map((top, bows) =>
  legs.map((low) => {
    const own = [...top, ...trunk, ...low].map((line) => line.padEnd(12))
    if (bows)
      for (const [n, line] of reach.entries())
        own[4 + n] = [...own[4 + n]]
          .map((sign, c) => (line[c] && line[c] !== ' ' ? line[c] : sign))
          .join('')
    return own
  }),
)

export function heron(options) {
  const own = stilt({ tall: 176, ...options })
  const { paint } = own.act
  const way = options.way ?? 1
  own.act.paint = (it, b, s) => {
    const foot = groundAt(it, it.x) + 34
    const [body, edge] = airAt(s.w.hour()).near
    const inks = {
      K: mix(body, '#0b0f22', 0.75),
      B: mix(edge, body, 0.5),
      E: edge,
      o: '#e5875a',
    }
    const phase = Math.floor(((((it.gone / 74) % 1) + 1) % 1) * 4)
    const rows = grids[it.bow > 0.5 ? 1 : 0][it.speed ? phase : 0]
    dotted(b, s, it.land, { at: dotAt(s, it.x, foot, size), size, rows, inks, flip: way < 0 })
    const box = { left: it.x - 130, right: it.x + 130, top: foot - 330, bottom: foot }
    seenIn(s, it.land, box, () => paint(it, b, s))
  }
  return own
}
