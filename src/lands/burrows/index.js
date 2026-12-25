import { withBackdrop } from '../kit/behind/index.js'
import { animals } from './animals.js'
import { behind } from './behind.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { follow, turnOver } from './giant.js'
import { look } from './look.js'
import { startBreath, stepBreath } from './parts/breath.js'
import { stirDust } from './parts/dust.js'
import { oldPage } from './oldpage.js'
import { passages, whiteDoor } from './passages.js'
import { people } from './people.js'
import { puzzles } from './puzzles/index.js'
import deep from './rooms/deep.js'
import east from './rooms/east.js'
import hall from './rooms/hall.js'
import { withThen } from './rooms/then.js'
import upper from './rooms/upper.js'
import west from './rooms/west.js'
import { trifles } from './trifles.js'
import { hearBreath, sound, withSound } from './sounds.js'

const burrows = {
  id: 'burrows',
  at: [-3280, 644],
  look,
  sound,
  // Earth, moss, bark and wool roll. What the moles have built has corners.
  natural: new Set([1, 4, 5, 6]),
  rooms: [...upper, ...hall, ...west, ...east, ...deep].map(withThen).map(withSound),
  things: [passages, furniture, puzzles, people, animals, finds, trifles, oldPage],
  // Which drawers are out, whether the small sock hangs beside them, what is in the four beds, what she has
  // left the museum for the handheld, how the dials of the archive stand, and what has come up in the bed that
  // takes anything, and how many odd things the curator has seen.
  fresh: {
    drawers: '',
    sock: false,
    pots: ['', '', '', '', ''],
    beds: ['', '', '', ''],
    swap: '',
    dials: [5, 11, 7, 1],
    planted: '',
    odd: 0,
  },
  ground(land, w) {
    if (w.on(land, 'giant')) turnOver(land, w)
  },
  start(land, w) {
    startBreath(land)
    follow(land, w)
    whiteDoor(land, w)
  },
  step(land, w, dt) {
    stepBreath(land, w, dt)
    hearBreath(land, w)
    stirDust(land, w)
    whiteDoor(land, w)
    if (land.state.turned || !w.on(land, 'giant') || !turnOver(land, w)) return
    land.state.turned = true
    follow(land, w)
  },
}

export default withBackdrop(burrows, behind)
