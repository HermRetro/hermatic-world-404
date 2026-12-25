import { ink } from '../../art/brush.js'
import { at } from '../kit/place.js'
import { decor } from '../kit/paint/decor.js'

// A desk lamp as tall as three of her, bent over the place where the pots stand.
const brass = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
function deskLamp(b) {
  const [dark, mid, light, rim] = brass
  const bar = (x, y, X, Y) => {
    b.line(ink, x, y, X, Y, 7)
    b.line(mid, x, y, X, Y, 5)
    b.line(light, x - 1, y, X - 1, Y, 1)
  }
  bar(20, 90, 12, 46)
  bar(12, 46, 52, 14)
  // Its foot.
  b.d(ink, 2, 88, 38, 8)
  b.d(dark, 3, 89, 36, 6)
  b.d(mid, 3, 89, 36, 3)
  b.d(rim, 4, 89, 34, 1)
  for (const [x, y] of [
    [12, 46],
    [52, 14],
  ]) {
    b.disk(ink, x, y, 6)
    b.disk(mid, x, y, 5)
    b.disk(rim, x - 1, y - 1, 2)
  }
  // Its shade, open downwards.
  for (let v = 0; v < 24; v++) {
    const half = 7 + Math.round(v * 0.72)
    const x = 58 + Math.round(v * 0.35)
    b.d(ink, x - half - 1, 12 + v, 2 * half + 2, 1)
    b.d(dark, x - half, 12 + v, 2 * half, 1)
    b.d(mid, x - half, 12 + v, Math.round(half * 1.4), 1)
    b.d(light, x - half + 2, 12 + v, 3, 1)
  }
  b.d(ink, 42, 36, 50, 2)
  b.d('#fff3bb', 45, 36, 43, 2)
  b.disk('#fff3bb', 66, 38, 5)
}

const lamp = decor({
  w: 104,
  h: 96,
  paint: deskLamp,
  light: { x: 14, y: -52, radius: 112, color: 0xffcc87, power: 0.75 },
})

export const furniture = [at(47, 53, { kind: lamp })]
