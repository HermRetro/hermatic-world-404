import { behindOf, frontOf, sound } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { noisy } from '../look/ghosts.js'
import { murmurs } from '../texts.js'
import { yOf } from '../places.js'
import { channel, lookOf, names, stood } from './where.js'

// Whoever stands for five seconds is read the weather by somebody as large as the wall. He looks at his sheet, and
// after the last line he looks up. One step, and he has never been there.
const [wide, tall] = [208, 208]
const [shut, says, looks] = [0, 1, 2]

const portrait = noisy(wide, tall, ({ d, disk, line }, n) => {
  const down = n === looks ? 0 : 4
  // Shoulders, a shirt, a tie that is straight.
  disk(3, 104, 190, 82, 52)
  d(3, 22, 176, 164, 32)
  for (let y = 0; y < 44; y += 2) d(9, 90 + y * 0.32, 140 + y, 28 - y * 0.64, 2)
  for (let y = 0; y < 44; y += 2) d(1, 99 + y * 0.03, 146 + y, 10, 2)
  line(5, 88, 138, 66, 190, 3)
  line(5, 120, 138, 142, 190, 3)
  // Neck and head, lit from the left.
  d(4, 88, 118, 32, 26)
  d(6, 88, 118, 14, 24)
  disk(7, 104, 82 + down, 36, 48)
  disk(8, 94, 80 + down, 24, 42)
  disk(4, 134, 92 + down, 8, 34)
  disk(6, 68, 86 + down, 6, 11)
  disk(4, 140, 86 + down, 6, 11)
  // Hair, combed with water.
  disk(1, 104, 46 + down, 37, 20)
  d(1, 66, 46 + down, 7, 30)
  d(1, 134, 46 + down, 8, 32)
  line(5, 88, 30 + down, 128, 34 + down, 2)
  disk(8, 98, 62 + down, 27, 9)
  for (const x of [88, 118]) {
    d(1, x - 11, 70 + down, 22, 4)
    if (n === looks) {
      disk(9, x, 82, 10, 6)
      disk(1, x, 82, 4, 5)
    } else {
      // Lids: he reads.
      disk(6, x, 86, 10, 6)
      d(1, x - 9, 89, 18, 3)
    }
  }
  d(5, 104, 84 + down, 8, 20)
  d(3, 98, 104 + down, 14, 4)
  if (n === says) {
    disk(1, 103, 119 + down, 12, 6)
    d(9, 96, 115 + down, 14, 2)
  } else d(1, 91, 118 + down, 25, 3)
  // The desk, his sheet, and a microphone with a square head.
  d(5, 0, 192, wide, 16)
  d(8, 0, 192, wide, 2)
  for (let y = 0; y < 18; y += 2) d(9, 112 + y * 0.4, 176 + y, 58, 2)
  for (let y = 2; y < 16; y += 4) d(5, 118 + y * 0.4, 176 + y, 44 - ((y * 5) % 14), 2)
  d(2, 52, 160, 4, 34)
  d(4, 44, 136, 20, 26)
  for (let y = 138; y < 160; y += 4) d(8, 46, y, 16, 2)
})

const begins = 1.4
const every = 2.8
const line = (it, w, n) =>
  w.on(it.land, 'carrier')
    ? murmurs.shipping[(w.visits(it.land.id) * 4 + n) % murmurs.shipping.length]
    : murmurs.announcer[n]

// He is as large as the wall, so he needs a piece of it for himself: not where somebody else has the picture clear, and
// not up where the walkers of Nature go, whose backs are as light as his desk.
const walkersAt = yOf(64)
const alone = (it, w) =>
  !(channel(it) === 3 && w.hero.y < walkersAt) &&
  !w.awake.some(
    (one) =>
      one.land === it.land &&
      one.clears > 40 &&
      w.here(one, false) &&
      Math.hypot(one.x - w.hero.x, one.y - w.hero.y) < 200,
  )

export const announcer = {
  on: 'air',
  rooms: [names.hall, names.snow],
  // On the fifth channel nobody reads anything.
  comes: {
    when: (w, it) => stood(it, w) > 5 && channel(it) < 5 && alone(it, w),
    perVisit: 1,
    rest: 900,
  },
  act: {
    name: 'announcer',
    large: true,
    passes: true,
    fade: 0.6,
    begin(it, w) {
      const h = w.hero
      Object.assign(it, behindOf(it, w, { x: h.x + h.dir * 116, y: h.y - 8 }))
      it.read = 0
      it.pose = shut
      sound(it, w, 'chime', { volume: 0.5 })
    },
    step(it, w) {
      if (stood(it, w) < 1) it.over = true
      const since = it.age - begins
      const n = Math.floor(since / every)
      if (n >= it.read && n < 4 && since > 0) {
        it.read = n + 1
        const at = frontOf(it, w)
        w.say(
          line(it, w, n),
          { land: it.land, x: at.x, y: at.y + 16, h: 0, voice: -6 },
          { murmur: true },
        )
      }
      const talking = n < 4 && since > 0 && since % every < 1.1
      it.pose = n >= 4 ? looks : talking && !w.reduced && Math.floor(since * 2.5) % 2 ? says : shut
      if (it.age > begins + every * 4 + 5) it.over = true
    },
    paint(it, { ctx }, { w }) {
      ctx.globalAlpha *= smooth(it.shown)
      portrait(ctx, it.x, it.y, { n: it.pose, look: lookOf(it, w) })
    },
  },
}
