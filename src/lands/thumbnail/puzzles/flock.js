import { at } from '../../kit/place.js'
import { sheep } from '../../kit/parts/creatures/index.js'
import { gnome } from '../../kit/parts/loads/gnome.js'
import { stageOf } from '../parts/secrets/gnome-walk.js'
import { cushion } from '../parts/cushion.js'
import { grazer } from '../parts/flock.js'
import { kettle, stove } from '../parts/kettle.js'
import { thanks } from '../people.js'
import { tell } from '../../kit/parts/folk/talk.js'

// Puzzle 4: Luz's kettle went for a walk, and in bad light it is one of four pale blocks on the terrace. They
// do not set foot into light, so the light has to come to them: put out a lamp, chase them there, light it.
// After that one of them goes to see the world.
const stays = (w, it) => !stageOf(it.land, w)
const one = (col, n, name, more) => at(col, 31, grazer({ id: 'grazer-' + name, n, ...more }))

export const flock = [
  one(177, 0, 'gnome', { voice: 'porcelain', spot: '#be5152', when: stays, is: () => gnome() }),
  one(180, 1, 'sheep', { voice: 'sheep', spot: '#5d4a55', is: () => sheep() }),
  one(185, 2, 'kettle', { voice: 'lid', spot: '#2f7f97', when: '!kettle', is: () => kettle() }),
  one(187, 3, 'cushion', { voice: 'cloth', spot: '#cf6a5d', is: () => cushion() }),
  at(
    144,
    55,
    stove({
      id: 'stove',
      sets: 'kettle',
      then(w, it) {
        const luz = it.land.things.find((one) => one.name === 'luz')
        if (Math.abs(w.hero.x - luz.x) < 200 && !w.on(it.land, 'lent')) tell(luz, w, thanks)
      },
    }),
  ),
]
