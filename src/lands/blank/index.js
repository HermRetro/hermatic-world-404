import { behind } from './behind.js'
import { music, plucked } from './music.js'
import { line } from './parts/line/index.js'
import { falling } from './parts/line/strokes.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { look } from './look/index.js'
import { natural } from './look/materials.js'
import { passages } from './passages.js'
import { readBook } from './parts/book/desk.js'
import { loosen } from './parts/letters.js'
import { puddles } from './parts/puddles.js'
import { windows } from './parts/windows/index.js'
import { life } from './people.js'
import { firstStep } from './puzzles/first-step.js'
import { hooks } from './puzzles/hooks.js'
import { notNailed } from './puzzles/not-nailed.js'
import { picture } from './puzzles/picture.js'
import { rounds } from './puzzles/round.js'
import { stampKeeps } from './puzzles/stamp.js'
import { theWardrobe } from './puzzles/wardrobe.js'
import { back } from './rooms/back.js'
import { front } from './rooms/front.js'
import { nought } from './rooms/nought.js'
import { planks } from './rooms/planks.js'

const corner = [-1360, -1916]

// Somebody walked here before her, up from where the Hat stands. It was a cat.
const feather = [
  [167, 37, falling],
  [166, 36, falling],
  [165, 35, falling],
  [164, 34, falling],
]
const drawing = line({ at: corner, drawn: feather })

export default {
  id: 'blank',
  at: corner,
  rooms: [...planks, ...front, ...back, ...nought],
  look,
  natural,
  sound: { air: {}, steps: { boards: 'wood' } },
  music,
  // Everything drawn so far, as `strokes.js` packs it, one bit for every window that has opened, the leaves of
  // the visitors' book and which of them is open, one bit for everything a hand has drawn while she kept still,
  // and what grows where her line has dripped.
  fresh: { line: '', open: 0, leaves: '', leaf: 0, drawn: 0, grown: '' },
  // Nothing falls on paper.
  sky: () => ({ rain: 0, snow: 0, fog: 0 }),
  ground(land, w) {
    drawing.ground(land)
    readBook(land)
    if (w.on(land, 'not')) loosen(land, w)
  },
  step: drawing.step,
  things: [
    passages,
    drawing.things,
    puddles,
    windows,
    firstStep,
    stampKeeps,
    hooks,
    theWardrobe,
    picture,
    notNailed,
    rounds,
    finds,
    life,
    behind,
    furniture,
    plucked,
  ],
}
