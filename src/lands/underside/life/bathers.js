import { tones } from '../../kit/paint/oldpage.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { upended } from '../../kit/parts/loads/side.js'
import { trinket } from '../parts/trinket.js'
import { talks } from '../texts.js'

// The old page was an ordinary bathing place by a lake, and everybody who was there is there still. They have one
// side, with one up and one down, and a girl who walks on the ceiling is a thing to write home about.
const [dark, dim, pale, light] = tones
const colors = { K: dark, D: dim, M: pale, W: light }
const R = Math.round

const someone = (rows) => pose(rows, { foot: rows[0].length >> 1, colors })
const cap = [
  '....KKKK....',
  '...KDDDDK...',
  '..KDDDDDDK..',
  '..KMMMMMMK..',
  '..KMMMKMKK..',
  '..KMMMMMMK..',
  '...KMMMMK...',
]
const straw = [
  '....KKKK....',
  '...KWWWWK...',
  '.KKKKKKKKKK.',
  '..KMMMMMMK..',
  '..KMMMKMKK..',
  '..KMMMMMMK..',
  '...KMMMMK...',
]
const bald = [
  '............',
  '...KKKKKK...',
  '..KMMMMMMK..',
  '..KMMMMMMK..',
  '..KMMMKMKK..',
  '..KMDDDDMK..',
  '...KMMMMK...',
]
const striped = [
  '..KWWWWWWK..',
  '.KMDDDDDDMK.',
  '.KMWWWWWWMK.',
  '.KMDDDDDDMK.',
  '.KMWWWWWWMK.',
  '..KDDDDDDK..',
  '..KWWKKWWK..',
  '..KMK..KMK..',
  '..KMK..KMK..',
  '..KKKK.KKKK.',
]
const dress = [
  '..KDDDDDDK..',
  '.KMDDDDDDMK.',
  '.KMDDDDDDMK.',
  '.KMDWDDWDMK.',
  '.KKDDDDDDKK.',
  '.KDDDDDDDDK.',
  '.KDWDWDWDWK.',
  '..KKKKKKKK..',
  '..KMK..KMK..',
  '..KKKK.KKKK.',
]
const small = [
  '...KKKKK....',
  '..KWWWWWK...',
  '..KWMMMMK...',
  '..KMMKMKK...',
  '..KMMMMMK...',
  '...KKKKK....',
  '..KDDDDDK...',
  '.KMDDDDDMK..',
  '..KDDDDDK...',
  '..KMK.KMK...',
  '..KKK.KKK...',
]

const figures = {
  lady: someone([...straw, ...dress]),
  uncle: someone([...bald, ...striped]),
  aunt: someone([...cap, ...dress]),
  guard: someone([...cap, ...striped]),
  child: someone(small),
}

/** Whether somebody here can see her, and sees her walking on the ceiling. */
const wonders = (it, w, far = 230) => {
  const h = w.hero
  return h.old && h.turned && Math.hypot(h.x - it.x, h.y - it.y) < far
}

/**
 * Somebody who stands on boards over water, or in a room, and is seen in the water as well if there is any.
 * @param {any} options
 */
const bather = ({ who, deep = 0, does, ...more }) =>
  trinket({
    wide: 14,
    tall: 17,
    era: 'then',
    layer: 1,
    lasts: 1.4,
    prompt: 'Greet',
    looks: 1,
    sound: 'voice',
    each(it, w, dt) {
      const h = w.hero
      it.sees = wonders(it, w)
      if (h.old && Math.abs(h.x - it.x) > 8 && (it.sees || w.time - it.touched < it.lasts))
        it.dir = h.x < it.x ? -1 : 1
      does?.(it, w, dt)
    },
    moves(p, { u, it, t, w, b }) {
      const hop = u !== null && !w.reduced ? R(2 * Math.abs(Math.sin(u * 9))) : 0
      const dir = it.dir ?? it.looks
      const draw = () => {
        figures[who](b, it.x, it.y - hop, dir)
        it.more?.(b, { it, t, w, u, dir, y: R(it.y) - hop })
      }
      draw()
      if (!deep) return
      // Their reflections hang under the boards by their feet.
      const { ctx } = b
      ctx.save()
      ctx.globalAlpha = 0.4
      upended({ y: R(it.y) + deep + 17, h: 17 }, { ...b, ctx }, () =>
        figures[who](b, it.x, R(it.y) + deep + 17, dir),
      )
      ctx.restore()
    },
    ...more,
  })

const arm = (b, x, y, dir, to) => {
  for (let n = 0; n < 7; n++) b.d(dark, x + dir * (5 + n) - 1, y - 9 - R(to * n) - 1, 3, 3)
  for (let n = 0; n < 7; n++) b.d(pale, x + dir * (5 + n), y - 9 - R(to * n))
}

// A child sees it at once, and says so with a finger.
const points = (b, { it, dir, y }) => {
  if (it.sees) arm(b, R(it.x), y + 2, dir, 1)
  // An ice cream, which has been waiting for its moment.
  else {
    b.d(dark, it.x + dir * 6 - 1, y - 11, 4, 9)
    b.d(light, it.x + dir * 6, y - 10, 2, 3)
    b.d(dim, it.x + dir * 6, y - 7, 2, 4)
  }
}
// Whoever has a hat loses it, straight up into the air of the other side.
const hatless = (b, { it, w, y }) => {
  it.lost = it.sees ? (it.lost ?? w.time) : undefined
  if (it.lost === undefined) return
  const up = w.reduced ? 14 : R(14 * Math.min(1, (w.time - it.lost) * 3) + 2 * Math.sin(w.time * 3))
  b.d(dark, it.x - 6, y - 17 - up, 12, 2)
  b.d(dark, it.x - 3, y - 20 - up, 6, 4)
  b.d(light, it.x - 2, y - 19 - up, 4, 2)
}

// The man with the whistle. He blows until she is out of his sight, and then he writes it down.
const guards = (it, w) => {
  if (it.sees) {
    if (w.time - (it.blown ?? -9) < 1.9) return
    it.blown = w.time
    it.writes = 3.5
    w.call('whistle', it.x, it.y - 14, it, 220)
  } else if (it.writes > 0 && w.time - (it.blown ?? -9) > 1.2) {
    it.writes -= 1 / 60
    if (w.ticks % 40 === 0) w.noise('pencil', it.x, it.y, { volume: 0.4 })
  }
}
const whistles = (b, { it, w, t, dir, y }) => {
  const x = R(it.x)
  if (it.sees && w.time - it.blown < 0.9) {
    b.d(light, x + dir * 5, y - 12, 3, 2)
    for (const v of [-4, 0, 4]) b.d(light, x + dir * 11, y - 12 + v, 4, 1)
  } else if (it.writes > 0) {
    b.d(dark, x + dir * 5 - 4, y - 9, 9, 8)
    b.d(light, x + dir * 5 - 3, y - 8, 7, 6)
    b.d(dark, x + dir * 5 - 2 + (w.reduced ? 0 : Math.floor(t * 6) % 4), y - 6, 2, 1)
  }
}

const boards = 50
export const bathers = [
  bather({ id: 'bather-uncle', who: 'uncle', col: 33, floor: boards, free: true, deep: 7, more: null }),
  bather({
    id: 'bather-child',
    who: 'child',
    col: 38.4,
    floor: boards,
    free: true,
    deep: 7,
    more: points,
  }),
  bather({
    id: 'bather-lady',
    who: 'lady',
    col: 41,
    floor: boards,
    free: true,
    deep: 7,
    looks: -1,
    more: hatless,
  }),
  bather({
    id: 'lifeguard',
    who: 'guard',
    col: 54,
    floor: boards,
    free: true,
    deep: 7,
    looks: -1,
    does: guards,
    more: whistles,
  }),
  // At the counter, in the order in which they came. They have time.
  ...['aunt', 'uncle', 'lady'].map((who, n) =>
    bather({
      id: 'queue-' + (n + 1),
      who,
      col: 150.6 - n * 2.1,
      floor: n ? 15 : 14,
      prompt: 'Queue',
      looks: 1,
      touch: (it, w) => void w.say(talks.queue[n][1], it),
      more: who === 'lady' ? hatless : null,
    }),
  ),
]

/**
 * A pair of shoes on the boards, from the next visit after the one on which the two of them waved. Nobody stands
 * in them.
 */
export const shoes = (where) => ({
  id: 'jetty-shoes',
  era: 'then',
  w: 14,
  h: 6,
  ...where,
  kind: {
    always: true,
    layer: 1,
    step(it, w) {
      const { kept } = it.land
      if (!kept.waved && w.found.has('girl:underside')) kept.waved = w.visits(it.land.id)
      it.there = kept.waved > 0 && w.visits(it.land.id) > kept.waved
    },
    paint(it, b) {
      if (!it.there) return
      for (const u of [-6, 2]) {
        b.d(dark, it.x + u, it.y - 5, 6, 5)
        b.d(pale, it.x + u + 1, it.y - 4, 3, 2)
      }
    },
  },
})
