import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture.js'
import { block, corner, down } from './lattice.js'
import { look } from './look.js'
import { begin, page, settle, step } from './parts/focus.js'
import { passages } from './passages.js'
import { rooms } from './rooms/index.js'

// Poured glass has nothing to hold on to. In the dark it is a stair, and stairs hold.
const glass = 2
const slippery = { grip: 0, slide: 250 }

// Nothing is under the hill but air. Two squares before it ends the air gives her back.
const abyss = corner[1] + down * block - 32

function catchHer(land, w) {
  const h = w.hero
  if (h.y > abyss && !h.ride && w.plane.landAt(h.x, h.y - 8) === land) w.hurt(h, 'fall')
}

// A hill somebody drew very small. What is too small to be in the picture is not there, unless a lamp is.
export default withBackdrop(
  {
    id: 'thumbnail',
    at: corner,
    rooms,
    look,
    things: [passages, furniture],
    // The letters of the lamps that burn.
    fresh: { lamps: 'acfbn' },
    ground: begin,
    start: settle,
    step(land, w) {
      step(land, w)
      catchHer(land, w)
    },
    page,
    grip: (x, y, w) =>
      w.plane.stuffAt(x, y) === glass && w.plane.pageAt(x, y) === 'now' ? slippery : null,
  },
  behind,
)
