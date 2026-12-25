import { frog } from '../../../src/lands/kit/parts/creatures/index.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { lift } from '../../../src/lands/kit/parts/movers/lift.js'
import { listener } from '../../../src/lands/kit/parts/tapes/listener.js'
import { look } from '../../helpers/look.js'

// The room that docs/parts.md builds step by step. It stands in the open, west of where rain is snow.

const raining = (w) => ['rain', 'storm'].includes(w.weather())

const room = {
  at: [0, 0],
  name: 'The Drawbridge',
  map: `
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::
:::f:::::r::e:::::::::::::::::::::::::::
##############:::::b::::::##############
##############::::::::::::##############
##############::::::::::::##############
##############::::::::::::##############
##############^^^^^^^^^^^^##############
########################################
########################################
########################################
  `,
  things: {
    f: campfire({ n: 1 }),
    r: frog({ id: 'frog', range: 24, when: raining }),
    e: listener({ id: 'flower', tune: 'croak', sets: 'bridge' }),
    b: lift({ path: [[0, -5]], when: '!bridge', wide: 12 }),
  },
}

export default { id: 'guide', at: [-40000, -6396], look, rooms: [room] }
