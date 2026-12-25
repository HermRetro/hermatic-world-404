import { still } from '../../kit/paint/decor.js'

// The barrel of the great musical box from the front, the trestles it lies on, and the comb over it.
const ink = '#17101c'
const [dark, face, light, rim, cream] = [
  '#6d3a40', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb',
] // prettier-ignore
export const [wide, radius] = [224, 94]
const tones = ['#5b2f3b', '#6d3a40', '#85494a', '#a35a48', '#bd6d4c', '#d98a52', '#ed965b', '#d98a52', '#b0644a', '#8a4d45', '#6d3a40', '#54303d'] // prettier-ignore

export const body = still(wide + 40, 2 * radius + 4, ({ d }) => {
  const m = radius + 2
  for (let v = -radius; v < radius; v++) {
    // Light falls on it from above: bands along its length, each a little narrower towards its edges.
    const a = Math.acos(Math.max(-1, Math.min(1, -v / radius))) / Math.PI
    const at = a * tones.length
    const n = Math.min(tones.length - 1, Math.floor(at))
    for (let x = 0; x < wide; x += 2) {
      const soft = at - n > 0.72 && (x / 2 + v) & 1 ? 1 : 0
      d(tones[Math.min(tones.length - 1, n + soft)], 20 + x, m + v, 2, 1)
    }
  }
  for (const x of [0, 52, 108, 164, wide - 12]) {
    d(ink, 20 + x - 1, m - radius - 1, 14, 2 * radius + 2)
    for (let v = -radius; v < radius; v++) {
      const a = Math.acos(Math.max(-1, Math.min(1, -v / radius))) / Math.PI
      d(a < 0.2 ? light : a < 0.5 ? cream : a < 0.62 ? rim : a < 0.8 ? face : dark, 20 + x, m + v, 12, 1)
    }
    for (let n = 1; n < 12; n++) d(ink, 20 + x + 5, m - radius * Math.cos((n * Math.PI) / 12), 3, 2)
  }
  // Its axle comes out on both sides.
  for (const x of [0, wide + 20]) {
    d(ink, x, m - 12, 20, 24)
    d(face, x, m - 11, 20, 22)
    d(rim, x, m - 9, 20, 3)
  }
})

export const trestle = still(64, 104, ({ d }) => {
  for (let v = 0; v < 104; v++) {
    const u = 6 + v * 0.19
    for (const side of [-1, 1]) {
      d(ink, 32 + side * u - 6, v, 12, 1)
      d('#4e2d3c', 32 + side * u - 5, v, 10, 1)
      d('#8a4a43', 32 + side * u - 5, v, 4, 1)
      d('#dd9a62', 32 + side * u - 5, v, 1, 1)
    }
  }
  for (const v of [0, 60]) {
    d(ink, 8, v, 48, 13)
    d('#6d3945', 9, v + 1, 46, 11)
    d('#dd9a62', 9, v + 1, 46, 1)
  }
})

/** How far right of the middle the tooth `n` of nineteen sits. */
export const toothAt = (n) => n * 12 - 107
/** From the roof down to the tips of the teeth. */
export const combTall = 64

// Nineteen teeth, the longest on the left, and all of their tips just over the barrel. Six in the middle have been
// taken out for the shaft from the room above.
export const comb = still(232, combTall, ({ d }) => {
  for (let n = 0; n < 19; n++) {
    if (n > 4 && n < 11) continue
    const [x, long] = [116 + toothAt(n) - 5, Math.round(47 - n * 1.7)]
    const top = combTall - long
    // The iron that holds it goes up to the roof.
    d(ink, x - 1, 0, 13, top + 1)
    d('#3a3656', x, 0, 12, top - 1)
    d('#605878', x, top - 13, 12, 12)
    d('#a9a2c0', x, top - 13, 12, 3)
    d(ink, x + 4, top - 8, 3, 3)
    d(ink, x, top - 1, 11, long)
    d('#46506e', x + 1, top - 1, 9, long - 1)
    d('#8a84a6', x + 1, top - 1, 6, long - 1)
    d('#e4f1ea', x + 1, top - 1, 2, long - 1)
    d('#e4f1ea', x + 1, combTall - 3, 9, 1)
  }
})
