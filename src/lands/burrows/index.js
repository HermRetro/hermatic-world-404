import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { startBreath, stepBreath } from './parts/breath.js'
import { passages, whiteDoor } from './passages.js'
import deep from './rooms/deep.js'
import east from './rooms/east.js'
import hall from './rooms/hall.js'
import { withThen } from './rooms/then.js'
import upper from './rooms/upper.js'
import west from './rooms/west.js'

const burrows = {
  id: 'burrows',
  at: [-3280, 644],
  look,
  // Earth, moss, bark and wool roll. What the moles have built has corners.
  natural: new Set([1, 4, 5, 6]),
  rooms: [...upper, ...hall, ...west, ...east, ...deep].map(withThen),
  things: [passages, furniture],
  start(land, w) {
    startBreath(land)
    whiteDoor(land, w)
  },
  step(land, w, dt) {
    stepBreath(land, w, dt)
    whiteDoor(land, w)
  },
}

export default withBackdrop(burrows, behind)
