import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, cream, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { wood, iron, lamp } from '../../kit/parts/rides/art.js'
import { greatHole } from '../../kit/parts/squares/great-hole.js'
import { speck } from '../../kit/paint/raster.js'
import { portraitOf } from '../../kit/portrait.js'
import { birds, ground, landmark, plank, prop } from './landmark.js'

// The Mirror Grotto. Its back wall has a hole. Whole again the grotto has two sides: its water shows whatever stands
// there from behind, with the struts that hold it up and those who live there. And whoever looks down at herself long
// enough sees that she does as she likes.
const R = Math.round
const trail = 'Mirror Grotto'
const walk = (x) => ground(x, trail)
const middle = 3905
const surface = 767
const [left, right] = [3704, 4112]
const [wide, tall] = [right - left, 72]
const bay = 51
// The piers of the walkway stand in the water, before all this.
const piers = [3773, 3901, 4027]

/** Bay by bay what is behind the grotto, the right way up, its foot on the water. */
function build() {
  const image = canvas(wide, tall)
  const b = brush(image.getContext('2d'))
  const { d, line, disk } = b
  for (let n = 0; n < wide / bay; n++) {
    const x = n * bay
    // The back of a painted wall: cloth on a frame, and two struts that keep it standing.
    d(ink, x + 2, 4, bay - 5, tall - 4)
    d(n % 2 ? '#33596b' : '#2c4d63', x + 4, 6, bay - 9, tall - 6)
    for (let i = 0; i < 9; i++) d('#3f6d7a', x + 6 + R(speck(n, i) * 36), 9 + R(speck(i, n) * 40), 4, 1)
    for (const u of [2, bay - 7]) {
      d(wood.dark, x + u, 4, 5, tall)
      d(wood.light, x + u, 4, 1, tall)
    }
    d(wood.face, x + 2, 4, bay - 4, 4)
    d(peach, x + 2, 4, bay - 4, 1)
    line(ink, x + 6, tall - 2, x + 30, 10, 4)
    line(wood.face, x + 6, tall - 2, x + 30, 10, 2)
  }
  // It is a long way down there, and wet.
  b.ctx.globalAlpha = 0.55
  d('#1c4a60', 0, 0, wide, tall)
  b.ctx.globalAlpha = 1
  b.ctx.translate(0, tall - 58)
  // A window with somebody in it who has a book.
  let x = bay + 26
  d(ink, x - 2, 16, 30, 28)
  d('#ed965b', x, 18, 26, 24)
  d('#ffe2a0', x + 2, 20, 22, 20)
  disk(ink, x + 11, 29, 4)
  d(ink, x + 6, 33, 11, 9)
  d(cream, x + 15, 34, 6, 4)
  // A door that has been left ajar.
  x = bay * 3 + 14
  d(ink, x - 2, 14, 28, 44)
  d('#ffe2a0', x, 16, 24, 42)
  d(wood.dark, x, 16, 14, 42)
  d(wood.face, x + 1, 17, 9, 41)
  d(peach, x + 10, 38, 2, 3)
  // Shelves with whatever is needed to hold up a grotto, and a cat.
  x = bay * 4 + 8
  for (const v of [28, 44]) {
    d(ink, x, v, 36, 4)
    d(wood.light, x, v + 1, 36, 1)
  }
  for (const [u, v, w, h, tone] of /** @type {[number, number, number, number, string][]} */ ([
    [3, 36, 6, 8, '#d97a63'],
    [12, 34, 8, 10, '#84ad75'],
    [24, 38, 9, 6, iron.light],
    [22, 20, 5, 8, '#ffcc87'],
  ])) {
    d(ink, x + u - 1, v - 1, w + 2, h + 1)
    d(tone, x + u, v, w, h)
  }
  d(ink, x + 4, 20, 12, 8)
  d(ink, x + 13, 15, 6, 7)
  d(ink, x + 13, 13, 1, 2)
  d(ink, x + 18, 13, 1, 2)
  d('#ffe2a0', x + 14, 17, 1, 1)
  d('#ffe2a0', x + 17, 17, 1, 1)
  // Two lamps on nails.
  lamp(b, bay * 2 + 26, 14, true)
  lamp(b, bay * 6 + 26, 14, true)
  return image
}
let backs = null
const lights = [
  [bay + 39, 30],
  [bay * 2 + 26, 20],
  [bay * 3 + 32, 32],
  [bay * 6 + 26, 20],
]

const wave = (j, t) =>
  Math.max(-1, Math.min(1, R(0.85 * Math.sin(j * 0.55 + t * 1.7) + 0.5 * Math.sin(j * 0.2 - t))))

const grotto = landmark('underside', {
  mend: (it, w) => w.noise('bubble', middle, surface, { size: 1.5 }),
  x: middle,
  y: surface + tall,
  w: wide,
  h: 160,
  layer: 1,
  start(it) {
    it.stood = 0
    it.walks = 0
  },
  // She stands still and looks down, and after a while the other one goes for a walk of her own.
  step(it, w, dt) {
    const { hero: h } = w
    const looks =
      h.ground && Math.abs(h.vx) < 4 && h.x > left && h.x < right && Math.abs(h.y - walk(h.x)) < 8
    it.stood = looks ? it.stood + dt : 0
    const goal = it.stood > 3 ? 34 + 14 * Math.sin((it.stood - 3) * 0.9) : 0
    if (it.at !== null && it.stood > 3 && it.stood - dt <= 3)
      w.noise('plip', h.x + 16, surface, { note: -2, volume: 0.5 })
    it.walks += Math.max(-46 * dt, Math.min(30 * dt, goal - it.walks))
  },
  broken: {
    paint(it, b) {
      for (const [x, lean] of [
        [3874, 4],
        [3905, 0],
        [3936, -4],
      ])
        prop(b, x, 676, walk(x), lean)
      plank(b, 3862, 674, 86)
    },
  },
  whole: {
    paint(it, b, w, t, age) {
      backs ??= build()
      const { ctx } = b
      const flow = w.reduced ? 0 : t
      const alpha = ctx.globalAlpha
      const shown = Math.min(1, age / 3)
      ctx.save()
      ctx.beginPath()
      for (const [n, x] of [left, ...piers].entries()) {
        const from = n ? x + 9 : x
        ctx.rect(from, surface + 2, (piers[n] ?? right + 9) - 9 - from, tall)
      }
      ctx.clip()
      ctx.globalAlpha = alpha * 0.8 * shown
      for (let j = 0; j < tall; j++) {
        const shift = wave(j, flow)
        ctx.drawImage(backs, 0, tall - 1 - j, wide, 1, left + shift, surface + j, wide, 1)
      }
      herself(it, w, ctx, flow)
      ctx.restore()
      for (const [x, y] of lights) emit(ctx, left + x, surface + 58 - y, 34, undefined, 0.5 * shown)
    },
  },
})

/** Head down in the water, below the place she stands at. */
function herself(it, w, ctx, t) {
  const { hero: h } = w
  const image = portraitOf(h)
  if (!image || h.x < left + 20 || h.x > right - 20 || Math.abs(h.y - walk(h.x)) > 90) return
  const size = 52
  // Off on her own she looks back now and then.
  const away = it.walks > 6
  const dir = away && Math.sin(it.stood * 0.9) < 0 ? -h.dir : h.dir
  const bob = away && !w.reduced ? R(Math.abs(Math.sin(it.stood * 7)) * 1.4) : 0
  ctx.save()
  ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 1.3)
  ctx.translate(R(h.x + h.dir * it.walks) + wave(3, t), surface + 1 + bob)
  ctx.scale(-dir, -1)
  ctx.drawImage(image, -size / 2, -R(size * 0.904), size, size)
  ctx.restore()
}

export const underside = [greatHole({ art: 'underside' }), grotto, birds('underside', middle, 640)]
