import { load } from './load.js'
import { drawn } from './gnome.js'

const signRows = [
  '................',
  '...KKKKKKKKKK...',
  '..KPPPPPPPPPPK..',
  '.KPRRRRRRRRRRMK.',
  'KRRRCRRRRRRRMMK.',
  'KRRCCCCCCCRRRMK.',
  'KMRRCRRRRRRMMMK.',
  '.KMMMMMMRRMMMWK.',
  '..KWWWWWWWWWWK..',
  '...KKKKKKKKKK...',
  '......KRMK......',
  '......KPMK......',
  '......KRMK......',
  '......KRMK......',
  '......KPMK......',
  '......KRWK......',
  '......KRMK......',
  '.....KKRMKK.....',
  '...KKRRPMMRKK...',
  '..KPPPRRRMMMMK..',
  '..KKKKKKKKKKKK..',
]
const signs = [drawn(signRows), drawn(signRows, true)]

/** A road sign with a foot. Wherever it is carried, it points to where it belongs (or to `points`, an x). */
export const roadsign = ({ points = null, ...more } = {}) =>
  load({
    name: 'sign',
    w: 16,
    h: 21,
    paint: signs,
    floats: true,
    start: (it) => (it.pose = 0),
    step(it) {
      const goal = points ?? it.homeX
      if (Math.abs(goal - it.x) > 12) it.pose = goal < it.x ? 0 : 1
    },
    ...more,
  })
