import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { solid } from '../../kit/tiles.js'
import { left, top } from '../place.js'
import { gravel, ink, mix, water, wood } from '../look/tones.js'
import { dry, first, wet } from './line.js'
import { isDry, onSide } from './sides.js'

// The tank on the front desk. What one sees in it is the sea next door as it is at this moment, two squares to a
// pixel, all of it, also the part that is not there now: with a bright line where she has left the line.
const R = Math.round
const cols = 160
const rows = 60
const wide = cols / 2
const tall = rows / 2
const rim = 3
export const outer = { w: wide + 2 * rim, h: tall + 7 }
// The only hole of the lid slides between three notches, given as the columns of the sea they lie over.
export const notches = [72, 107, 180]

/** Where a place in the sea is in the small one. */
export const small = (it, x, y) => [
  it.x - wide / 2 + (x - left - first * 16) / 32,
  it.y - 2 - tall + (y - top) / 32,
]
export const holeOf = (it) => it.x - wide / 2 + (it.land.state.hole - first) / 2

const stuffs = { 1: '#142241', 2: '#a9b5a6', 3: '#4f7a88', 4: gravel[3], 5: '#9fb0b4', 6: wood.light }
const dark = mix('#142241', ink, 0.3)

function picture(land) {
  const image = canvas(wide, tall)
  const { d } = brush(image.getContext('2d'))
  const page = land.pages.get(wet)
  for (let r = 0; r < rows; r += 2)
    for (let c = 0; c < cols; c += 2) {
      const four = [
        [c, r],
        [c + 1, r],
        [c, r + 1],
        [c + 1, r + 1],
      ].map(([u, v]) => v * page.cols + u + first)
      const rock = four.filter((i) => page.bits[i] & solid)
      const [x, y] = [c / 2, r / 2]
      if (rock.length < 2) {
        // The light comes from above, as it does next door.
        const deep = r < 6 ? null : water[Math.max(1, 5 - Math.floor(r / 11))]
        d(deep ?? '#3a4a66', x, y)
        continue
      }
      const built = rock.map((i) => page.stuff[i]).find((one) => one !== 1)
      d(built ? stuffs[built] : r > 0 && y % 3 ? stuffs[1] : dark, x, y)
    }
  return image
}

function slide(it, w, way) {
  const { kept } = it.land
  kept.notch = (kept.notch + notches.length + way) % notches.length
  w.save()
  w.noise('slide', it.x, it.y - outer.h)
  return 'operate'
}

// The little roof and the drop of the real weight have the same centre.
// Follow the line of air bubbles to see what's under the hole in the lid.
function sounding(it, b, w, t) {
  const { d } = b
  const [x, y] = small(it, left + 180 * 16, top + 28 * 16).map(R)
  const roof = !w.on(it.land, 'castle')
  if (roof) {
    d('#39415e', x - 4, y, 9, 6)
    d('#ae9b9a', x - 4, y, 9, 5)
    for (const u of [-4, -1, 3]) d('#e8cf98', x + u, y - 2, 2, 3)
    d(ink, x - 1, y + 2, 3, 3)
  }
  const at = R(holeOf(it))
  const lit = it.until > w.time
  if (!lit && (it.land.state.sunk || Math.abs(w.hero.x - it.x) > 128)) return
  const end = roof && Math.abs(x - at) < 4 ? y - 2 : it.y - 14
  const glow = lit ? '#fff3bb' : '#83b7bf'
  const off = w.reduced ? 0 : Math.floor(t * 6) % 4
  for (let n = end - 1 - off; n > it.y - 29; n -= 4) d(glow, at, n, lit ? 2 : 1, 1)
  if (lit) {
    d(ink, at - 2, end - 1, 6, 3)
    d(glow, at - 1, end, 4, 1)
  }
}

const kind = {
  touchedBy: {
    bobbin: (it, w) => slide(it, w, -1),
    key: (it, w) => slide(it, w, 1),
    lens(it, w) {
      it.until = w.time + 9
      w.noise('lens-click', it.x, it.y - 24)
    },
  },
  toolPoint: (it) => ({ x: holeOf(it), y: it.y - outer.h }),
  acceptsTool: (it, w, tool) => isDry(w, holeOf(it), it.y - 12) &&
    (tool === 'lens' || !it.land.state.gift),
  layer: -1,
  reach: 6,
  sign: { x: 0, y: -18 },
  start(it, w) {
    const { land } = it
    land.state.tank = it
    land.state.hole = notches[land.kept.notch]
    it.stamp = -1
    it.stir = 0
    it.until = 0
  },
  step(it, w, dt) {
    const { state, kept } = it.land
    const goal = notches[kept.notch]
    if (state.hole !== goal) {
      const step = 90 * dt
      state.hole += Math.max(-step, Math.min(step, goal - state.hole))
    }
    it.stir = Math.max(0, it.stir - dt)
  },
  prompt: (it, w) =>
    it.land.state.gift || w.hero.y > it.y + 20 || !isDry(w, it.x, it.y - 4) ||
    w.hero.x < it.x - 33 || w.hero.x > it.x + 16 ? null : 'Slide',
  // Whatever lies or sits beside it comes first.
  first: () => -10,
  // With something on her head she wants to put that down first.
  wants: () => null,
  use: (it, w) => slide(it, w, 1),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x - outer.w / 2), R(it.y - outer.h)]
    onSide(b, it, dry, [x - 8, x + outer.w + 8], () => glass(it, b, w, t, x, y))
  },
}

function glass(it, b, w, t, x, y) {
  const { d, ctx } = b
  const { land } = it
  const { state } = land
  const page = land.pages.get(wet)
  if (it.stamp !== page.changed.length) {
    it.image = picture(land)
    it.stamp = page.changed.length
  }
  const night = !!w.on(land, 'night')
  const [u, v] = [x + rim, y + 5]
  d(ink, x, y + 2, outer.w, outer.h - 2)
  d(wood.shade, x + 1, y + outer.h - 3, outer.w - 2, 2)
  d(wood.gold, x + 1, y + outer.h - 3, outer.w - 2)
  d('#2f7f97', x + 1, y + 4, 1, outer.h - 8)
  d('#2f7f97', x + outer.w - 2, y + 4, 1, outer.h - 8)
  ctx.drawImage(it.image, u, v)
  sounding(it, b, w, t)
  for (const draw of state.inTank ?? []) draw(b, it, w, t)
  if (night) {
    ctx.globalAlpha = 0.66
    d('#0a1030', u, v, wide, tall)
    ctx.globalAlpha = 1
  }
  // The line, and nobody near it.
  const line = u + R((state.line - left - first * 16) / 32)
  d('#fff3bb', line, v, 1, tall)
  if (!w.reduced && t % 5 < 0.15) d('#ffffff', line, v + R((t * 40) % tall))
  // A shine on the glass, and the skin of the water, which rocks when something has dropped in.
  ctx.globalAlpha = 0.25
  for (let n = 0; n < 13; n++) d('#d5f2dc', u + 10 - (n >> 1), v + 6 + n, 5)
  ctx.globalAlpha = 1
  const rock = it.stir > 0 && !w.reduced ? R(1.4 * Math.sin(it.stir * 14)) : 0
  d('#d5f2dc', u, v + 3 + rock, wide >> 1)
  d('#d5f2dc', u + (wide >> 1), v + 3 - rock, wide >> 1)
  // The lid runs in a rail with three notches; its hole has a ring of brass.
  d(ink, x - 2, y - 1, outer.w + 4, 5)
  d(wood.light, x - 1, y, outer.w + 2, 3)
  d(wood.rim, x - 1, y, outer.w + 2)
  for (const one of notches) {
    const at = R(u + (one - first) / 2)
    d(ink, at - 1, y + 3, 3, 3)
    d(wood.rim, at, y + 3, 1, 2)
  }
  const hole = R(u + (state.hole - first) / 2)
  d(wood.rim, hole - 9, y - 2, 19, 1)
  d(ink, hole - 8, y - 1, 17, 5)
  d('#1f6f78', hole - 6, y + 1, 13, 3)
  if (!night) emit(ctx, it.x, it.y - 20, 74, 0x7fd0c8, 0.5)
}

/** It stands on the desk; its square is the middle of its foot. */
export const tank = (options) => ({
  kind,
  id: 'tank',
  w: outer.w,
  h: outer.h + 2,
  free: true,
  ...options,
})
