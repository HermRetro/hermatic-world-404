import { at } from '../kit/place.js'
import { lensRing } from '../kit/parts/instruments/index.js'
import { chair } from '../kit/parts/loads/chair.js'
import { heightMarks } from '../kit/parts/notes/heights.js'
import { sign } from '../kit/parts/notes/sign.js'
import { thermal } from '../kit/parts/currents/winds.js'
import { ramp, rampWork, telescope } from './parts/secrets/bench-of-old.js'
import { cliffWindow } from './parts/secrets/cliff-window.js'
import { wanderer } from './parts/secrets/gnome-walk.js'
import { rack } from './parts/secrets/racks.js'
import { worldStrip } from './parts/secrets/world-strip.js'
import { inLight } from './parts/dotted.js'
import { murmurs, signs } from './texts.js'

const find = (it, name) => it.land.things.find((one) => one.name === name)

// All five have been heard from low to high. The snail puts out both its eyes, and somebody upstairs agrees.
function agreed(w, it) {
  const [snail, luz] = [find(it, 'snail'), find(it, 'luz')]
  snail.listens = w.time + 5
  if (luz) w.say(murmurs.bottles, luz, { murmur: true })
}
const racks = [
  { col: 133, row: 73, height: 4 },
  { col: 135, row: 73, height: 2 },
  { col: 137, row: 73, height: 5, loose: true, dx: -4 },
  { col: 143, row: 71, height: 1, dx: -8 },
  { col: 146, row: 69, height: 3, dx: 5 },
].map(({ col, row, ...more }, n) =>
  at(col, row, rack({ id: 'rack-' + (n + 1), n, then: agreed, ...more })),
)

// What nobody has to find, and is glad to have found.
export const secrets = [
  racks,

  // The smallest room: a chair, and on the wall the whole world.
  at(177, 39, inLight(worldStrip)),
  at(175, 39, Object.assign(chair(), { id: 'small-chair' })),

  // Up the chimney there is wind since the mill has its shaft again: from the hall to the summit under an umbrella.
  at(
    99,
    73,
    thermal({ id: 'updraught', w: 72, h: 850, rise: 170, source: 'none', when: 'road/home-thumbnail' }),
  ),

  // A third ring, and its arrow points at nothing but sky. Where the light comes down the far hills are sharp.
  at(194, 50, lensRing({ id: 'ring-3', aim: [9, -4], sets: 'farbench', wide: 24, long: 60 })),
  at(187, 41, cliffWindow({ when: 'canopy/beam', dx: 8 })),

  at(100, 73, wanderer),

  // Somebody has measured themselves here, in blocks.
  at(168, 69, heightMarks({ from: 3, to: 6, last: 7, id: 'nook-marks', free: true, dx: -20 })),

  // What stood here before anybody lived in the picture.
  at(ramp.col + ramp.long / 2, ramp.row + ramp.long - 1, rampWork),
  at(212, 51, sign({ text: signs.view, points: -1, era: 'then' })),
  at(215, 51, telescope),
  at(217, 51, sign({ text: signs.telescope, look: 'panel', font: 'small', up: 14, era: 'then' })),
]
