import { halo } from '../scenery/light.js'
import { batch } from '../life/grist.js'
import { hull } from '../../lands/kit/behind/marks.js'

// A return visit, in any order and at either time of day. Nobody has to
// be away from a shop for the crew on the water to have supper.
export const guest = 'quay-supper'
export function tableSet(g) {
  return g.finds.has(batch) && g.finds.has('silver-run') && g.finds.has('wick-fire')
}
export function invitation(g) {
  if (g.finds.has(guest)) return 'They left me the last slice. Even the gulls.'
  if (tableSet(g)) return 'Supper under the bridge. Look for our lights.'
  if (g.finds.has('silver-run')) return 'A window in the water. No house on the wharf.'
  if (g.finds.has('wick-fire')) return 'There’s bread for the fleet when it comes home.'
  return 'One for the miller. One for the post.'
}

const { sin, cos, round, abs } = Math
const navy = '#28213d',
  wine = '#713953',
  flame = '#ffd181',
  amber = '#d57852',
  pine = '#4e8092'

function crew(b, x, y, side, t, cap) {
  const { d, disk, line } = b
  const v = y + round(sin(t) * 0.64)
  const shirt = cap ? wine : pine
  d(navy, x - 5, y - 1, 11, 10)
  d(shirt, x - 3, y, 7, 7)
  d('#b16961', x - 3, y, 6, 1)
  disk(navy, x, v - 5, 5)
  disk('#e4a367', x + side, v - 5, 3, 4)
  d(navy, x + side * 2, v - 6, 1, 2)
  d(navy, x - 4, v - 10, 9, 3)
  if (cap) {
    disk('#aa4d46', x, v - 10, 5, 3)
    d(amber, x - 5, v - 10, 11, 2)
    d(flame, x - 3, v - 12, 3)
  } else {
    disk(navy, x - 2, v - 9, 4)
    disk(wine, x - 4 * side, v - 8, 3)
    d(pine, x - 3, v - 10, 8, 2)
  }
  // The deckhands lift their cups a little apart, then lower them.
  const lift = Math.max(0, sin(t * 0.7)) ** 3
  const u = x + side * (7 - 2 * lift)
  line(shirt, x + side * 2, y + 1, u, y + 3 - 6 * lift, 2)
  d(amber, u - 1, y - 6 * lift, 4, 4)
  d(flame, u - 1, y - 6 * lift, 4)
}

export function supper(b, t, night) {
  const { ctx, d, line, disk } = b
  ctx.save()
  ctx.translate(1654 + round(2 * sin(t * 0.5)), 224 + round(sin(t * 1.1)))
  const glint = night ? '#ffe193' : '#ffc371'
  for (let i = 1; i < 8; i++) {
    const u = sin(t + i * 2) * 4
    d('#211e3d80', u - 56 + i * 3, i, 110 - i * 6)
    for (const x of [-38, 32]) d('#e59a617d', x + u - i * 0.6, i, i + 1)
  }
  for (const x of [-49, 47]) {
    d(navy, x, -54, 2, 47)
    disk(amber, x, -55, 2)
  }
  for (let x = -48; x <= 46; x++) {
    const y = round(-45 - (x * x) / 240)
    d(navy, x, y)
    if ((x + 40) % 20 === 0) {
      const sway = sin(t + x) * 1.2
      line(navy, x, y, x + sway, y + 5)
      disk(wine, x + sway, y + 7, 4, 5)
      disk(amber, x + sway, y + 7, 3, 4)
      d(glint, x + sway - 1, y + 4, 3, 7)
      halo(ctx, x + sway, y + 7, 18, flame)
    }
  }
  crew(b, -16, -19, 1, t, true)
  crew(b, 16, -19, -1, t + 0.48, false)
  d(navy, -10, -17, 21, 7)
  disk(amber, 1, -19, 6, 3)
  for (let i = -2; i <= 4; i += 3) line(flame, i, -21, i - 1, -19)
  d('#ffd3a0', -9, -17, 20)
  d(wine, -8, -16, 18, 6)
  for (let i = -6; i <= 7; i += 4) d('#c86e55', i, -16, 2, 5)
  // A covered pot sits on the stern. Thin wisps escape the lid.
  disk(navy, 33, -14, 7, 6)
  d('#9b665b', 26, -20, 14, 2)
  d(navy, 31, -23, 4, 3)
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.42 + i / 3) % 1
    d('#ffdbb065', 31 + sin(f * 6 + t) * 2, -23 - 12 * f, 1 + f * 3)
  }
  hull(b, navy, [
    [-65, -15],
    [-44, -11],
    [48, -11],
    [67, -18],
    [53, -1],
    [42, 1],
    [-46, 1],
  ])
  hull(b, '#74445c', [
    [-61, -13],
    [-44, -10],
    [49, -10],
    [62, -14],
    [50, -5],
    [-50, -5],
  ])
  d('#b36d55', -46, -10, 95)
  for (let x = -41; x <= 42; x += 10) d(amber, x, -8, 2)
  for (const s of [-1, 1]) line('#db885a', s * 46, -11, s * 62, -14)
  // Sparks follow the steam in the sheltered space below the bridge.
  for (let j = 0; j < 6; j++) {
    const a = t * 0.64 + j * 2.4
    const u = cos(a * 1.7) * 16 + sin(a * 0.55) * 32
    const v = -61 + sin(a * 1.4) * 13
    d(glint, u, v, 1 + abs(sin(t * 6 + j)) * 2, 2)
    halo(ctx, u, v, 10, glint)
  }
  ctx.restore()
}
