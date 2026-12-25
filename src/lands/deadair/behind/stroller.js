import { groundAt } from '../../kit/behind/stage.js'
import { toward } from '../../kit/behind/marks.js'
import { noisy } from '../look/ghosts.js'
import { xOf } from '../places.js'
import { inColour, names, stood } from './where.js'

// In First Snow somebody is on the way who walks only while she stands. When she goes, they stop and look. When
// she sits down, they sit down too. They get as far as the stairs, and the next time they have begun again.
const [stands, sits] = [4, 5]
const figure = noisy(
  44,
  76,
  ({ d, disk, line }, n) => {
    const low = n === sits ? 20 : 0
    const step = [10, 3, -8, 3][n] ?? 1
    if (n === sits) {
      line(8, 20, 60, 36, 60, 6)
      line(8, 36, 60, 36, 74, 4)
    } else {
      line(8, 19, 52, 21 - step, 74, 5)
      line(8, 25, 52, 23 + step, 74, 5)
    }
    // A long coat, light in front, and a bag held with both hands.
    for (let y = 0; y < 32; y += 2) d(8, 13 - y * 0.16, 24 + low + y, 19 + y * 0.3, 2)
    for (let y = 4; y < 30; y += 2) d(2, 17 - y * 0.1, 24 + low + y, 3, 2)
    line(2, 28, 26 + low, 25, 40 + low, 3)
    d(2, 26, 42 + low, 16, 14)
    d(8, 28, 44 + low, 12, 10)
    d(2, 31, 38 + low, 6, 4)
    disk(2, 23, 15 + low, 10, 10)
    disk(8, 24, 16 + low, 7, 7)
    d(2, 28, 14 + low, 2, 3)
    d(8, 10, 8 + low, 26, 3)
    d(8, 15, 0 + low, 16, 9)
    d(2, 15, 6 + low, 16, 2)
  },
  { small: true },
)

export const stroller = {
  on: 'near',
  x: xOf(86),
  rooms: names.snow,
  act: {
    name: 'stroller',
    start(it) {
      Object.assign(it, { walked: 0, v: 0, pose: stands, looks: 1 })
    },
    hold(it, w) {
      it.pose = w.hero.sit ? sits : stands
    },
    step(it, w, dt) {
      const going = stood(it, w) > 0.8 && !w.hero.sit
      it.v = toward(it.v, going ? 20 : 0, 60 * dt)
      it.x += it.v * dt
      it.walked += it.v * dt
      // Out of the room they are out of the picture as well.
      if (it.x > it.homeX + 420) it.x = it.homeX - 200
      const walks = it.v > 3
      const last = it.pose
      it.pose = w.hero.sit > 0.6 ? sits : walks ? Math.floor(it.walked / 9) % 4 : stands
      it.looks = walks ? 1 : Math.sign(w.hero.x - (it.x + w.hero.x * (1 - it.layer.rate))) || 1
      if (it.pose === 0 && last === 3)
        w.noise('behind:footfall', w.hero.x + 120, w.hero.y, { volume: 0.5 })
    },
    paint(it, { ctx }, { w }) {
      figure(ctx, it.x, groundAt(it, it.x), { n: it.pose, dir: it.looks, colour: inColour(it, w) })
    },
  },
}
