import { limb } from '../../lands/kit/behind/marks.js'
import { drift, speck } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'

const { abs, max, min, round, sin } = Math
const ink = '#101327'
const colours = new WeakMap()

// Warm split cedar in the light, cool heartwood on the sheltered face.
// The same cut runs up the trunk, along a limb and out into its twigs.
export function cedar(p) {
  let c = colours.get(p)
  if (c) return c
  const pick = (day, moon) => (p.night ? moon : day)
  const wood = blend(p.near, pick('#633445', '#2a2b4a'), 0.46)
  const autumn = p.id === 'ember'
  const moss = blend(p.mid, pick(autumn ? '#a05039' : '#456f4d', '#245376'), 0.74)
  c = {
    shade: blend(ink, wood, 0.39),
    wood,
    grain: blend(wood, pick('#b16f54', '#5177a1'), 0.36),
    cut: blend(wood, p.rim, 0.42),
    deep: blend(p.near, moss, 0.29),
    pine: blend(p.near, moss, 0.67),
    moss,
    tips: blend(moss, p.rim, 0.37),
  }
  colours.set(p, c)
  return c
}

export const spine = (i) => round(18 * drift(i / 150, 17) + 6 * drift(i / 51, 4) - 14)

// Horizontal cuts through the trunk. The slabs of bark narrow, split and
// rejoin independently of the outline. Keep the roots on the same grain.
export function heartwood(d, p, x, y, w, i) {
  const c = cedar(p)
  const a = x - w,
    z = x + w
  const slit = (n) => drift(i * 0.026, n, 81)
  const rough = drift(i * 0.137, 8, 4)
  d(ink, a - 1, y, w * 2 + 3)
  d(c.shade, a + 2, y, w * 2 - 3)
  const u = round(w * (0.45 + slit(2) * 0.7))
  d(c.wood, z - u, y, u)
  for (let j = 0; j < 5; j++) {
    const v = slit(j + 21)
    const q = round(a + w * (0.08 + j * 0.34 + 0.46 * slit(j + 34)))
    const r = rough + 2 * v
    if (r > 1.03) d(j < 3 ? ink : c.shade, q, y, 1 + round(2.5 * v))
    if (v > 0.44) d(j < 3 ? c.wood : c.grain, q - 2, y, r > 1.8 ? 2 : 1)
    if (v > 0.73 && j > 2) d(c.cut, q - 1, y)
  }
  d(c.grain, z - round(2 + slit(3) * w * 0.24), y, 2 + round(slit(3) * w * 0.2))
  if (slit(11) > 0.37) d(c.cut, z - 1, y, rough > 0.51 ? 2 : 1)
}

// A little side shoot with fans of needles. Each spray returns to a
// woody stem. Shorter needles catch the light above the long dark ones.
function spray(b, c, x, y, side, size) {
  const { d, line, rnd } = b
  for (let j = -size; j <= size; j++) {
    const a = x + side * j
    const h = (1 - (j / size) ** 2) * size
    const v = round(y + 0.24 * j - h * 0.39)
    const tooth = rnd() * 4
    line(ink, a, v, a + side * (1 + tooth), v + h * 0.85 + tooth)
    d(c.deep, a, v - 1, 1, 1 + h * 0.68 + tooth * 0.4)
    d(c.pine, a, v - 1, 1, 1 + h * 0.42)
    if (rnd() < 0.7) d(c.moss, a, v - 2, 2, 1 + tooth * 0.56)
    if (rnd() < 0.19) d(c.tips, a, v - 2, 2)
  }
}

export function sprig(b, c, x, y, side, scale) {
  const u = (t) => x + t * side * scale
  const v = (t) => y + t * scale
  const fall = speck(x, y) * 19
  const twig = [
    [x, y, 4 * scale],
    [u(8), v(14), 3 * scale],
    [u(22), v(14 + fall * 0.67), 2 * scale],
    [u(39), v(9 + fall), 1],
  ]
  limb(b, ink, twig, 1)
  limb(b, c.wood, twig)
  b.line(ink, u(16), v(14 + fall * 0.5), u(26), v(24 + fall), 2)
  for (const [a, z, r] of [
    [36, 9 + fall, 13],
    [24, 24 + fall, 11],
    [24, 15 + fall * 0.6, 10],
    [13, 13, 9],
  ])
    spray(b, c, u(a), v(z), side, round(r * scale))
}

// Paint uninterrupted wood right up to the contact line. Thickness can
// change at a fork, but the lit edge is always the actual floor contour.
export function bark(b, p, left, right, top, depth, seed, from = left, to = right) {
  const { d } = b
  const c = cedar(p)
  for (let x = left; x <= right; x++) {
    const y = top(x)
    const h = max(5, round(depth(x) + 3 * drift(x * 0.18, seed) - 1))
    const cleft = drift(x * 0.045, seed, 9)
    const stripes = drift(x * 0.091, seed, 57)
    const split = round(h * (0.21 + cleft * 0.27))
    d(ink, x, y, 1, h)
    d(c.shade, x, y + 1, 1, h - 3)
    d(c.wood, x, y + 1, 1, round(h * (0.38 + stripes * 0.32)))
    if (h > 11) {
      d(c.grain, x, y + 2, 1, max(1, split - 2))
      d(c.shade, x, y + split, 1, 1 + stripes * 1.4)
      if (cleft > 0.36) d(ink, x, y + round(h * (0.63 + stripes * 0.14)))
      if (stripes > 0.6) d(c.cut, x, y + split - 1)
      if (h > 16) {
        const flake = drift(x * 0.19, seed, 82)
        if (flake > 0.51) d(c.wood, x, y + split + 3, 1, 1 + 1.6 * flake)
        if (cleft > 0.63 && flake > 0.39) d(c.grain, x, y + split + 3)
        if (stripes > 0.52) d(ink, x, y + h - 4 - round(2 * cleft))
      }
    }
    if (x < from || x > to) continue
    const mat = drift(x * 0.074, seed, 3)
    const specks = speck(x, seed, 4)
    const moss = min(h - 2, round(2 + mat * 3 + specks))
    d(c.deep, x, y, 1, moss + 1)
    d(c.moss, x, y, 1, moss)
    d(c.tips, x, y, 1, min(moss, 2 + specks * 2))
    d(p.rim, x, y, 1, specks > 0.32 ? 2 : 1)
    if (mat > 0.75 && h > 10) {
      d(c.pine, x, y + moss, 1, round(1 + specks * 4))
      if (specks > 0.66) d(c.moss, x, y + moss, 1, 2)
    }
    if (stripes > 0.7 && specks < 0.8) d(p.light, x, y)
    if (mat > 0.63 && specks > 0.46) {
      const h = round((mat - 0.63) * 10 * specks)
      d(c.tips, x, y - h, 1, h)
      d(p.rim, x, y - h)
    }
  }
}

function knot(b, c, x, y, side, r) {
  for (let i = -3 * r; i < 3 * r; i++) {
    const u = abs(i) / r
    const h = round((1 - min(1, u / 3)) ** 2 * (r + 4))
    b.d(c.shade, x + i, y + h, 1, 2)
    if (u < 2.6) b.d(c.grain, x + i, y - h, 1, 2)
  }
  b.disk(ink, x, y, r + 2, r * 0.63 + 2)
  b.disk(c.grain, x, y - 1, r, r * 0.63)
  b.disk(c.cut, x, y - 2, r - 1, r * 0.47)
  b.disk(c.wood, x - side, y - 1, r * 0.75, r * 0.43)
  b.disk(ink, x - side * 2, y - 1, r * 0.43, r * 0.28)
}

// A crook turns up at the outer limit of the long walk. Smaller shoots
// and old pruning scars mark the loaded side, well below the player's feet.
function tip(b, c, x, y, side) {
  const twig = [
    [x - side * 22, y + 6, 5],
    [x - side * 2, y + 4, 4],
    [x + side * 11, y - 8, 3],
    [x + side * 13, y - 18, 2],
    [x + side * 25, y - 27, 1],
  ]
  limb(b, ink, twig, 2)
  limb(b, c.wood, twig)
  b.line(c.grain, x, y + 2, x + 10 * side, y - 10, 2)
  b.line(ink, x + side * 10, y - 9, x + side * 34, y - 11, 2)
  spray(b, c, x + 30 * side, y - 11, side, 11)
  spray(b, c, x + 22 * side, y - 26, side, 13)
  spray(b, c, x + 12 * side, y - 22, side, 9)
}

export function pineLimb(b, p, r, shelf) {
  const { bottom, lookout } = r
  const long = shelf === lookout.resting
  const y = round(shelf.top - r.cap.top)
  const a = (long ? min(shelf.left, lookout.left) : shelf.left) - bottom.x
  const z = (long ? max(shelf.right, lookout.right) : shelf.right) - bottom.x
  const root = spine(y + 21)
  const c = cedar(p)
  const left = min(a, root),
    right = max(z, root)
  const top = (x) => {
    if (long) return round(lookout.surface(x + bottom.x) - r.cap.top)
    const gap = max(0, a - x, x - z)
    return y + round(gap * (0.24 + (0.2 * gap) / max(1, a - root, root - z)))
  }
  const depth = (x) => {
    const distance = abs(x - root)
    const length = max(1, x < root ? root - left : right - root)
    const u = min(1, distance / length)
    const thick = min(29, 7 + max(right - root, root - left) * 0.13)
    const bulge = drift(x / 36, y, 23) * 5 - 2
    const crook = long ? 5 * sin(distance * 0.031 + 1) * sin(Math.PI * u) : 0
    return 5 + thick * (1 - u) + crook + bulge * (1 - u) + 8 * max(0, 1 - distance / 50) ** 2
  }
  if (long) {
    const side = lookout.side
    const end = lookout.end - bottom.x
    for (const [at, scale] of [
      [112, 0.49],
      [234, 1.12],
      [255, 0.62],
      [412, 0.79],
    ]) {
      const x = side * at
      sprig(b, c, x, top(x) + depth(x) - 7, side, scale)
    }
    tip(b, c, end, top(end), side)
  }
  for (const x of [a, z]) {
    const dir = Math.sign(x - root)
    if (abs(x - root) < 53 || abs(x - root) > 155) continue
    const u = x - dir * 23
    const v = top(u) + depth(u) - 6
    if (speck(y, dir, 7) > 0.53) sprig(b, c, u, v, dir, 0.48 + speck(y, 9) * 0.25)
  }
  bark(b, p, left, right, top, depth, y, a, z)
  if (shelf.wide) {
    // The underside curls down into a branch collar. Let the grain turn
    // with it instead of crossing the trunk as a straight black seam.
    const w = round(11 + (18 * y) / r.height)
    for (const dir of [-1, 1]) {
      const sweep = [
        [root + dir * w * 0.5, y + 49, 2],
        [root + dir * w * 0.73, y + 35, 6],
        [root + dir * (w + 9), y + 24, 7],
        [root + dir * (w + 21), y + 20, 5],
        [root + dir * (w + 51), y + 12, 1],
      ]
      limb(b, c.shade, sweep)
      limb(
        b,
        dir > 0 ? c.grain : c.wood,
        sweep.map(([a, v, r]) => [a, v - 2, r * 0.46]),
      )
    }
  }
  if (long) {
    for (const [at, r] of [
      [83, 6],
      [229, 4],
    ]) {
      const x = at * lookout.side
      knot(b, c, x, top(x) + round(depth(x) * 0.48), lookout.side, r)
    }
  }
}
