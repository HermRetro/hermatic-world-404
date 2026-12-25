import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { withEnd } from './cliff.js'
import { covers } from './covers.js'
import { finds, step as notice } from './finds.js'
import { fogs } from './fog.js'
import * as fold from './fold.js'
import { furniture } from './furniture.js'
import { look } from './look/index.js'
import { stir } from './look/posts.js'
import { passages } from './passages.js'
import { dusk } from './puzzles/hills.js'
import * as riddles from './puzzles/index.js'
import { people } from './people.js'
import { rooms } from './rooms/index.js'
import { grip, launch } from './slope.js'
import * as sounds from './sounds.js'

// A hill in the fog with one lamp, one bench and one tree. Behind it comes the same hill again, with one
// thing different, until everything is as it was the first time.
export default withEnd(
  withBackdrop(
    {
      id: 'samehill',
      at: [-12240, -316],
      rooms,
      look: { ...look, screen: fogs },
      sound: {
        air: sounds.fog,
        steps: { 1: 'grass', 2: 'stone', 3: 'wood', 4: 'sand', 5: 'mud', 6: 'metal' },
      },
      music: sounds.music,
      things: [passages, furniture, riddles.puzzles, people, finds],
      fresh: { ...fold.fresh, ...riddles.fresh },
      // Only the tree and what goes with it have more than one page.
      page: (x, y, w, land) => (y < crest && x >= left && x < right ? land.state.tree : 'now'),
      ground: fold.ground,
      start(land, w) {
        fold.start(land)
        covers(land, w)
      },
      step(land, w, dt) {
        fold.step(land, w)
        riddles.step(land, w, dt)
        stir(land, w, dt)
        sounds.step(land, w)
        notice(land, w)
        launch(land, w.hero)
        covers(land, w)
      },
      grip,
      // It is always evening here, and whatever falls from the sky falls somewhere else.
      sky: () => evening,
      // The soft way is dark, and the crest while the lamp is out. In the hollow the evening is bright enough.
      dark: (w, h) => (h.y > below ? (h.x > x(46) ? 0.45 : 0) : dusk(w, h)),
    },
    behind,
  ),
)

const evening = { hour: 19.4, fog: 0, rain: 0, snow: 0 }
const x = (col) => -12240 + 16 * col
const y = (row) => -316 + 16 * row
const [left, right, crest] = [x(126), x(155), y(20)]
const below = y(31)
