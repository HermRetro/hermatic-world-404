import { engineRoom } from './details/works.js'
import { mistway, reef } from './details/reef.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, plum, violet, rose, peach, cream } from '../brush.js'
import { floorAt } from '../atlas.js'
import { width, height, chunkWindow } from '@hermretro/hermatic-engine/physics/chunks'
import { west, east, gallery, basin, lift, bridge } from '../regions/lantern-hollow.js'

const S = Math.sin,
  R = Math.round
const moss = '#52b19b',
  mint = '#a8f4cb'
export const roof = (x) =>
  Math.max(
    floorAt(x) + 48,
    x >= 156 && x <= 345 ? 359 + R(5 * S(x * 0.09)) : 0,
    R(330 + 15 * S(x * 0.021) + 7 * S(x * 0.048) + 4 * S(x * 0.19)),
  )
const high = (x) =>
  x < lift.left
    ? west
    : x < lift.right
      ? null
      : x < bridge.left
        ? gallery
        : x <= bridge.right
          ? bridge
          : east

function lip(b, x, y, deep) {
  const { d } = b
  d(ink, x, y, 1, 19)
  d(plum, x, y, 1, 17 + 5 * S(x * 0.08))
  d(x % 12 ? violet : plum, x, y, 1, 10 + 2 * S(x * 0.51))
  d(deep ? moss : rose, x, y, 1, 4 + 2 * S(x * 0.24))
  d(deep ? mint : peach, x, y, 1, 1.6 + S(x * 0.69))
  if (x % 19 === 0) d(cream, x, y)
}
function masonry(b, x, y, h) {
  for (let j = 0; j < h; j += 12) {
    const a = y - j
    b.d('#191934', x - 13, a - 12, 27, 13)
    b.d('#463148', x - 11, a - 11, 23, 10)
    b.d('#714052', x - 11, a - 11, 6, 9)
    b.d('#ad6059', x - 11, a - 11, 16)
    if (j % 48 === 0) b.d('#30243c', x - 15, a - 3, 31, 5)
  }
}
// World coordinates drive both the collision contours and their painted edges.
// The repeated margins let branches and arches cross a cell without a seam.
function paint(x0, y0) {
  if (x0 + width < -730 || x0 > 1260 || y0 + height < 270 || y0 > 920) return null
  const layer = canvas(width, height),
    ctx = layer.getContext('2d')
  ctx.translate(-x0, -y0)
  const b = brush(ctx)
  const { d, line, hanging } = b
  const visible = (x, y, w, h) => x + w >= x0 && x <= x0 + width && y + h >= y0 && y <= y0 + height
  for (let x = Math.max(x0, -730); x < Math.min(1260, x0 + width); x++) {
    const y = roof(x)
    // Taper the underside of the Mistway into the wharf ceiling below.
    const shoulder = Math.max(0, x - east.right)
    const depth = x < 452 ? 972 : 514 - R(0.027 * shoulder ** 2 + 3 * S(x * 0.31) + 2 * S(x * 0.14))
    if (x >= 157 && x <= 345) {
      d('#222842', x, 304, 1, y - 303)
      for (let n = 0; n < 6; n++)
        if ((x + n * 17) % 39 < 11) d(n % 2 ? '#353854' : '#464865', x, 309 + n * 6)
    }
    d(ink, x, y - 12, 1, depth - y + 12)
    if (x < west.left - 15 || x > east.right + 15) continue
    const base = high(x)
    const a = base ? R(base.surface(x)) : 468
    const bottom = x <= basin.right ? R(basin.surface(x)) : a
    const low = x < basin.right && ((x >= bridge.left && x <= bridge.right) || !base)
    const bank = low ? bottom : a
    d('#191f3e', x, y, 1, bank - y)
    d(x < -172 ? '#30223e' : '#253458', x, y + 21, 1, bank - y - 21)
    const far = R(42 + 21 * S(x * 0.026) + 8 * S(x * 0.11))
    d(x < -172 ? '#463049' : '#2c4963', x, bank - far, 1, far)
    d('#18243f', x, bank - far * 0.5, 1, far * 0.5)
    d('#302743', x, y - 9, 1, 14 + 4 * S(x * 0.067))
    d('#533951', x, y - 4, 1, 6 + 2 * S(x * 0.14))
    d(x < -172 ? '#a25e56' : '#5b687d', x, y, 1, 2)
    if (x <= basin.right && !low) {
      const cap = R(547 + 7 * S(x * 0.08) + 14 * S(x * 0.023))
      d('#18223c', x, cap, 1, bottom - cap)
      d('#243e59', x, cap + 18, 1, bottom - cap - 18)
      d('#21506a', x, bottom - 61 + 15 * S(x * 0.03), 1, 61 - 15 * S(x * 0.03))
      d('#3a3656', x, cap - 5, 1, 8)
      d('#59607f', x, cap, 1, 2)
    }
  }
  // Background mineral seams run beneath the galleries and break up the cut face.
  for (let x = Math.floor((x0 - 44) / 41) * 41; x < x0 + width + 44; x += 41) {
    if (x < west.left || x > east.right) continue
    const floor = high(x)
    if (floor && floor !== bridge) {
      const y = R(floor.surface(x))
      if (visible(x - 30, y, 60, 55)) {
        for (let j = 0; j < 4; j++) {
          const u = x + 9 * j - 13
          const v = R(floor.surface(u)) + 9
          const h = R(16 + 8 * S(u))
          d('#21203d', u, v, 8, h)
          d('#3d3655', u, v, 3, h - 2)
          d('#60516a', u, v, 7, 3)
          if (j % 2) d('#996062', u + 2, v + 4, 3, 3)
        }
      }
    }
    if (x <= basin.right && visible(x - 36, 664, 72, 189)) {
      for (let j = 0; j < 4; j++) {
        const u = x + 9 * j - 13,
          v = R(basin.surface(u)) + 10
        d('#1c2746', u, v, 8, 29 + 9 * S(u))
        d('#334365', u, v, 5, 13 + 6 * S(u))
        d('#48647b', u, v, 3, 7)
      }
    }
  }
  // Fractures and hanging roots soften the openings where the layers meet.
  for (let x of [west.left - 20, bridge.left, bridge.right, basin.right + 18, east.right + 17]) {
    const outer = x < west.left || x > east.right
    const y = outer ? roof(x) : 525
    const end = x > east.right ? 501 : 690
    if (!visible(x - 24, y, 48, end - y + 68)) continue
    for (let j = y; j < end; j++) {
      const w = R(8 + 3 * S(j * 0.08) + 2 * S(j * 0.39))
      d(ink, x - w, j, w * 2)
      d('#3a3455', x - w + 1, j, w)
      d('#654257', x - w + 1, j, 2)
    }
    for (let i = -2; i < 3; i++) hanging(x + i * 7, y, 28 + (i + 2) * 9)
  }
  for (let x = Math.floor((x0 - 74) / 72) * 72; x < x0 + width + 74; x += 72) {
    if (x < -650 || x > 1190) continue
    const y = roof(x)
    if (!visible(x - 40, y - 30, 106, 246)) continue
    const floor = high(x)
    if (floor && floor !== bridge) {
      const a = R(floor.surface(x))
      if (x < lift.left || (x > 542 && x < 962)) {
        masonry(b, x, a, a - y - 15)
        for (let i = -36; i <= 36; i++) {
          const v = a - 93 - R(27 * Math.sqrt(1 - (i / 36) ** 2))
          if (v > roof(x + i)) d(i % 9 === 0 ? ink : '#3c304c', x + i, v, 1, 12)
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = x + i * 16,
        start = roof(u),
        l = R(13 + 23 * Math.abs(S(u * 0.24)))
      for (let j = 0; j < l; j++) {
        const w = R(8 * (1 - j / l))
        d('#191930', u - w, start + j, 2 * w + 1)
        d('#414568', u - w, start + j, w)
      }
    }
    hanging(x + 6, y, 22 + R(21 * Math.abs(S(x))))
  }
  engineRoom(b, visible)
  mistway(b, visible)
  reef(b, visible)
  for (let x = Math.max(west.left, x0); x <= Math.min(east.right, x0 + width - 1); x++) {
    const floor = high(x)
    if (floor && floor !== bridge) lip(b, x, R(floor.surface(x)), x > 859)
    if (x <= basin.right) lip(b, x, R(basin.surface(x)), true)
  }
  if (visible(bridge.left - 12, 360, 326, 180)) {
    for (const x of [-105, 9, 108]) {
      for (let j = 0; j < 4; j++) {
        const a = x + S(j * 2.7) * 16
        const v = roof(a) + 24
        line('#263c56', a, v, a + S(j) * 4, 438 + j * 18, 4)
        hanging(a, v, 30 + j * 9)
      }
    }
    for (let x = bridge.left; x <= bridge.right; x++) {
      const y = R(bridge.surface(x)),
        p = x - bridge.left
      d(ink, x, y, 1, 13)
      if (p % 13) {
        d('#6d3945', x, y, 1, 10)
        d(p % 13 < 4 ? '#c57351' : '#9f514b', x, y, 1, 6)
        d(peach, x, y, 1, 2)
        if (p % 13 === 4) d(ink, x, y + 3, 2, 2)
      }
      d(ink, x, y - 34, 1, 5)
      d(x % 5 ? rose : peach, x, y - 33, 1, 2)
      d('#a75c50', x, y + 11, 1, 2)
      if (p % 26 === 0) {
        d(ink, x - 1, y - 35, 4, 46)
        d(rose, x, y - 34, 2, 34)
        d(peach, x - 2, y - 35, 6, 3)
        d(peach, x - 2, y + 6, 5, 3)
      }
    }
    for (const x of [bridge.left, bridge.right]) b.post(x, R(bridge.surface(x)), 55)
  }
  return layer
}
export function stone() {
  const layers = chunkWindow(paint)
  return (ctx, x, y, W, H) => {
    for (const cell of layers(x, y, x + W, y + H)) {
      if (cell.value) ctx.drawImage(cell.value, cell.x, cell.y)
    }
  }
}
