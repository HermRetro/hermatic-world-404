import { line } from './parts/line/index.js'
import { falling } from './parts/line/strokes.js'
import { look } from './look/index.js'
import { natural } from './look/materials.js'
import { passages } from './passages.js'
import { puddles } from './parts/puddles.js'
import { firstStep } from './puzzles/first-step.js'
import { hooks } from './puzzles/hooks.js'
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
  // Everything drawn so far, as `strokes.js` packs it.
  fresh: { line: '' },
  // Nothing falls on paper.
  sky: () => ({ rain: 0, snow: 0, fog: 0 }),
  ground: drawing.ground,
  step: drawing.step,
  things: [passages, drawing.things, puddles, firstStep, stampKeeps, hooks, theWardrobe],
}
