import { look } from '../../../src/lands/burrows/look.js'
import * as life from '../../../src/lands/kit/parts/creatures/index.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'

const { flock } = life

// A bough that sinks under whatever sits on it, eight pixels to a weight of one.
const bough = {
  layer: 1,
  start: (it) => (it.bent = 0),
  step(it, w, dt) {
    const bent = it.bent + Math.max(-dt * 60, Math.min(dt * 60, w.load(it) * 8 - it.bent))
    if (w.glide(it, it.x, it.homeY + bent)) it.bent = bent
  },
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: Math.round(it.y) - 60,
    bottom: Math.round(it.y) - 52,
    ledge: true,
  }),
  paint(it, b) {
    const [x, y] = [it.x - it.w / 2, Math.round(it.y) - 60]
    b.d('#11172f', x - 1, y - 1, it.w + 2, 10)
    b.d('#603449', x, y, it.w, 8)
    b.d('#98544e', x, y + 1, it.w, 3)
    b.d('#ffcc87', x, y, it.w, 1)
    for (const u of [0, it.w - 5]) b.d('#603449', x + u, it.homeY - 200, 4, y - it.homeY + 200)
  },
}

// Animals and swarms: a bough for finches and swallows, then two dark rooms with one swarm for two lamps.
export default {
  id: 'animals',
  at: [44800, 6404],
  look,
  rooms: [
    {
      at: [0, 0],
      map: `
########################################
########################################
####................................####
##....................................##
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#...........................--------...#
#......................................#
#...................................-..#
#......................................#
#..................................-....
#.......................................
#................................-......
#.a.......B.............s...............
########################################
########################################
      `,
      things: {
        B: { kind: bough, id: 'bough', w: 180, h: 80, dx: 40 },
        a: flock({ id: 'finches', goal: 'her', n: 8, sets: 'finches', dx: 112, dy: -20, near: 200 }),
        s: [
          stone({ id: 'stone' }),
          flock({ id: 'swallows', art: 'swallow', n: 5, dx: 100, dy: -112, goal: null }),
        ],
      },
    },
    {
      at: [1, 0],
      dark: (w, h) => (h.x > 44800 + 640 ? 0.8 : 0),
      map: `
########################################
########################################
###..................................###
##...................................###
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
........................................
........................................
........................................
...l...A.........p........e......B......
########################################
########################################
      `,
      things: {
        l: lantern({ id: 'lantern' }),
        A: [
          lamp({ id: 'west', look: 'street', when: '!dark' }),
          flock({ id: 'moths', art: 'moth', n: 40, goal: 'lamp', near: 600, dy: -57 }),
        ],
        p: flock({
          id: 'lights',
          art: 'light',
          n: 3,
          goal: 'her',
          near: 200,
          home: true,
          lift: 12,
          dy: -10,
        }),
        e: flock({ id: 'bees', art: 'bee', n: 14, goal: 'lantern', near: 90, dy: -20 }),
        B: lamp({ id: 'east', look: 'street' }),
      },
    },
  ],
}
