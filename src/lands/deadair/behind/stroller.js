import { frontOf } from '../../kit/behind/stage.js'
import { toward } from '../../kit/numbers.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { noisy } from '../look/ghosts.js'
import { xOf, yOf } from '../places.js'
import { heard, lookOf, names, stood } from './where.js'

// In First Snow somebody is on the way who walks only while she stands. When she goes, they stop and look. When
// she sits down, they sit down too. They get as far as the stairs, and the next time they have begun again.
const [stands, sits] = [4, 5]
// What they wear once there is colour: light and shade as for all drawings, with a coat, a bag and a face in it.
const dressed = [
  '#141a35',
  '#1d2547',
  '#2b3560',
  '#3d4a7c',
  '#7a4a58',
  '#5c4a78',
  '#97a0c6',
  '#ed965b',
  '#e6e4ea',
]
const figure = noisy(
  44,
  76,
  ({ d, disk, line }, n) => {
    const low = n === sits ? 20 : 0
    const step = [10, 3, -8, 3][n] ?? 1
    if (n === sits) {
      line(5, 20, 60, 36, 60, 6)
      line(5, 36, 60, 36, 74, 4)
    } else {
      line(5, 19, 52, 21 - step, 74, 5)
      line(5, 25, 52, 23 + step, 74, 5)
    }
    // A long coat, light in front, and a bag held with both hands.
    for (let y = 0; y < 32; y += 2) d(5, 13 - y * 0.16, 24 + low + y, 19 + y * 0.3, 2)
    for (let y = 4; y < 30; y += 2) d(2, 17 - y * 0.1, 24 + low + y, 3, 2)
    line(2, 28, 26 + low, 25, 40 + low, 3)
    d(2, 26, 42 + low, 16, 14)
    d(6, 28, 44 + low, 12, 10)
    d(2, 31, 38 + low, 6, 4)
    disk(2, 23, 15 + low, 10, 10)
    disk(8, 24, 16 + low, 7, 7)
    d(2, 28, 14 + low, 2, 3)
    d(6, 10, 8 + low, 26, 3)
    d(6, 15, 0 + low, 16, 9)
    d(2, 15, 6 + low, 16, 2)
  },
  { small: true, tones: dressed },
)

// Their feet are where the snow is behind which they walk, and go up and down with it.
const sunk = 5
function foots(it, w, dt = Infinity) {
  const goal = surfaceFrom(w, Math.round(frontOf(it, w).x), yOf(90), 160) ?? yOf(94)
  it.foot = toward(it.foot ?? goal, goal, 70 * dt)
}

export const stroller = {
  on: 'near',
  // To the right of the lamp post, which would hide them.
  x: xOf(94),
  rooms: names.snow,
  act: {
    name: 'stroller',
    start(it) {
      Object.assign(it, { walked: 0, v: 0, pose: stands, looks: 1 })
    },
    hold(it, w) {
      foots(it, w)
      it.pose = w.hero.sit ? sits : stands
    },
    step(it, w, dt) {
      const going = stood(it, w) > 0.8 && !w.hero.sit
      it.v = toward(it.v, going ? 20 : 0, 60 * dt)
      it.x += it.v * dt
      it.walked += it.v * dt
      foots(it, w, dt)
      // Out of the room they are out of the picture as well.
      if (it.x > it.homeX + 420) it.x = it.homeX - 330
      const walks = it.v > 3
      const last = it.pose
      it.pose = w.hero.sit > 0.6 ? sits : walks ? Math.floor(it.walked / 9) % 4 : stands
      it.looks = walks ? 1 : Math.sign(w.hero.x - (it.x + w.hero.x * (1 - it.layer.rate))) || 1
      if (it.pose === 0 && last === 3) heard(it, w, 'footfall', { volume: 0.5 })
    },
    paint(it, { ctx }, { w, dy }) {
      if (it.foot !== undefined)
        figure(ctx, it.x, it.foot + sunk - dy, { n: it.pose, dir: it.looks, look: lookOf(it, w) })
    },
  },
}
