import { ink } from '../../../art/brush.js'
import { iron, wood } from '../../kit/parts/rides/art.js'
import { birds, foremost, ground, landmark, plank, prop } from './landmark.js'

// The dome of the observatory. Nell has put the rest of the telescope on a scaffold. Whole again the dome turns with
// the sky, and the telescope inside shows the other landmarks as they are now (`src/interiors/rooms/landmarks.js`).
const middle = 9625
const foot = ground(middle)
const [rim, high] = [foot - 62, 47]
const amber = '#f9af67'
const ribs = 7

/** The dome once more over the old one, its ribs and its telescope turned by `angle`. */
function turned({ d }, angle) {
  for (let j = 0; j < high; j++) {
    const w = Math.sqrt(high * high - j * j)
    const y = rim - j
    d(ink, middle - w - 1, y, 2 * w + 3, 1)
    d('#63619b', middle - w, y, 2 * w, 1)
    d('#857caa', middle - w, y, w * 0.55, 1)
    for (const v of [15, 31]) if (j === v) d('#4b4a80', middle - w + 1, y, 2 * w - 2, 1)
    for (let n = 0; n < ribs; n++) {
      const a = angle + (n * 2 * Math.PI) / ribs
      if (Math.cos(a) > 0) d(amber, middle + w * Math.sin(a), y, 2, 1)
    }
  }
  // The slit it looks out of, and the telescope: at times it points at whoever stands before it.
  const side = Math.sin(angle)
  const front = Math.cos(angle) > 0
  if (front) for (let j = 8; j < 34; j++) d('#1b1a3c', middle + side * 30 - 4, rim - j, 8, 1)
  const long = Math.abs(side) * 53
  for (let i = front ? 0 : 41; i < Math.max(4, long); i++) {
    const cap = i > long - 7
    const tall = cap ? 15 : 9
    const y = rim - 16 - i * 0.6 - tall / 2
    d(cap ? amber : '#2c2649', middle + Math.sign(side) * i, y, 2, tall)
    d('#ffe2a1', middle + Math.sign(side) * i, y, 2, 1)
  }
  d('#fffccc', middle, foot - 122, 1, 14)
  d(amber, middle - 3, foot - 121, 7, 4)
}

const dome = landmark('unfinished', {
  mend: (it, w) => w.noise('paper', middle, rim, { size: 2 }),
  x: middle,
  y: foot,
  w: 180,
  h: 150,
  layer: 1,
  step(it, w) {
    if (it.at !== null && w.ticks % 420 === 0) w.noise('creak', middle, rim - 20, { soft: true })
  },
  broken: {
    atop(it, b) {
      const { d } = b
      for (const x of [9581, 9670]) {
        d(ink, x - 2, foot - 122, 6, 122)
        d(wood.dark, x - 1, foot - 121, 4, 121)
        d(wood.face, x - 1, foot - 121, 2, 121)
        for (const v of [96, 40]) {
          d('#c8434f', x - 2, foot - v, 6, 2)
          d('#c8434f', x - 2, foot - v + 3, 6, 2)
        }
      }
      plank(b, 9576, foot - 121, 100)
      plank(b, 9582, foot - 35, 88)
      // What has been left of the telescope lies in a fork.
      prop(b, 9568, foot - 92, foot - 62, 3)
      d(iron.light, 9566, foot - 95, 12, 2)
    },
  },
  whole: {
    atop: (it, b, w) => turned(b, -1.2 + (w.hour() * Math.PI) / 3),
  },
})

export const unfinished = [foremost('unfinished'), dome, birds('unfinished', middle, foot - 120)]
