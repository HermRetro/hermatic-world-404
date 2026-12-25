import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { act } from '../../kit/stance.js'
import { done } from '../../kit/parts/finds/done.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { plate } from '../../kit/parts/switches/plate.js'
import { dot, dotLamp } from '../parts/dot.js'
import { mat } from '../parts/mat.js'
import { people, signs } from '../texts.js'

// 10, Wet Feet. Dot has been behind her all the time. He only waits for something to wipe his feet on.

// Where he sits down later on, once he goes ahead of her: at whatever she has not found.
const nose = [
  { at: [101, 94], while: '!two' },
  { at: [105, 94], while: '!knock' },
  { at: [53, 76], while: (w) => !w.found.has('odd:deadair') },
  { at: [52, 60], while: (w) => !w.found.has('page:sol-1') },
  { at: [92, 94], while: (w) => !w.found.has('home:harbour-3') },
  { at: [98, 46], while: (w) => !w.on(w.lands.get('deadair'), 'cloud-nine') },
  { at: [112, 36], while: (w) => !w.found.has('square:deadair-2') },
  { at: [122, 16], while: (w) => !w.found.has('deadair/stay-heard') },
]

// Four seconds nobody says anything.
function arrives(w, it) {
  if (it.greets === undefined) it.greets = 4
  else it.greets -= 1 / 120
  if (it.greets > 0) return
  it.greets = undefined
  const sol = it.land.things.find((one) => one.name === 'sol')
  done(w, it, { sets: 'dot' })
  w.say(people.sol.dotIn, sol)
  act(w.hero, 'nod')
}

// The reader hears it through his paper, as long as he sits there.
function wiped(w, it) {
  const reader = it.land.things.find((one) => one.name === 'reader')
  if (it.praised || !reader || !w.awake.includes(reader) || !w.here(reader)) return
  it.praised = true
  // She is a floor below: it comes from the boards over her, or it would be said outside the picture.
  const { land, x, y, voice } = reader
  w.say(people.reader.wiping, { land, x, y, h: 0, voice })
}

// Full, with a skin on it, for as long as he is out in the snow.
const dish = decor({
  w: 22,
  h: 9,
  layer: 0,
  paint({ d }) {
    d(ink, 1, 1, 20, 8)
    d('#5fb3a5', 2, 3, 18, 5)
    d('#99e3ca', 2, 3, 18, 1)
    d(ink, 0, 1, 22, 2)
    d('#99e3ca', 1, 1, 20, 1)
  },
  live(it, { d }, w) {
    if (w.on(it.land, 'dot')) return
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    d(ink, x - 9, y - 11, 18, 3)
    d('#a86a4a', x - 8, y - 10, 16, 2)
    d('#e0a06c', x - 6, y - 11, 9, 1)
  },
})

export const feet = [
  at(130, 95, dot({ id: 'dot-dog', nose, arrives, wiped }), dotLamp({ id: 'dot-lamp' })),
  at(92, 75, mat({ id: 'mat', from: 2, dx: 8, fixed: (it, w) => w.on(it.land, 'dot') && it.y < -3200 })),
  // The hatch for two: two pairs of prints. A chair does as well as a dog.
  at(
    103,
    93,
    plate({ id: 'prints', dx: 8, sets: 'two', weight: 2, wide: 4, keep: true, style: 'iron' }),
  ),
  at(145, 15, sign({ id: 'wipe', text: signs.solDoor, look: 'panel', up: 58 })),
  at(147, 15, { kind: dish, id: 'bowl', w: 22, h: 9 }),
]
