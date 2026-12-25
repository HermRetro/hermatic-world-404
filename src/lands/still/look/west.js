import { cool, warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { inCoats } from './far/coats.js'
import { company } from './pictures.js'
import { block, brass, dark, face, gold, ink, light, linen, R, rim, stone, wood, worn } from './tones.js'

// The cliff opposite the tower. Those who came by tram took off their coats here before they crossed the bridge.

/** Four hooks, four coats, four hats, and the lead of a dog that has gone in as well. */
export const cloakroom = () => ({
  w: 84,
  h: 62,
  kind: decor({
    w: 84,
    h: 62,
    layer: -3,
    paint(b) {
      const { d, disk } = b
      block(b, 2, 14, 80, 5, wood, face, light)
      for (const u of [8, 74]) d(gold, u, 16, 2, 2)
      for (const [n, { tone, side, long }] of [
        { tone: '#5e5470', side: '#7f6474', long: 38 },
        { tone: '#8a5257', side: '#b06a5c', long: 30 },
        { tone: '#4f5a5e', side: '#7e8b83', long: 41 },
        { tone: '#6d5c70', side: '#96747a', long: 34 },
      ].entries()) {
        const u = 14 + n * 17
        for (let v = 0; v < long; v++) {
          const half = 3 + R(4 * Math.min(1, v / 7) + (v * 1.5) / long)
          d(ink, u - half - 1, 19 + v, 2 * half + 2, 1)
          d(tone, u - half, 19 + v, 2 * half, 1)
          d(side, u - half, 19 + v, 2, 1)
          if (v > 5) d(ink, u, 19 + v, 1, 1)
        }
        d(ink, u - 7, 18 + long, 14, 1)
        // One hat of each kind on the board.
        const top = 13 - (n === 2 ? 4 : 0)
        d(ink, u - 7, 12, 14, 3)
        d(ink, u - 4, top - 6, 9, 8 + (n === 2 ? 3 : 0))
        d(tone, u - 3, top - 5, 7, 6 + (n === 2 ? 4 : 0))
        d(gold, u - 3, 10, 7, 1)
        d(side, u - 6, 13, 12, 1)
      }
      d(ink, 78, 19, 1, 26)
      d('#c57351', 77, 19, 1, 25)
      disk(ink, 77, 47, 4)
      disk('#6d5c70', 77, 47, 2)
    },
  }),
})

/** A game that two were playing. The one on the left had just laid down a card. */
export const cards = () => ({
  w: 54,
  h: 34,
  kind: decor({
    w: 54,
    h: 34,
    paint(b) {
      const { d } = b
      block(b, 14, 16, 27, 4, wood, face, light)
      d(ink, 25, 20, 5, 11)
      d(wood, 26, 20, 3, 11)
      d(ink, 19, 31, 17, 3)
      for (const u of [1, 43]) {
        block(b, u, 21, 10, 3, wood, face, light)
        for (const v of [1, 7]) d(ink, u + v, 25, 2, 9)
      }
      for (const [u, v] of [
        [16, 14],
        [19, 13],
        [24, 14],
        [34, 13],
        [36, 14],
      ]) {
        d(ink, u - 1, v, 5, 3)
        d(linen, u, v + 1, 3, 1)
      }
      d(ink, 29, 7, 4, 9)
      d(linen, 30, 8, 2, 8)
    },
    live(it, { d, ctx }, w) {
      const { t } = it.land.kept
      const [x, y] = [R(it.x) + 3, R(it.y) - 30]
      const lick = w.reduced ? 0 : R(Math.sin(t * 5))
      d(light, x, y, 2, 3)
      d(rim, x + (lick > 0 ? 1 : 0), y - 1, 1, 3)
      emit(ctx, x, y, 74, warm, 0.75)
    },
  }),
})

/** It looks at the belfry, wherever the belfry is. */
export const telescope = () => ({
  w: 40,
  h: 46,
  kind: decor({
    w: 40,
    h: 46,
    layer: -1,
    paint({ line, disk }) {
      for (const u of [8, 20, 31]) {
        line(ink, 20, 20, u, 45, 3)
        line(face, 20, 20, u, 45, 1)
      }
      disk(ink, 20, 19, 4)
      disk(gold, 20, 19, 2)
    },
    live(it, { line }, w) {
      const [x, y] = [R(it.x), R(it.y) - 28]
      const belfry = it.land.things.find((one) => one.name === 'belfry')
      const a = belfry ? Math.max(-0.5, Math.min(0.75, Math.atan2(belfry.y - 90 - y, belfry.x - x))) : 0
      const [c, s] = [Math.cos(a), Math.sin(a)]
      line(ink, x - c * 13, y - s * 13, x + c * 18, y + s * 18, 9)
      line(brass, x - c * 12, y - s * 12, x + c * 17, y + s * 17, 6)
      line(light, x - c * 12, y - s * 12 - 2, x + c * 17, y + s * 17 - 2, 1)
      line(ink, x + c * 8, y + s * 8, x + c * 18, y + s * 18, 11)
      line(gold, x + c * 9, y + s * 9, x + c * 17, y + s * 17, 8)
    },
  }),
})

/** Boxes under the roof, with what a tower needs only once a year. */
export const boxes = () => ({
  w: 44,
  h: 36,
  kind: decor({
    w: 44,
    h: 36,
    layer: -3,
    paint(b) {
      const { d, line } = b
      block(b, 2, 17, 24, 18, dark, wood, face)
      block(b, 27, 23, 16, 12, wood, face, light)
      block(b, 6, 6, 17, 10, '#7f6474', worn, light)
      d(ink, 12, 5, 2, 12)
      // Paper bells on a string look out of the largest.
      line(ink, 26, 18, 36, 21, 1)
      for (const u of [28, 33]) d(gold, u, 19, 3, 3)
      d(linen, 9, 24, 9, 6)
      d(stone, 11, 26, 5, 1)
    },
  }),
})

/** Five chairs as long as a finger, round nothing. Somebody has begun with a sixth. */
export const tinyChairs = () => ({
  w: 56,
  h: 13,
  kind: decor({
    w: 56,
    h: 13,
    layer: -1,
    paint({ d }) {
      for (let n = 0; n < 6; n++) {
        const u = 3 + n * 9
        d(ink, u, n === 5 ? 6 : 1, 3, n === 5 ? 7 : 12)
        d(face, u + 1, n === 5 ? 7 : 2, 1, n === 5 ? 5 : 10)
        if (n === 5) continue
        d(ink, u + 2, 6, 6, 3)
        d(light, u + 2, 7, 5, 1)
        d(ink, u + 6, 8, 2, 5)
      }
    },
  }),
})

/** Round the hole in the attic floor the wood is black, and a sign of the same thing is on the beam above. */
export const scorched = () => ({
  w: 64,
  h: 6,
  kind: decor({
    w: 64,
    h: 6,
    layer: 1,
    paint({ d }) {
      for (const [u, v, w] of [
        [2, 1, 9],
        [8, 0, 8],
        [6, 3, 5],
        [48, 0, 7],
        [53, 1, 9],
        [55, 3, 4],
      ])
        d(ink, u, v, w, 2)
      for (const u of [12, 50]) d('#c57351', u, 1, 2, 1)
    },
    // The storm right under it shines up through the hole, as long as there is light in the clouds.
    live(it, { ctx }, w) {
      const much = w.reduced ? 0 : inCoats(it.land.kept.t)
      if (much > 0.02) emit(ctx, R(it.x), R(it.y) - 6, 110, cool, 0.8 * much)
    },
  }),
})

/** A stall on its face: the poles have gone flat, and the cloth lies as it fell. */
export const stall = ({ tones, wide = 58 }) => ({
  w: wide,
  h: 20,
  kind: decor({
    w: wide,
    h: 20,
    layer: -5,
    paint({ d, line }) {
      line(ink, 4, 18, wide - 9, 4, 3)
      line(face, 4, 18, wide - 9, 4, 1)
      line(ink, wide - 5, 18, 16, 9, 3)
      line(wood, wide - 5, 18, 16, 9, 1)
      for (let u = 2; u < wide - 2; u++) {
        const top = 11 + R(3 * Math.sin(u * 0.21) + 2 * Math.sin(u * 0.47 + 1))
        d(ink, u, top - 1, 1, 21 - top)
        d(tones[Math.floor(u / 6) % 2], u, top, 1, 20 - top)
        if (u % 6 === 5) d(ink, u, top + 2, 1, 1)
      }
    },
  }),
})

/** The post of a door that went with the wall it was in. Behind it the paper of the room begins. */
export const jamb = () => ({
  w: 12,
  h: 90,
  kind: decor({
    w: 12,
    h: 90,
    layer: -4,
    paint({ d }) {
      d(ink, 1, 0, 10, 90)
      d(wood, 2, 0, 8, 89)
      d(face, 2, 0, 2, 89)
      d(dark, 8, 0, 2, 89)
      // Two hinges, and nothing that hangs on them.
      for (const v of [18, 62]) {
        d(ink, 0, v, 6, 7)
        d(gold, 1, v + 1, 4, 5)
      }
      d(ink, 0, 84, 12, 6)
      d(face, 1, 85, 10, 4)
    },
  }),
})

/** The painting over the only chair. */
export const painting = () => ({
  w: 82,
  h: 44,
  kind: {
    layer: -3,
    paint(it, b, w) {
      const [x, y] = [R(it.x), R(it.y) - 20]
      company(b, x, y, w.on(it.land, 'chair'))
      // The lamp over it has gone on burning: somebody pays for it.
      b.d(ink, x - 1, y - 25, 3, 5)
      b.d(ink, x - 13, y - 26, 27, 4)
      b.d(gold, x - 12, y - 25, 25, 2)
      b.d(rim, x - 10, y - 23, 21, 1)
      emit(b.ctx, x, y - 6, 104, warm, 0.9)
    },
  },
})

/** Once somebody sat up here and let the trams through. The ladder has gone and the kettle is still on. */
export const signalBox = () => ({
  w: 84,
  h: 60,
  kind: decor({
    w: 84,
    h: 60,
    layer: -5,
    paint(b) {
      const { d } = b
      for (const u of [14, 66]) {
        d(ink, u, 0, 4, 18)
        d(brass, u + 1, 0, 2, 18)
      }
      for (let v = 0; v < 8; v++) d(v ? wood : light, 8 - v, 14 + v, 68 + 2 * v, 1)
      d(ink, 0, 22, 84, 2)
      block(b, 6, 24, 72, 30, dark, wood, face)
      d(ink, 2, 54, 80, 5)
      d(face, 3, 55, 78, 3)
      d(light, 3, 55, 78, 1)
      for (let n = 0; n < 4; n++) {
        d(ink, 10 + n * 17, 28, 14, 14)
        d('#6d5c70', 11 + n * 17, 29, 12, 12)
        d('#96747a', 11 + n * 17, 29, 5, 6)
      }
      // His cap, his levers and the tea.
      d('#5e5470', 13, 38, 8, 3)
      for (const u of [31, 35, 39]) d(gold, u, 33, 1, 8)
      d(linen, 65, 37, 4, 4)
      for (let u = 10; u < 74; u += 8) d(ink, u, 46, 1, 8)
    },
    live(it, { d, ctx }, w) {
      if (!w.on(it.land, 'tram')) return
      const [x, y] = [R(it.x) + 17, R(it.y) - 26]
      d(light, x - 6, y - 5, 12, 12)
      d(ink, x - 1, y - 5, 1, 12)
      emit(ctx, x, y, 66, warm, 0.8)
    },
  }),
})

/** What once drew the trams uphill: a wheel under the roof, and a weight that follows the time. */
export const winding = ({ long = 34 } = {}) => ({
  w: 70,
  h: 60,
  kind: {
    layer: -5,
    paint(it, { d, disk, line }) {
      const { t } = it.land.kept
      const [x, y] = [R(it.x), R(it.y) - 40]
      d(ink, x - 5, y - 24, 10, 26)
      d(brass, x - 4, y - 24, 3, 26)
      disk(ink, x, y, 21)
      disk(brass, x, y, 20)
      disk('#423852', x, y, 15)
      const a = t * 0.35
      for (let n = 0; n < 5; n++) {
        const [c, s] = [Math.cos(a + n * 1.2566), Math.sin(a + n * 1.2566)]
        line(ink, x, y, x + c * 17, y + s * 17, 5)
        line(gold, x, y, x + c * 17, y + s * 17, 2)
      }
      disk(ink, x, y, 5)
      disk(light, x, y, 3)
      const drop = R((t / 40) * long)
      d(ink, x + 19, y, 2, 6 + drop)
      d(ink, x + 13, y + 6 + drop, 14, 15)
      d('#7f6474', x + 14, y + 7 + drop, 12, 13)
      d(worn, x + 14, y + 7 + drop, 12, 1)
      d(ink, x - 21, y, 2, 40 - drop)
      d(stone, x - 23, y + 39 - drop, 6, 3)
    },
  },
})
