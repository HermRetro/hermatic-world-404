import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
const { round, abs, sin, cos, PI, min } = Math

// The road covers the bottom of these drawings. Place every stone, reed
// and snow lip on the sampled ground even when one end drops a full storey.
function drift(b, c, g, a, z, h, snow = false) {
  const face = snow ? c.stone : blend(c.stone, c.recess, 0.5)
  for (let x = a; x <= z; x++) {
    const u = (x - a) / (z - a),
      y = g(x)
    const v = round(h * sin(u * PI) ** 1.6 * (0.84 + 0.2 * cos(x * 0.091)) + sin(0.28 * x))
    if (v < 1) continue
    b.d(face, x, y - v, 1, v + 1)
    b.d(snow ? c.drift : c.edge, x, y - v, 1, min(v, round(2 + v * 0.43)))
    if (snow) b.d(c.snow, x, y - v, 1, min(v, round(2 + v * 0.16)))
    if (v > 7 && sin(x * 8) > 0.52) b.d(c.recess, x, y - 3, 1, 3)
  }
}
export function stones(b, c, g, x, n, step) {
  for (let j = 0; j < n; j++) {
    const u = x + j * step,
      w = round(abs(step) * 0.54),
      y = g(u)
    const h = round(((11 + 4 * cos(u * 7)) * (n - j)) / n) + 2
    hull(b, c.mortar, [
      [u - w - 2, y + 6],
      [u - w + 1, y - h + 2],
      [u + 2, y - h - 2],
      [u + w, y - h + 3],
      [u + w + 2, y + 6],
    ])
    hull(b, j % 3 ? c.recess : c.stone, [
      [u - w, y + 4],
      [u - w + 2, y - h + 3],
      [u + 1, y - h],
      [u + w - 2, y - h + 5],
      [u + w, y + 5],
    ])
    b.line(c.stone, u - w + 1, y - h + 3, u + 1, y - h)
  }
}
function grass(b, c, g, start, width, h, marsh = false) {
  const leaf = blend(c.pine, c.recess, 0.29)
  const gold = blend(c.sage, c.wood, 0.35)
  const light = blend(marsh ? c.sage : gold, c.stone, 0.25)
  for (let i = 0; i < width; i += 2) {
    const x = start + i,
      y = g(x)
    const k = round(h * (0.58 + 0.27 * sin(x * 7.1) + 0.15 * sin(x * 0.41)) * sin((PI * i) / width))
    const dx = round((sin(x * 3) + 0.18) * k * 0.32)
    b.line(c.mortar, x, y + 2, x + dx, y - k, 3)
    b.line(marsh ? leaf : c.shade, x + 1, y, x + dx + 1, y - k, 2)
    if (i % 6 === 2) b.line(light, x + dx + 1, y - k, x + dx * 0.75, y - k * 0.78)
    if (k > 19 && i % 8 === 0) b.d(marsh ? c.wood : c.grain, x + dx, y - k - 3, 2, 5)
  }
}
export function fern(b, c, g, x, size) {
  const dark = blend(c.ink, c.pine, 0.46)
  const mid = blend(c.recess, c.pine, 0.71)
  const light = blend(c.sage, c.pine, 0.64)
  for (let i = 0; i < 6; i++) {
    const dx = round((i - 2.5) * size * 0.47)
    const y = g(x),
      end = y - size * (0.45 + 0.5 * sin(1 + i * 0.88) + 0.22 * cos(x + i))
    hull(b, dark, [
      [x, y + 2],
      [x + dx * 0.5 - 4, end - 4],
      [x + dx, end],
      [x + dx * 0.66 + 4, end + 7],
      [x + 4, y + 2],
    ])
    hull(b, mid, [
      [x, y],
      [x + dx * 0.55 - 2, end - 2],
      [x + dx, end],
      [x + dx * 0.7, end + 4],
    ])
    b.line(light, x + dx * 0.6, end - 2, x + dx, end)
  }
}
function shelf(b, c, g, x, n) {
  for (let i = 0; i < n; i++) {
    const u = x + i * 13,
      y = g(u),
      r = round(6 + 3 * sin(u * 3))
    b.d(c.mortar, u - 3, y - 2 * r, 7, 2 * r + 2)
    b.d(c.wood, u - 2, y - 2 * r, 2, 2 * r)
    b.disk(c.mortar, u, y - 2 * r, r + 2, r * 0.59)
    b.disk(c.pine, u, y - 2 * r - 1, r, r * 0.5)
    b.d(c.sage, u - r * 0.65, y - 2 * r - 3, r)
  }
}
export function coral(b, c, g, x, h) {
  const tone = blend(c.sage, c.steel, 0.62)
  for (let i = 0; i < 9; i++) {
    const y = g(x + i * 3)
    const a = x + i * 3
    for (let k = 0; k < h * (0.66 + sin(i * 2.63) * 0.34); k++) {
      const u = a + round((4 * sin(i + k * 0.25) * k) / h)
      b.d(c.recess, u - 1, y - k, 4, 2)
      b.d(i % 3 ? c.pine : tone, u, y - k, 1, 1)
    }
  }
}
// Torn fore-edges fan into the verge. The same binding is visible
// between the gatherings of the larger books up the road.
function paper(b, c, g, x, dir, n) {
  for (let j = 0; j < n; j++) {
    const u = x + j * dir * 7,
      y = g(u),
      h = round((n - j) * 4.3)
    const z = u + dir * (18 - j)
    hull(b, c.mortar, [
      [u, y + 4],
      [u - dir * 6, y - h],
      [z, y - h * 0.54],
      [z + dir * 2, y + 10],
    ])
    b.line(j % 2 ? c.stone : c.shade, u - dir * 4, y - h + 2, z, y - h * 0.54 + 1, 3)
    b.line(c.edge, u - dir * 5, y - h + 1, z, y - h * 0.54)
  }
}
// Damp clumps hang from joints in the shade. A broken edge and short
// fronds keep them distinct from the long, climbable ropes.
function moss(b, c, x, y, w, h) {
  const dark = blend(c.pine, c.ink, 0.58)
  const mid = blend(c.pine, c.recess, 0.32)
  const tip = blend(c.sage, c.pine, 0.51)
  for (let i = 0; i < w; i++) {
    const depth = round(
      sin((PI * i) / w) * (h * (0.31 + 0.16 * sin(i * 0.41) + 0.14 * cos(i * 0.77)) + 3 * sin(i * 2)),
    )
    const top = y - 3 - round(2 * sin(i * 0.32) + sin(i * 2.1))
    const length = Math.max(1, y + depth - top)
    b.d(dark, x + i, top, 1, length + 3)
    b.d(mid, x + i, top, 1, length)
    if (i % 6 < 4) b.d(tip, x + i, top, 1, min(3, length))
    if (i % 8 === 2 && depth > 3) {
      b.d(dark, x + i, y + depth, 2, 7)
      b.d(mid, x + i - 1, y + depth + 5, 3, 4)
    }
  }
}

export function verge(b, c, p, g) {
  const rock = (x, n, w) => stones(b, c, g, x, n, w)
  const sedge = (x, w, h) => grass(b, c, g, x, w, h, true)
  const blades = (x, w, h) => grass(b, c, g, x, w, h)
  const leaves = (x, h) => fern(b, c, g, x, h)
  switch (p.plan) {
    case 'lodge':
      leaves(121, 24)
      leaves(149, 15)
      rock(-106, 3, 14)
      break
    case 'charcoal':
      moss(b, c, -120, -118, 42, 34)
      leaves(-108, 23)
      rock(99, 6, 15)
      leaves(156, 11)
      break
    case 'kiln':
      rock(-45, 3, -13)
      blades(128, 51, 15)
      blades(-86, 34, 22)
      break
    case 'garden':
      blades(-142, 88, 35)
      blades(77, 76, 22)
      break
    case 'wool':
      blades(-174, 96, 27)
      blades(114, 62, 21)
      break
    case 'chimney':
      drift(b, c, g, -160, -40, 32, true)
      drift(b, c, g, 72, 186, 20, true)
      break
    case 'moon':
      drift(b, c, g, -197, -70, 22, true)
      drift(b, c, g, 91, 189, 42, true)
      break
    case 'fishtrap':
      sedge(-176, 127, 53)
      sedge(91, 65, 27)
      break
    case 'reed':
      moss(b, c, 111, -85, 28, 29)
      sedge(98, 92, 57)
      sedge(-166, 57, 32)
      break
    case 'silk':
      moss(b, c, -142, -118, 55, 39)
      moss(b, c, 104, -118, 32, 20)
      leaves(123, 38)
      leaves(152, 18)
      shelf(b, c, g, -149, 3)
      break
    case 'mycelium':
      shelf(b, c, g, -96, 5)
      leaves(69, 18)
      shelf(b, c, g, 85, 2)
      break
    case 'bazaar':
      shelf(b, c, g, 95, 4)
      leaves(-108, 15)
      break
    case 'seed':
      leaves(122, 23)
      shelf(b, c, g, 138, 2)
      rock(-115, 4, -12)
      break
    case 'pit':
      shelf(b, c, g, -143, 3)
      leaves(98, 32)
      leaves(123, 13)
      break
    case 'steam':
      leaves(108, 20)
      rock(-109, 4, -16)
      sedge(-119, 43, 20)
      break
    case 'barrel':
      sedge(-166, 61, 35)
      rock(114, 4, 14)
      break
    case 'keel':
      coral(b, c, g, -184, 38)
      coral(b, c, g, 134, 57)
      rock(127, 4, 13)
      break
    case 'belfry':
      moss(b, c, -102, -155, 38, 54)
      coral(b, c, g, -119, 40)
      coral(b, c, g, 98, 26)
      rock(124, 4, 14)
      break
    case 'cistern':
      coral(b, c, g, 110, 32)
      rock(-106, 4, -15)
      break
    case 'archive':
      rock(-96, 6, -14)
      rock(95, 4, 19)
      blades(118, 53, 15)
      break
    case 'mosaic':
      moss(b, c, -133, -171, 41, 58)
      moss(b, c, 103, -69, 29, 24)
      rock(-112, 5, -15)
      rock(128, 4, 15)
      break
    case 'orbit':
      rock(129, 6, 13)
      rock(-129, 3, -15)
      break
    case 'tower':
      rock(-83, 6, -19)
      rock(68, 3, 15)
      blades(-148, 52, 21)
      break
    case 'scrim':
      rock(95, 5, 16)
      blades(-150, 47, 25)
      break
    case 'pilot':
      blades(111, 67, 19)
      rock(-123, 5, -13)
      break
    case 'terrarium':
      drift(b, c, g, -195, -77, 25)
      drift(b, c, g, 74, 171, 15)
      break
    case 'glassworks':
      drift(b, c, g, 92, 191, 32)
      rock(-121, 4, -14)
      break
    case 'assay':
      rock(-84, 7, -15)
      rock(159, 3, 12)
      break
    case 'fold':
      paper(b, c, g, 97, 1, 7)
      break
    case 'binding':
      paper(b, c, g, -109, -1, 8)
      break
    case 'stacks':
      paper(b, c, g, -87, -1, 6)
      paper(b, c, g, 80, 1, 4)
      break
    case 'rubber':
      paper(b, c, g, 75, 1, 8)
      break
    case 'well':
      rock(-89, 4, -13)
      sedge(90, 66, 19)
      break
    case 'pump':
      rock(132, 4, 16)
      break
    case 'pond':
      sedge(-119, 48, 14)
      break
    case 'dye':
      sedge(109, 42, 18)
      break
    case 'sail':
      blades(-135, 53, 12)
      break
    case 'gantry':
      blades(-120, 42, 13)
      break
    case 'ticket':
      rock(128, 3, 12)
      break
    case 'diner':
      blades(137, 49, 14)
      break
  }
}
