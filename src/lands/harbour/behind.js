import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { backdrop } from '../kit/behind/index.js'
import { drift } from '../kit/paint/raster.js'
import { hours } from './hours.js'
import { banks, heap, milk, streaks } from './look/clouds.js'

// A sea of clouds to the end of the world, and rocks in it that are tied to each other as these are. Every layer
// is there three times, for the night, for both ends of the day and for the day.
const R = Math.round
const row = (n) => -1916 + 16 * n

const far = {
  night: { rim: '#3a4a78', lit: '#2f3d69', body: '#28345e', shade: '#222d54', deep: '#1e294e' },
  dusk: { rim: '#f0b78c', lit: '#b98a93', body: '#8a7296', shade: '#6f6590', deep: '#5d5a88' },
  day: { rim: '#fff3e0', lit: '#e6e6e6', body: '#c6d0dc', shade: '#aebbd0', deep: '#a0b0ca' },
}
const mid = {
  night: {
    ...{ rim: '#34436f', lit: '#27335c', body: '#202b50', shade: '#1b2546', deep: '#18213f' },
    ...{ rock: '#141c38', stone: '#1e294c', edge: '#3f4d7c', moss: '#24505f', rope: '#3f4d7c' },
    ...{ lamp: '#ffcc87', flag: '#7a3344' },
  },
  dusk: {
    ...{ rim: '#ed965b', lit: '#a7727f', body: '#735e86', shade: '#58517d', deep: '#484874' },
    ...{ rock: '#33345f', stone: '#4a4672', edge: '#c57351', moss: '#4a6d78', rope: '#5c4668' },
    ...{ lamp: '#ffe3a8', flag: '#e17c50' },
  },
  day: {
    ...{ rim: '#ffffff', lit: '#dfe3da', body: '#b3c0d4', shade: '#94a4c2', deep: '#8496b8' },
    ...{ rock: '#53628f', stone: '#6d7ca6', edge: '#a9b6cf', moss: '#63a68e', rope: '#6f7ba0' },
    ...{ lamp: '#fff3bb', flag: '#e17c50' },
  },
}
const near = {
  night: {
    rim: '#2c3963',
    lit: '#1f2a50',
    body: '#192244',
    shade: '#151d3b',
    deep: '#121933',
    belly: '#1b2546',
  },
  dusk: {
    rim: '#c57351',
    lit: '#83607f',
    body: '#574e7c',
    shade: '#424470',
    deep: '#363c65',
    belly: '#c57351',
  },
  day: {
    rim: '#fff3bb',
    lit: '#cdd7dd',
    body: '#94a6c4',
    shade: '#7889b0',
    deep: '#6a7ba4',
    belly: '#aebbd0',
  },
}
const under = {
  night: { veil: '#1b2f5299', ray: '#3f4d7c22' },
  dusk: { veil: '#7e8bb377', ray: '#ffcc8716' },
  day: { veil: '#dfe3da88', ray: '#fff3bb1c' },
}

// How far she is under the clouds: nothing at the floor of the Lee, all of it in the nets.
const below = ({ hero }) => Math.max(0, Math.min(1, (hero.y - row(59)) / 100))

/** One layer for each part of the day, the later ones over the earlier. */
const daily = (name, tones, art, place) =>
  Object.entries(hours).map(([part, shows]) => ({
    name: part === 'day' ? name : name + ' at ' + part,
    shows,
    art: art(tones[part]),
    ...place,
  }))

export const layers = [
  ...daily('streaks', far, (c) => streaks({ c, seed: 3 }), { depth: 0.96, y: row(40), drift: 1 }),
  ...daily('far', far, (c) => banks({ c, rows: 2, high: 40, wide: 70, many: 12, seed: 5 }), {
    depth: 0.92,
    y: row(36),
    drift: 1.5,
  }),
  ...daily(
    'rocks',
    mid,
    (c) => banks({ c, rows: 2, high: 52, wide: 96, many: 9, rocks: true, seed: 11 }),
    { depth: 0.8, y: row(45) },
  ),
  ...daily('near', near, (c) => banks({ c, rows: 1, high: 60, wide: 130, many: 8, seed: 17 }), {
    depth: 0.5,
    y: row(66),
    drift: 5,
  }),
  ...daily('milk', under, (c) => milk({ c, seed: 2 }), { depth: 0.6, y: row(72) }).map((one) => ({
    ...one,
    shows: (w) => one.shows(w) * below(w),
  })),
]

export const behind = backdrop({ layers })

// The old road paints its woods behind everything. Here they are taken out down to the sky, and near the border
// they are let in again in patches.
const piece = 4
const border = 90

/** Runs `paint` in what this land has for itself behind it, with nothing but the sky there. */
export function ownSky(ctx, { ox, oy, W, H, land }, paint) {
  const [x0, x1] = [Math.max(ox, land.left - border), Math.min(ox + W, land.right + border)]
  const [y0, y1] = [Math.max(oy, land.top - border), Math.min(oy + H, land.bottom + border)]
  if (x1 <= x0 || y1 <= y0) return
  ctx.save()
  ctx.beginPath()
  // Its lower edge lies in the clouds that the rocks stand in, so nothing has to be let in there.
  const inner = (x, y) =>
    Math.min(x - land.left, land.right - x, y - land.top, land.bottom + border / 2 - y)
  if (Math.min(inner(x0, y0), inner(x1, y1)) >= border) ctx.rect(ox, oy, W, H)
  else
    for (let y = Math.floor(y0 / piece) * piece; y < y1; y += piece) {
      let start = null
      for (let x = Math.floor(x0 / piece) * piece; x < x1 + piece; x += piece) {
        const kept = 0.5 + inner(x, y) / border / 2
        if (x < x1 && drift(x / 70, y / 40, 61) < kept) start ??= x
        else if (start !== null) {
          ctx.rect(start, y, x - start, piece)
          start = null
        }
      }
    }
  ctx.clip()
  ctx.clearRect(ox, oy, W, H)
  paint()
  ctx.restore()
}

// ---- in front: the clouds that the feet of the rocks stand in
const long = 640
const [up, down] = [90, 70]
const images = new Map()

function bankOf(part) {
  let image = images.get(part)
  if (image) return image
  image = canvas(long, up + down)
  const own = image.getContext('2d')
  // Whatever crosses the end of the strip is drawn at its beginning too.
  for (const shift of [-long, 0, long]) {
    own.save()
    own.translate(shift, up)
    const b = brush(own, 909)
    for (let n = 0; n < 6; n++) {
      const x = ((n + 0.25 + 0.5 * b.rnd()) * long) / 6
      heap(b, x, R(6 + 10 * b.rnd()), 78 + 40 * b.rnd(), 30 + 26 * b.rnd(), near[part], 26)
    }
    own.restore()
  }
  images.set(part, image)
  return image
}

export function feet(ctx, { ox, oy, W, H, w, t, land }) {
  const y = land.bottom - 6
  if (oy + H < y - up || oy > y + down) return
  const slide = w.reduced ? 0 : R(t * 3) % long
  for (const [part, shows] of Object.entries(hours)) {
    const alpha = shows(w)
    if (alpha <= 0) continue
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.beginPath()
    ctx.rect(land.left - 70, y - up, land.right - land.left + 140, up + down)
    ctx.clip()
    for (let x = Math.floor((ox - slide) / long) * long + slide; x < ox + W; x += long)
      ctx.drawImage(bankOf(part), x, y - up)
    ctx.restore()
  }
}
