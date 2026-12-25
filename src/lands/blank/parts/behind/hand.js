// Somebody leans over the sheet. When she touches nothing for a while on the white, the shadow of a hand with
// a pen comes over it, so large that one hardly takes it for one, and draws one small thing near her, in one
// line. At her first step it goes away and leaves the line as far as it got. What is finished stays for good,
// and behind it stands as well, the wrong way round.
import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { ease } from '@hermretro/hermatic-engine/core/math'
import { still } from '../../../kit/paint/decor.js'
import { across, down, fold, sheet } from '../../look/places.js'
import { small } from '../../look/one-line.js'
import { ink } from '../line/paint.js'
import { everywhere } from '../everywhere.js'

const after = 7
const near = { x: 250, y: 170 }
/** Pixels of line a second, and seconds until the hand is there. */
const [pace, comes] = [64, 2.4]
const places = small.map(({ col, row, trail }) => ({ x: across(col), y: down(row), trail }))
const whole = 2 ** small.length - 1
const isDone = (land, n) => ((land.kept.drawn >> n) & 1) === 1

function nearest(land, h) {
  // Not across the hump in the line while that stands up and shows her something.
  const doodle = land.things.find((other) => other.name === 'doodle' && other.form)
  let [best, gap] = [null, Infinity]
  places.forEach(({ x, y }, n) => {
    const [u, v] = [Math.abs(x - h.x), Math.abs(y - h.y)]
    if (doodle && Math.abs(x - doodle.x) < 60 && Math.abs(y - doodle.y) < 40) return
    if (isDone(land, n) || u > near.x || v > near.y || u + v >= gap) return
    ;[best, gap] = [n, u + v]
  })
  return best
}

const kind = {
  always: true,
  start(it) {
    Object.assign(it, { at: null, there: 0, far: places.map(() => 0), beat: 0 })
    it.land.state.hand = it
  },
  step(it, w, dt) {
    const h = w.hero
    const { kept, state } = it.land
    // One thing at a time: the squares of the sky go first, whoever wades through the ink, and the light behind
    // the paper.
    const free = !(state.scraps?.whole > 0) && !state.waders?.walk && !state.beyond?.light.comes
    const calm = h && free && h.x > fold && state.idle > after && kept.drawn !== whole
    if (calm && it.at === null) it.at = nearest(it.land, h)
    if (it.at === null) return
    const stays = calm && !isDone(it.land, it.at)
    it.there = Math.max(0, Math.min(1, it.there + (stays ? dt : -1.6 * dt) / comes))
    if (!it.there && !stays) it.at = null
    if (!stays || it.there < 1) return
    const { x, y, trail } = places[it.at]
    it.far[it.at] = Math.min(trail.length, it.far[it.at] + pace * dt)
    it.beat -= dt
    if (it.beat <= 0) {
      it.beat = 0.24
      w.noise('pencil-paper', x, y - 20, { volume: 0.44, pitch: 0.36 + 0.1 * (it.far[it.at] % 1) })
    }
    if (it.far[it.at] < trail.length) return
    kept.drawn |= 1 << it.at
    w.noise('settle', x, y - 20, { volume: 0.4 })
    w.save()
  },
}

export const theHand = { kind, ...everywhere, id: 'hand' }

// Hand, pen and sleeve in one flat tone. The point of the pen is at the lower left corner.
const [wide, tall] = [440, 310]
const outlines = [
  // The nib, the end of the pen, the hand with the finger that leads it, the cuff, the arm.
  [0, 0, 9, -24, 30, -52, 44, -40, 21, -15],
  [58, -92, 72, -82, 136, -178, 130, -186, 120, -188],
  [20, -36, 27, -26, 40, -23, 50, -12, 66, -7, 92, -9, 118, -20, 140, -36, 166, -54, 184, -104],
  [184, -104, 158, -122, 132, -120, 110, -114, 95, -101, 78, -92, 64, -76, 46, -64, 30, -50, 20, -36],
  [160, -132, 176, -140, 206, -58, 188, -44],
  [181, -150, 440, -300, 440, -160, 214, -44],
]
const hand = [...outlines[2], ...outlines[3]]

function fill(d, points) {
  const count = points.length / 2
  const at = (n) => [points[(n % count) * 2] + 1, points[(n % count) * 2 + 1] + tall - 1]
  for (let y = 0; y < tall; y++) {
    const cuts = []
    for (let n = 0; n < count; n++) {
      const [[ax, ay], [zx, zy]] = [at(n), at(n + 1)]
      if (ay > y !== zy > y) cuts.push(ax + ((zx - ax) * (y - ay)) / (zy - ay))
    }
    cuts.sort((a, z) => a - z)
    for (let n = 0; n + 1 < cuts.length; n += 2) {
      const from = Math.round(cuts[n])
      d(ink, from, y, Math.max(1, Math.round(cuts[n + 1]) - from), 1)
    }
  }
}
const shadow = still(wide, tall, ({ d }) => {
  for (const one of [outlines[0], outlines[1], hand, outlines[4], outlines[5]]) fill(d, one)
})

const pictures = new Map()
function picture(n, tone) {
  const key = n + tone
  if (pictures.has(key)) return pictures.get(key)
  const image = canvas(120, 90)
  const d = pixels(image.getContext('2d'))
  for (const [x, y] of places[n].trail) d(tone, 60 + x, 84 + y, 2, 2)
  pictures.set(key, image)
  return image
}

function thing(b, n, x, y, tone, far, turned) {
  if (far >= places[n].trail.length) {
    b.ctx.save()
    b.ctx.translate(x, y)
    if (turned) b.ctx.scale(-1, 1)
    b.ctx.drawImage(picture(n, tone), -60, -86)
    b.ctx.restore()
    return
  }
  for (let i = 0; i < far; i++) {
    const [u, v] = places[n].trail[i]
    b.d(tone, turned ? x - u - 2 : x + u, y + v - 2, 2, 2)
  }
}

/** Everything that has been drawn so far, on both sides. */
export function paintSmall(b, { land, w, ox, oy, W, H }) {
  const it = land.state.hand
  if (!it) return
  places.forEach(({ x, y, trail }, n) => {
    const far = isDone(land, n) ? trail.length : Math.floor(it.far[n])
    if (!far || y < oy || y - 80 > oy + H) return
    if (x + 60 > ox && x - 60 < ox + W) thing(b, n, x, y, ink, far, false)
    const u = 2 * fold - x
    if (u + 60 < ox || u - 60 > ox + W) return
    thing(b, n, u, y, w.lit(u, y - 20) > 0 ? '#e9e4d4' : '#5b5b66', far, true)
  })
}

/** The shadow, over everything that lies on the sheet and under her. */
export function paintHand(b, { land, w, oy, H }) {
  const it = land.state.hand
  if (!it?.there || it.at === null || w.reduced) return
  const { x, y, trail } = places[it.at]
  const [u, v] = trail[Math.min(trail.length - 1, Math.floor(it.far[it.at]))]
  const away = 1 - ease(it.there)
  // It falls on the paper and not on the evening beside it.
  b.ctx.save()
  b.ctx.beginPath()
  b.ctx.rect(fold, oy, across(sheet.right) - fold, H)
  b.ctx.clip()
  b.ctx.globalAlpha = 0.03 * Math.ceil(it.there * 5)
  shadow(b.ctx, x + u + wide / 2 + 150 * away, y + v - 120 * away)
  b.ctx.restore()
}
