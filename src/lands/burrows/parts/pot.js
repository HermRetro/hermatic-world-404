import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'
import { size } from '../../kit/tiles.js'

/** The sill in the kitchen, and the column over which the drip of a place hangs. */
export const sill = 74
export const placeOf = (slot) => 41 + 2 * slot

// A pot sounds as low as it is large, and that is also how large its ring is: [width, height, note, ring].
export const pots = {
  large: [16, 14, 0, 26],
  lessLarge: [14, 11, 1, 20],
  lessSmall: [12, 9, 2, 14],
  small: [10, 7, 3, 9],
}

/** A copper pot with two ears, blackened below and dented where somebody was in a hurry. */
const draw = (b, w, h) => {
  const half = w >> 1
  b.d(ink, 0, 1, w, h - 1)
  b.d(ink, 1, h - 1, w - 2, 1)
  b.d(ink, -3, 3, w + 6, 4)
  b.d('#7b4442', 1, 2, w - 2, h - 3)
  b.d('#c57351', 1, 2, w - 4, h - 5)
  b.d('#e8a95e', 2, 3, half - 2, h - 7)
  b.d('#ffcc87', 2, 3, 1, h - 7)
  b.d('#c57351', -2, 4, 3, 2)
  b.d('#7b4442', w - 1, 4, 3, 2)
  b.d('#452b3e', 1, h - 3, w - 2, 2)
  // The rim, and the dark in it.
  b.d(ink, -1, 0, w + 2, 3)
  b.d('#ffcc87', 0, 0, w, 1)
  b.d('#7b4442', 0, 1, w, 1)
  b.d('#1a0f22', 2, 1, w - 4, 1)
  b.d('#a65d4a', half + 1, h - 5, 2, 1)
}

// Turned over, on somebody's head.
const upside = (b, w, h) => {
  b.d(ink, 1, 0, w - 2, 1)
  b.d(ink, 0, 1, w, h - 1)
  b.d('#7b4442', 1, 1, w - 2, h - 2)
  b.d('#c57351', 1, 2, w - 4, h - 4)
  b.d('#e8a95e', 2, 2, 2, h - 4)
  b.d('#452b3e', 1, 1, w - 2, 1)
  b.d(ink, -1, h - 2, w + 2, 2)
  b.d('#ffcc87', 0, h - 2, w, 1)
}

/** What a pot says when something falls into it. */
export function ring(w, it) {
  it.wetAt = w.time
  w.play(it, pots[it.sort][2], { name: 'pot', sound: 'bell', up: it.h, over: 14, range: 300 })
}

/**
 * A pot of one of four sizes. One that stands under a drip on the sill stays there, also in the save: the
 * kitchen writes that down in `land.kept.pots`. From everywhere else it goes home.
 *
 * `sort` 'large', 'lessLarge', 'lessSmall', 'small'; `hat: true` begins upside down on somebody
 */
export const pot = ({ sort, hat = false, ...more }) => {
  const [w, h] = pots[sort]
  const made=load({
    name: 'pot',
    sort,
    w,
    h,
    weight: 0.7,
    paint: [draw, upside],
    start(it, world) {
      it.wetAt = -9
      it.pose = hat ? 1 : 0
      const slot = it.land.kept.pots.indexOf(it.id)
      if (slot < 0) return
      it.pose = 0
      it.x = it.land.def.at[0] + placeOf(slot) * size + size / 2
      it.y = it.land.def.at[1] + sill * size
    },
    step(it, world) {
      if (world.carried === it) it.pose = 0
    },
    fill: (it, world) => ring(world, it),
    live(it, b, world, t, x, y) {
      const age = world.time - it.wetAt
      if (age > 1.1) return
      // The water in it jumps, and a ring as large as the pot goes out over it.
      b.d(
        '#dfeee0',
        x - 1,
        y - it.h - 2 - Math.round(6 * Math.sin(Math.min(1, age * 4) * Math.PI)),
        2,
        2,
      )
      const [, , , most] = pots[it.sort]
      const wide = Math.round(most * (world.reduced ? 1 : 0.35 + 0.65 * Math.min(1, age * 2.4)))
      const flat = Math.max(2, Math.round(wide * 0.3))
      b.ctx.globalAlpha = 1 - age / 1.1
      for (let u = -wide; u <= wide; u++) {
        const v = Math.round(flat * Math.sqrt(1 - (u / (wide + 0.5)) ** 2))
        b.d(u % 2 ? '#7fb6bd' : '#dfeee0', x + u, y - it.h - 1 - v, 1, 1)
        b.d('#dfeee0', x + u, y - it.h - 1 + v, 1, 1)
      }
      b.ctx.globalAlpha = 1
    },
    ...more,
  })
  // The pot comes off before the mayor does, even on his sloping doorstep.
  return { ...made,kind: {...made.kind,
    first: it => hat && it.pose===1 ? 12:0,
    touchedBy:{ ...made.kind.touchedBy, fork: (it,w)=>{ring(w,it)} },
  }}
}
