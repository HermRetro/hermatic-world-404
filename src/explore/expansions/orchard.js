import { woodcut } from '../scenery/woodcut.js'
import { blend } from '../scenery/palettes.js'
const { round, sin, cos } = Math
const stamps = new WeakMap()

// Both trees grow out of the banks. The floors are the tops of side limbs.
// The rope loads the fork of each tree and never carries a trunk.
function trees(s, c) {
  const { left, base, decks } = s.town
  const cut = woodcut(1030, 770, 43102, -365, 574)
  const { d, disk, rnd } = cut.b
  const bark = blend(c.dark, c.pine, 0.26)
  const sun = blend(c.wood, bark, 0.44)
  const deep = blend(c.pine, c.ink, 0.46)
  const leaf = blend(c.pine, c.sage, 0.35)
  const floor = (x) => round(s.floor.surface(left + x) - base)
  const west = [623, 788, -361, 45],
    east = [1210, 1171, -435, -24]
  function centre([root, tip, top, bend], y) {
    const f = Math.min(1, (y - top) / (floor(root) - top))
    return round(tip + (root - tip) * f + bend * sin(f * Math.PI) + 7 * sin(f * 14))
  }
  function branch(tree, y, u, v, r) {
    const x = centre(tree, y)
    for (let pass = 0; pass < 3; pass++)
      for (let i = 0; i <= 65; i++) {
        const q = i / 65
        const a = x + (u - x) * q
        const h = y + (v - y) * q + sin(q * 3.14) * 11
        const k = r * (1 - 0.66 * q)
        if (pass === 0) disk(c.ink, a, h, k + 3)
        if (pass === 1) disk(bark, a, h, k + 1)
        if (pass === 2) disk(sun, a, h - k * 0.54, k * 0.42, 2)
      }
  }
  function crown(x, y, r) {
    for (let j = 0; j < 17; j++) {
      const u = x + cos(j * 2.38) * r * rnd(),
        v = y + sin(j * 2.38) * r * 0.58 * rnd()
      const a = r * (0.19 + rnd() * 0.31)
      disk(deep, u, v, a, a * 0.84)
      disk(c.pine, u, v - 6, a * 0.96, a * 0.71)
      disk(leaf, u - 3, v - a * 0.49, a * 0.78, a * 0.39)
      for (let i = 0; i < 19; i++) {
        const z = u + (rnd() - 0.5) * a * 1.8
        d(i % 4 ? c.pine : leaf, z, v - a * 0.2 - rnd() * a * 0.42, 3 + rnd() * 5, 2 + rnd() * 4)
      }
    }
  }
  function trunk(tree) {
    const [root, , top] = tree
    const base = floor(root)
    for (let y = top; y <= base + 63; y++) {
      const f = Math.min(1, (y - top) / (base - top))
      const x = centre(tree, y)
      const r = round(10 + 14 * f + 29 * f ** 12)
      d(c.ink, x - r - 2, y, 2 * r + 4)
      d(bark, x - r + 1, y, 2 * r - 2)
      d(sun, x - r + 3, y, round(r * 0.35))
      for (let k = -2; k < 4; k++) {
        const u = x + round((r * k) / 4 + sin(0.06 * y + k * 3) * 3)
        d(k === -2 ? c.shade : c.dark, u, y, k + 4)
        if (sin(y * 0.064 + k) > 0) d(k === -2 ? sun : c.ink, u, y, 2)
      }
    }
  }
  branch(west, -21, 505, -87, 17)
  branch(west, -67, 655, -126, 13)
  branch(west, -102, 852, -166, 18)
  branch(west, -158, 727, -212, 12)
  branch(west, -221, 841, -262, 11)
  branch(east, -181, 1137, -282, 14)
  branch(east, -236, 1220, -326, 14)
  branch(east, -307, 1061, -372, 16)
  branch(west, -308, 675, -347, 11)
  branch(east, -346, 1267, -406, 11)
  trunk(west)
  trunk(east)
  crown(687, -356, 58)
  crown(793, -374, 81)
  crown(1261, -424, 64)
  crown(1172, -450, 55)
  for (const w of decks) {
    if (w.secret || w.skin !== 'root') continue
    for (let x = w.left + 9; x < w.right - 9; x += 16) {
      const v = round(w.surface(x) - base)
      if (rnd() > 0.56) disk(deep, x - left, v + 15, 10, 7)
      if (rnd() > 0.69) for (let i = 0; i < 4; i++) d(c.pine, x - left + i * 2, v + 9, 1, 6 + rnd() * 16)
    }
  }
  // The live terrain owns the final silhouette, including both root flares.
  const canvas = cut.finish()
  const ctx = canvas.getContext('2d')
  for (let x = 365; x < 1395; x++) ctx.clearRect(x - 365, floor(x) + 574, 1, 240)
  return canvas
}

export function grove(b, c, s, t) {
  let stamp = stamps.get(c)
  if (!stamp) {
    stamp = trees(s, c)
    stamps.set(c, stamp)
  }
  const { left, base } = s.town
  b.ctx.drawImage(stamp, left + 365, base - 574)
  for (let i = 0; i < 13; i++) {
    const f = (t * 0.065 + i * 0.31) % 1
    const x = left + (i % 2 ? 1140 : 737) + 63 * sin(i * 7) + 16 * sin(f * 12 + i)
    const y = base + (i % 2 ? -418 : -337) + 135 * f
    b.d(i % 3 ? c.sage : c.grain, round(x), round(y), 3, 2)
  }
}

export function limb(b, c, w) {
  const { left, right } = w
  for (let x = left; x <= right; x++) {
    const i = x - left,
      y = round(w.surface(x)),
      u = (x - left) / (right - left)
    const r = round(4 + sin(u * 3.14) * 10 + 2 * sin(i * 0.15))
    b.d(c.ink, x, y - 1, 1, r + 7)
    b.d(c.shade, x, y + 4, 1, r)
    b.d(c.wood, x, y + 5, 1, round(r * 0.24))
    b.d(c.pine, x, y + 1, 1, 3 + round(2 * sin(i * 0.31)))
    b.d(c.rim, x, y, 1, 2)
    if (i % 17 < 3) b.d(c.sage, x, y + 2, 1, 2)
  }
}
