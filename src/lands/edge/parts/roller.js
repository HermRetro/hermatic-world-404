import { hedgehog } from '../../kit/parts/creatures/index.js'
import { pose, quarter, redraw } from '../../kit/parts/creatures/art.js'
import { blinks } from '../../kit/parts/creatures/being.js'

// Somebody small out of the old sea who has not heard that all the others are in the wall by now. It behaves as
// a hedgehog does: it rolls up when she comes near, and she can roll it before her.
const colors = { K: '#2b2b48', l: '#ead9d3', m: '#cfbcc2', s: '#a998ab', d: '#7c7290', e: '#ffcc87' }
const walks = [
  '......KKKKKKK.....',
  '....KKlmlmlmlKK...',
  '...KlmlmlmlmlmKKK.',
  '..KlmsmsmsmsmsKllK',
  '.KmsdsdsdsdsdsKleK',
  'KKKKKKKKKKKKKKKKK.',
  '...K..K..K..K.....',
]
const steps = [
  walks,
  redraw(walks, 6, '..K..K..K..K......'),
  redraw(walks, 4, '.KmsdsdsdsdsdsKlKK'),
].map((rows) => pose(rows, { colors }))
const curled = [
  '...KKKK...',
  '.KKlmlmKK.',
  '.KlmssmlK.',
  'KmsKKKdsmK',
  'KlKdmlKdlK',
  'KmKlmKKdmK',
  'KlsKKdmslK',
  '.KmsmsmmK.',
  '.KKlmlmKK.',
  '...KKKK...',
]
const balls = [0, 1, 2, 3].map((n) => pose(quarter(curled, n), { colors }))

const base = hedgehog().kind
const kind = {
  ...base,
  paint(it, b, w, t) {
    if (it.away) return
    if (it.mood === 'ball') {
      const n = Math.floor((((it.spin / 8) % 4) + 4) % 4)
      return balls[(4 - n) % 4](b, it.x, it.y)
    }
    const n = blinks(it, t) ? 2 : it.pace ? Math.floor(it.clock * 9) % 2 : 0
    steps[n](b, it.x, it.y, it.dir)
  },
}

/** `range` how far it strays. */
export const roller = (options) => ({ ...hedgehog(options), kind, w: 14, h: 9 })
