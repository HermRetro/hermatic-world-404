// A balcony and its shop share a working structure. Use the broad wall
// between them to say how the building stands, keeping both doors clear.
import { blend } from '../scenery/palettes.js'
import { brace } from '../life/masonry.js'
const { round, abs, sin, min } = Math
const material = {
  stone: ['mosaic', 'orbit', 'moon', 'belfry', 'glassworks', 'barrel'],
  timber: ['charcoal', 'wool', 'seed', 'assay', 'pit'],
  metal: ['hangar', 'pump', 'winder', 'foundry', 'diner', 'cistern'],
  fibre: ['reed', 'silk'],
  paper: ['press', 'fold', 'binding'],
}
export function siding(b, c, p, r, upper, eave, wall, foot) {
  const { d, line } = b
  const kind = Object.keys(material).find((k) => material[k].includes(p.plan))
  const shade = blend(wall, c.ink, 0.47)
  const face = blend(wall, kind === 'stone' || kind === 'metal' ? c.edge : c.grain, 0.17)
  const highlight = blend(wall, c.edge, 0.34)
  const exposed = kind === 'metal' ? c.iron : c.shade
  const timber = kind === 'timber'
  for (let x = -r; x <= r; x++) {
    const z = foot(x)
    d(c.mortar, x, eave, 1, z - eave + 3)
    if (abs(x) >= r - 2) continue
    d(x > r - 14 || x < -r + 9 ? shade : wall, x, eave, 1, -eave)
    if (z > 0) {
      d((x + r) % 21 < 3 ? c.mortar : c.recess, x, 0, 1, z)
      if (z > 14) d(c.iron, x, 6, 1, 3)
    }
  }
  const a = 3 - r,
    w = 2 * r - 5
  switch (kind) {
    case 'stone':
      for (let j = 0; j * 14 < -eave; j++) {
        const y = eave + j * 14
        d(shade, a, y, w, 2)
        for (let x = a + (j % 2 ? 5 : 22); x < r - 6; x += 36) {
          d(shade, x, y, 2, 14)
          d(face, x + 2, y + 2, min(32, r - 5 - x))
          if (sin(x * 31 + j) > 0.51) d(face, x + 6, y + 7, 3)
        }
      }
      break
    case 'metal':
      for (let x = a + 10; x < r - 8; x += 34) {
        d(shade, x - 2, eave, 5, -eave)
        d(face, x + 1, eave, 1, -eave)
        for (let y = eave + 32; y < 0; y += 42) {
          d(shade, x - 21, y, 34, 2)
          d(highlight, x + 1, y + 4, 2, 2)
        }
      }
      break
    case 'timber':
      for (let y = eave + 4; y < 0; y += 10) {
        d(shade, a, y, w, 2)
        d(face, a + 2, y + 2, w - 5)
        for (let x = a + 11; x < r - 15; x += 27) {
          if (sin(x + y) > 0.2) d(face, x, y + 5, 8 + round(sin(y) * 5))
          if (sin(x - y) < -0.67) d(shade, x - 3, y + 1, 2, 9)
        }
      }
      break
    case 'fibre':
      for (let x = a + 6; x < r - 5; x += 6) {
        d(shade, x, eave, 1, -eave)
        for (let y = eave; y < 0; y += 17) d(face, x + 1, y + (x % 12 === 0 ? 0 : 7), 2, 8)
      }
      break
    case 'paper':
      for (let x = a + 9; x < r - 4; x += 19) {
        d(shade, x, eave, 4, -eave)
        d(face, x, eave, 1, -eave)
        for (let y = eave + 4; y < 0; y += 13) d(face, x - 10, y, 9)
      }
      break
    default:
      for (let x = a + 14; x < r - 5; x += 15) {
        d(shade, x, eave, 2, -eave)
        d(face, x + 2, eave, 1, -eave)
      }
  }
  // Break up the even silhouette with depth beneath the cornice and
  // gallery. Heavy struts only where the gallery actually projects.
  d(c.ink + '72', a, eave + 9, w, 17)
  d(c.ink + '64', a, upper, w, 19)
  for (const side of [-1, 1]) {
    const x = side * (r - 8)
    d(c.ink, x - 5, eave, 11, foot(x) - eave)
    d(exposed, x - 3, eave, 7, foot(x) - eave)
    d(face, x - 3, eave, 2, foot(x) - eave)
    if (timber || ['dye', 'sail', 'pilot'].includes(p.plan)) {
      const edge = side < 0 ? p.balcony.left - p.x : p.balcony.right - p.x
      if (abs(edge) > r + 12) brace(b, c, x, upper + 45, x + side * 24, upper + 6, c.wood, 4)
      line(c.mortar, x, upper - 22, x - side * 25, eave + 12, 6)
      line(c.shade, x + 1, upper - 24, x - side * 25 + 1, eave + 12, 3)
    }
    if (kind === 'stone')
      for (let y = eave + 20; y < 0; y += 23) {
        d(c.mortar, x - 7, y, 15, 21)
        d(face, x - 6, y + 1, 12, 18)
        d(highlight, x - 6, y + 1, 11, 2)
      }
  }
  for (const y of [upper, -73]) {
    d(c.ink, -r - 4, y, 2 * r + 9, 8)
    d(exposed, -r - 2, y + 2, 2 * r + 5, 4)
    d(highlight, -r - 2, y + 1, 2 * r + 5)
  }
}

// Recessed glass, with different lintels and pane proportions. Work
// displayed in the lower bays replaces glazing in those positions.
export function lights(b, c, p, r, upper) {
  const { d, disk } = b
  const plan = p.plan
  const off = p.doors[1].x - p.x
  const across = off < 0 ? 1 : -1
  const glass = blend(c.iron, c.edge, 0.66)
  const warm = blend(c.grain, c.light, c.night ? 0.79 : 0.53)
  function windowAt(x, y, w, h, n, lit, arch = 0) {
    const a = x - round(w / 2)
    const tone = lit ? warm : glass
    const foot = blend(tone, c.recess, 0.4)
    for (let j = 0; j < w; j++) {
      const dy = round(arch * (1 - ((2 * j - w) / w) ** 2)),
        v = y - h - dy
      d(c.ink, a + j, v - 4, 1, h + dy + 6)
      if (j < 3 || j >= w - 3) continue
      d(c.shade, a + j, v - 2, 1, h + dy + 2)
      if (j < 5 || j >= w - 5) continue
      d(foot, a + j, v, 1, h + dy)
      d(tone, a + j, v, 1, h + dy - 8)
      if (j % 11 < 3) d(c.cloth + '2e', a + j, v, 1, h + dy - 8)
    }
    for (let j = 1; j < n; j++) d(c.mortar, a + round((w * j) / n) - 1, y - h - arch, 2, h + arch)
    if (h > 23) d(c.mortar, a + 3, y - h + 8, w - 6, 2)
    d(c.ink, a - 3, y, w + 6, 5)
    d(c.wood, a - 2, y, w + 3, 2)
  }
  function port(x, y, k) {
    disk(c.mortar, x, y, k + 4)
    disk(c.stone, x, y, k + 2)
    disk(c.ink, x, y, k)
    disk(glass, x, y, k - 3)
    disk(c.edge, x - 3, y - 3, round(k / 3))
  }
  const y = upper - 21
  switch (plan) {
    case 'moon':
      windowAt(-59, y, 74, 24, 4, true, 9)
      break
    case 'reed':
      windowAt(54, y, 67, 21, 5, false)
      break
    case 'silk':
      for (let i = 0; i < 3; i++) windowAt(-91 + i * 29, y, 23, 17, 1, i === 1 || c.night, 13)
      break
    case 'pit':
    case 'seed':
      port(across * 63, y - 13, 14)
      if (plan === 'seed') windowAt(83, -25, 33, 21, 2, true, 8)
      else windowAt(62, -133, 29, 29, 2, true, 9)
      break
    case 'mosaic':
    case 'belfry':
    case 'orbit':
      for (let i = 0; i < 2; i++) windowAt(across * (45 + 27 * i), y, 23, 24, 1, i === 0 || c.night, 9)
      break
    case 'winder':
    case 'hangar':
    case 'cistern':
    case 'pump':
      for (let i = 0; i < 2; i++) port(across * (r - 34 - i * 31), y - 11, 11)
      if (plan === 'hangar') windowAt(-70, -23, 41, 33, 2, true)
      break
    case 'diner':
      windowAt(52, y, 75, 22, 3, true, 5)
      break
    case 'dispatch':
      windowAt(-60, y, 54, 27, 3, c.night)
      break
    case 'ticket':
      windowAt(50, y, 71, 25, 4, true, 4)
      break
    case 'assay':
      windowAt(43, y, 43, 25, 3, true)
      break
    case 'dye':
    case 'sail':
    case 'charcoal':
      windowAt(across * 53, y, 47, 27, 3, c.night, 2)
      if (plan !== 'sail') windowAt(-r + 36, -22, 34, 26, 2, true, 6)
      if (plan === 'dye') windowAt(74, -22, 40, 23, 2, false)
      break
    case 'wool':
      windowAt(66, y, 40, 20, 3, true, 6)
      break
    case 'fold':
    case 'binding':
      windowAt(across * 58, y, 46, 26, 2, c.night)
      windowAt(-r + 32, -24, 33, 21, 2, true)
      break
    case 'foundry':
      windowAt(58, y, 48, 20, 4, true)
      break
    case 'barrel':
      port(-53, y - 13, 17)
      break
    case 'pilot':
      windowAt(-52, y, 61, 30, 4, true)
      break
    case 'scrim':
      windowAt(58, y, 38, 25, 2, c.night, 10)
      break
    case 'glassworks':
      windowAt(52, y, 53, 25, 4, true, 10)
      break
    case 'press':
      windowAt(-53, y, 73, 25, 4, true)
      break
    case 'cinema':
      windowAt(-47, y, 42, 17, 3, c.night)
      break
  }
}
