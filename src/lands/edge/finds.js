import { at } from '../kit/place.js'
import { note } from '../kit/parts/notes/note.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { thermal } from '../kit/parts/currents/winds.js'
import { blueNest } from './parts/bluenest.js'
import { drawnButterfly, pencilMeadow } from './parts/meadow.js'
import { smudges } from './parts/smudges.js'
import { nightLamp } from './parts/nightlamp.js'
import { paperPlane } from './parts/paperplane.js'
import { pipeEnd } from './look/slabs.js'

// What there is to find and to put back. The page beside the bed, the green square under its pillow and the page
// in the letterbox lie with their puzzles, the stars in life/horn.js, the girl in life/then.js.

// Four squares under its hole, on the terrace: walk up the road with it.
const brick = [
  at(97, 49, square({ art: 'edge-1', roam: 0, dx: 8 })),
  at(97, 33, hole({ art: 'edge-1', view: 'dusk' })),
  at(93, 33, nightLamp()),
]

// Soot. It belongs to somebody who has had enough of falling, and only comes to whoever has given away a stone.
const soot = [
  at(
    105,
    87,
    smudges({ of: 'edge-2' }),
    square({ art: 'edge-2', work: 'smudges', roam: 24, trust: (w, it) => it.land.kept.hung !== '' }),
  ),
  at(
    105,
    53,
    hole({
      art: 'edge-2',
      view: 'dusk',
      place: (w, it) => pipeEnd(it.land.things.find((one) => one.name === 'house')),
    }),
  ),
  // With the pipe in order the smoke goes down as warm air, and that comes up again.
  at(104, 87, thermal({ w: 80, h: 32 * 16, source: 'none', when: ['home:edge-2', '!held'] })),
  at(124, 71, thermal({ w: 60, h: 14 * 16, source: 'none', when: ['home:edge-2', 'held'] })),
]

// Blue paper with a white line, in a nest beside a sill only the ground of the hall comes by.
const blue = [at(72, 49, blueNest(), square({ art: 'edge-3', roam: 0, dy: -8, free: true }))]

const pencil = [
  at(12, 33, hole({ art: 'unfinished-2', view: 'page', dy: -9, free: true }), pencilMeadow()),
  at(12, 33, drawnButterfly()),
]

const papers = [at(91, 33, note({ id: 'page:visitors-2' })), at(147, 62, paperPlane())]

export const finds = [brick, soot, blue, pencil, papers]
