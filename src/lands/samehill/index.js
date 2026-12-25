import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { covers } from './covers.js'
import { fogs } from './fog.js'
import * as fold from './fold.js'
import { furniture } from './furniture.js'
import { look } from './look/index.js'
import { passages } from './passages.js'
import { rooms } from './rooms/index.js'

// A hill in the fog with one lamp, one bench and one tree. Behind it comes the same hill again, with one
// thing different, until everything is as it was the first time.
export default withBackdrop(
  {
    id: 'samehill',
    at: [-12240, -316],
    rooms,
    look: { ...look, screen: fogs },
    things: [passages, furniture],
    fresh: fold.fresh,
    // Only the tree and what goes with it have more than one page.
    page: (x, y, w, land) => (y < crest && x >= left && x < right ? land.state.tree : 'now'),
    ground: fold.ground,
    start(land, w) {
      fold.start(land, w)
      covers(land, w)
    },
    step(land, w) {
      fold.step(land, w)
      covers(land, w)
    },
    // The silver slope carries her off as long as she does not walk up it.
    grip: (x, y, w) =>
      x > slope[0] && x < slope[1] && y < foot ? { grip: 0.5, slide: w.hero.dir > 0 ? 0 : 330 } : null,
    // It is always evening here, and whatever falls from the sky falls somewhere else.
    sky: () => evening,
    dark: (w, h) => (h.y > below ? 0.45 : 0),
  },
  behind,
)

const evening = { hour: 19.4, fog: 0, rain: 0, snow: 0 }
const x = (col) => -12240 + 16 * col
const y = (row) => -316 + 16 * row
const [left, right, crest] = [x(126), x(155), y(20)]
const [slope, foot, below] = [[x(47), x(65)], y(31), y(31)]
