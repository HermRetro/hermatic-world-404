import { emit } from '../../../lighting/lights.js'
import { mouse } from '../../kit/parts/creatures/index.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { note } from '../../kit/parts/notes/note.js'
import { at } from '../../kit/place.js'
import { odds } from '../../odds.js'
import { chalk, ink, light, silk, wood } from '../look/tones.js'
import { pulse, swing, toy } from '../parts/toy.js'
import { papers } from '../texts.js'

// Under the four squares without a bird: somebody's room. He has gone to look at the evening, and whenever she
// comes his chair has been turned round.
const R = Math.round
const S = Math.sin
const high = 21

const inRoom = (it, { x, y }) => {
  const [col, row] = [(x - it.land.left) / 16, (y - it.land.top) / 16]
  return col > 13 && col < 29 && row > 38 && row < 47
}

const armchair = toy({
  id: 'armchair',
  w: 34,
  h: 34,
  layer: -2,
  asks: 'Touch',
  begin(it, w) {
    it.faces = w.visits(it.land.id) % 2 ? 1 : -1
  },
  // Whoever has come down here has found the room, whatever she touches in it.
  lives(it, w) {
    const roof = it.land.things.find((one) => one.name === 'lodger')
    if (w.ticks % 20 || !inRoom(it, w.hero) || w.kept(roof)) return
    w.keep(roof)
    w.event ??= 'found'
  },
  // The cushion comes up again, very slowly, as if somebody had only just stood up.
  does(it, w) {
    w.noise('cloth', it.x, it.y - 12)
    w.puff({ x: it.x, y: it.y - 16, wide: 10, count: 5, vy: -8, life: 1.6, colors: chalk.slice(1, 4) })
  },
  draw({ d }, { it, age }) {
    const f = (tone, u, v, wide, tall) => d(tone, it.faces > 0 ? u : -u - wide, v, wide, tall)
    const low = R(4 * Math.max(0, 1 - age / 3))
    f(ink, -16, -34, 11, 31)
    f(wood[3], -15, -33, 9, 29)
    f(wood[2], -15, -33, 4, 27)
    f(wood[1], -14, -33, 6, 1)
    f(ink, -8, -15 + low, 22, 12 - low)
    f(silk[2], -7, -14 + low, 20, 6)
    f(silk[1], -7, -14 + low, 20, 1)
    f(ink, -7, -9, 23, 7)
    f(wood[3], -6, -8, 21, 5)
    f(ink, 3, -21, 14, 7)
    f(wood[2], 4, -20, 12, 5)
    f(wood[1], 4, -20, 12, 1)
    f(ink, 11, -16, 5, 12)
    f(wood[3], 12, -15, 3, 11)
    for (const u of [-13, 11]) f(ink, u, -3, 3, 3)
    for (const v of [-28, -22]) f(wood[4], -12, v, 1, 1)
  },
})

const readingLamp = toy({
  id: 'reading-lamp',
  w: 14,
  h: 44,
  layer: -3,
  asks: 'Pull',
  begin: (it) => (it.on = true),
  does(it, w) {
    it.on = !it.on
    w.noise('switch', it.x, it.y - 30)
  },
  shines: (it) => (it.on ? { x: it.x - 4, y: it.y - 34, radius: 84, hot: false } : null),
  draw(b, now) {
    const { d, line } = b
    const { it } = now
    d(ink, -6, -3, 13, 3)
    d(wood[2], -5, -3, 11, 1)
    line(ink, 0, -3, 0, -40, 3)
    line(silk[2], 0, -3, 0, -40)
    line(ink, 0, -40, -6, -43, 2)
    for (let n = 0; n < 8; n++) {
      const half = 3 + n
      d(ink, -6 - half, -44 + n, 2 * half + 1, 1)
      if (n) d(it.on ? silk[0] : wood[1], -5 - half, -44 + n, 2 * half - 1, 1)
    }
    if (it.on) d(light, -10, -36, 9, 2)
    // Its chain, with a small ball.
    const u = 2 + R(4 * swing(now, 7, 1.4))
    line(chalk[2], 1, -36, u, -26)
    d(silk[0], u - 1, -26, 3, 3)
    if (it.on) emit(b.ctx, -5, -33, 84, 0xffcc87, 0.9)
  },
})

// The round one with the long pendulum. Held still, all of them on the wall hold their breath with it.
const stops = 2.4
const pendulum = toy({
  id: 'pendulum',
  touchedBy: { bobbin: true, key: true },
  w: 20,
  h: 60,
  layer: -4,
  asks: (it, w) => (w.time - it.at > stops ? 'Hold' : null),
  begin: (it) => (it.beat = 0),
  does: (it, w) => w.noise('clock', it.x, it.y - 50),
  lives(it, w, dt) {
    if (w.time - it.at < stops) return
    const before = it.beat
    it.beat += dt
    if (!inRoom(it, w.hero) || Math.floor(before) === Math.floor(it.beat)) return
    w.noise(Math.floor(it.beat) % 2 ? 'tick' : 'tock', it.x, it.y - 50, { soft: true })
  },
  draw({ d, line }, { it, w }) {
    const u = w.reduced ? 0 : R(5 * S(it.beat * Math.PI))
    line(wood[0], 0, -46, u, -30)
    d(ink, u - 3, -32, 7, 7)
    d(silk[0], u - 2, -31, 5, 5)
  },
})

const table = {
  layer: -2,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 23, y - high, 46, 5)
    d(wood[2], x - 22, y - high + 1, 44, 3)
    d(wood[0], x - 22, y - high + 1, 44, 1)
    for (const u of [-19, 15]) {
      d(ink, x + u, y - high + 5, 5, high - 5)
      d(wood[3], x + u + 1, y - high + 5, 3, high - 5)
    }
    // Laid for one: a plate, and crumbs that are still warm.
    d(ink, x + 5, y - high - 2, 15, 3)
    d(chalk[0], x + 6, y - high - 2, 13, 1)
    for (const u of [8, 11, 15]) d(silk[1], x + u, y - high - 3, 1 + (u % 2), 1)
  },
}

// Not his picture of an evening, but where he looks when he is in: E, and the sun in it goes down a little.
const picture = toy({
  id: 'evening-picture',
  w: 40,
  h: 80,
  layer: -4,
  asks: 'Straighten',
  begin: (it) => (it.crooked = true),
  does(it, w) {
    it.crooked = !it.crooked
    w.noise('scrape', it.x, it.y - 70, { soft: true })
  },
  draw({ d, line }, now) {
    const u = R(6 * pulse(now, 0.5))
    line(wood[0], -12, -88, 0, -95)
    line(wood[0], 12, -88, 0, -95)
    d(ink, -1, -96, 3, 3)
    // One corner of its frame hangs lower, and never the same one.
    d(silk[0], (now.it.crooked ? 14 : -18) + (u ? 1 : 0), -63 + u, 5, 2)
  },
})

// What lies under the four squares stays empty.
export const lodger = [
  at(18, 45, { kind: table, era: 'now', w: 46, h: high }),
  at(18, 45, odd({ ...odds.edge, free: true, dx: -12, dy: -high })),
  at(19, 45, note({ id: 'dinner', leaves: papers.lodger, look: 'letter', stays: true, dx: 14 })),
  at(14, 44, { ...armchair, dx: -4, reach: 1 }),
  at(15, 44, { ...readingLamp, dx: 7, reach: 2 }),
  at(23, 45, { ...picture, dx: -5, reach: 2 }),
  at(25, 45, { ...pendulum, reach: 3 }),
  at(16, 45, mouse({ id: 'lodger-mouse' })),
]
