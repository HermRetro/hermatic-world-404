import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// A round window in the last wall there is. What is outside hangs from above, and the stars are underneath.
const ink = '#0e1530'
const r = 34
const rim = 7
const size = 2 * (r + rim) + 6

let image = null
function drawn() {
  const made = canvas(size, size)
  const b = brush(made.getContext('2d'))
  const mid = size / 2
  const pane = canvas(2 * r, 2 * r)
  const p = brush(pane.getContext('2d'), 77)
  // Dusk lies the wrong way round: the ground is dark and above, the light has sunk to the bottom.
  for (const [tone, from] of /** @type {[string, number][]} */ ([
    ['#183a4e', 0],
    ['#205466', 18],
    ['#2f7f8c', 31],
    ['#245a70', 42],
    ['#1b3a5c', 51],
  ]))
    p.d(tone, 0, from, 2 * r, 2 * r - from)
  for (const [x, long, tone] of /** @type {[number, number, string][]} */ ([
    [8, 24, '#174658'],
    [50, 27, '#174658'],
    [31, 38, '#10283c'],
    [62, 33, '#10283c'],
    [17, 31, '#10283c'],
  ])) {
    p.d(tone, x, 0, 2, long)
    for (let v = 6; v < long; v++) {
      const wide = Math.round((((v - 6) % 8) / 8) * 3 + (long - v) * 0.2)
      p.d(tone, x - wide, v, 2 * wide + 2)
    }
  }
  p.d('#10283c', 0, 0, 2 * r, 8)
  p.d('#5fb7c6', 0, 8, 2 * r, 1)
  for (const [x, y] of [
    [12, 52],
    [23, 60],
    [33, 49],
    [40, 58],
    [52, 54],
    [46, 64],
    [28, 66],
  ])
    p.d('#dff7f4', x, y, 1, 1)
  b.disk(ink, mid, mid, r + rim + 1)
  b.disk('#605878', mid, mid, r + rim)
  b.disk('#a9a2c0', mid - 1, mid - 1, r + rim - 2)
  b.disk('#7d7497', mid, mid, r + rim - 2)
  b.disk(ink, mid, mid, r + 1)
  for (let v = 0; v < 2 * r; v++) {
    const half = Math.round(Math.sqrt(r * r - (v - r + 0.5) ** 2))
    b.ctx.drawImage(pane, r - half, v, 2 * half, 1, mid - half, mid - r + v, 2 * half, 1)
  }
  for (let n = 0; n < 8; n++) {
    const a = ((n + 0.5) * Math.PI) / 4
    const [x, y] = [mid + (r + 4) * Math.cos(a), mid + (r + 4) * Math.sin(a)]
    b.d(ink, x - 1, y - 1, 3, 3)
    b.d('#fff3d6', x - 1, y - 1, 2, 2)
  }
  return made
}

const pane = {
  layer: 1,
  paint(it, b) {
    image ??= drawn()
    b.ctx.drawImage(image, Math.round(it.x - size / 2), Math.round(it.y - size / 2))
  },
}

/** Its place is the middle of the pane. */
export const porthole = (more = {}) => ({ kind: pane, w: size, h: size, free: true, ...more })
