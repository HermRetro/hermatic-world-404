import { halo } from '../scenery/light.js'
const { sin, cos, round, abs } = Math

const outcrops = new Set(['quartz', 'ice', 'basalt', 'reed'])
const suspended = new Set(['film', 'static', 'block', 'mist'])

// A ridge of rock can carry a long shelf on one or two narrow ribs.
// Keep the light on the fracture at the top, away from the path below.
function rib(b, c, w, x, r, t) {
  const { d, line } = b
  const basalt = w.skin === 'basalt'
  const ice = w.skin === 'ice'
  const end = w.bearing(x)
  const height = end - w.surface(x)
  const radius = Math.min(r, round(6 + height * 0.035))
  const phase = x * 0.083
  const tilt = sin(phase) * 0.44
  for (let u = -r; u <= r; u++) {
    const a = x + u
    const y = round(w.surface(a))
    const v = w.bearing(a)
    const f = abs(u) / r
    const arch = (1 - f) ** 2
    const shoulder = 6 + round(r * (basalt ? 0.73 : 1.15) * arch + u * tilt * (1 - f))
    const column = abs(u) <= radius
    const h = Math.min(v - y, column ? height + abs(u) * 2 : shoulder)
    if (h < 3) continue
    d(c.ink, a, y + 2, 1, h - 2)
    if (h > 6) {
      const side = u < -radius * 0.53 ? c.iron : u < radius * 0.4 ? c.dark : c.ink
      d(side, a, y + 3, 1, h - (column ? 3 : 5))
      const fracture = Math.min(h - 2, shoulder + (column ? round((radius - abs(u)) * 1.6) : 0))
      d(basalt ? (u < 0 ? c.iron : c.dark) : u < tilt * r ? c.steel : c.iron, a, y + 2, 1, fracture - 2)
      if (ice && fracture > 11) d(c.ice, a, y + 4, 1, round((fracture - 5) * 0.38))
    }
  }
  if (height < 65) return
  if (basalt) {
    for (let i = 24; i < height - 12; i += 39) {
      const y = w.surface(x) + i
      line(c.ink, x - radius, y, x + 3, y + 4, 2)
      line(c.iron, x - radius, y + 2, x - 4, y + 4)
    }
  } else {
    // A bead of meltwater, or a travelling reflection in a crystal vein.
    const y = round(w.surface(x))
    const f = (t * (ice ? 0.6 : 0.23) + abs(sin(phase))) % 1
    if (ice) {
      const u = x + (tilt > 0 ? -1 : 1) * (radius + 4)
      const v = w.surface(u) + 8 + r * (1 - (radius + 4) / r) ** 2
      d(c.ice, u, v + f * f * Math.max(0, w.bearing(u) - v - 3), 2, 3)
    } else {
      const v = y + 13 + f * (height - 25)
      d(c.steel, x - radius + 2, v, 1, 5)
      d(c.ice, x - radius + 2, v + 1)
    }
  }
}

function outcrop(b, c, w, t) {
  const { left, right, skin } = w
  const reed = skin === 'reed'
  const span = right - left
  const count = Math.max(1, round(span / (reed ? 99 : 154)))
  const pitch = span / count
  for (let i = 0; i < count; i++) {
    const x = round(left + (i + 0.5 + sin(left * 0.09 + i * 3) * 0.08) * pitch)
    const r = Math.min(54, Math.floor(pitch * 0.41), x - left, right - x)
    if (!reed) {
      rib(b, c, w, x, r, t)
      continue
    }
    const y = round(w.surface(x))
    const height = w.bearing(x) - y
    for (let k = -2; k <= 2; k++) {
      const u = x + k * Math.min(7, r / 2)
      const v = x + k * 2
      b.line(c.ink, u - 1, w.surface(u) + 2, v - 1, w.bearing(v) - 4, 4)
      b.line(k % 2 ? c.pine : c.wood, u, w.surface(u) + 3, v, w.bearing(v) - 2, 2)
    }
    if (height > 25) {
      for (const side of [-1, 1]) {
        const tip = x + side * 21
        b.line(c.pine, x, y + 22, tip, y + 9, 3)
        b.line(c.sage, x, y + 22, tip, y + 9)
      }
      b.d(c.shade, x - 10, y + 18, 22, 6)
      b.d(c.rope, x - 9, y + 19, 20, 2)
    }
  }
}

// The trail edge follows the very same samples as collision. Draw the
// material down, away from the feet, even when the trail changes grade.
export function formation(b, c, w, t) {
  const { d, disk } = b
  const { left, right, skin } = w
  if (!outcrops.has(skin) && !suspended.has(skin)) return false
  const depth = w.fascia ?? Infinity
  const frozen = skin === 'ice'
  const dark = skin === 'basalt'
  if (outcrops.has(skin) && !w.site.town.houses.some((p) => p.street === w)) outcrop(b, c, w, t)
  if (skin === 'mist') {
    for (let x = left + 12; x < right - 5; x += 19) {
      const r = Math.min(17 + 4 * sin(x), x - left, right - x)
      const y = w.surface(x)
      disk(c.iron, x, y + 3, r, Math.min(depth - 4, 10 + sin(x + t) * 4))
      disk(c.steel, x, y + 3, r, Math.min(depth - 4, 6))
      if (depth > 38) d(c.ice, x - 7, y + 17 + ((t * 15 + x) % 20), 1, 3)
    }
  }
  for (let x = left; x <= right; x++) {
    const y = round(w.surface(x)),
      i = x - left
    if (skin === 'film') {
      const hole = i % 8 < 4
      const height = Math.min(depth, 17)
      d(c.ink, x, y, 1, height)
      if (hole && height >= 6) {
        d(c.grain, x, y + 3, 1, 2)
        if (height > 10) d(c.grain, x, y + height - 4, 1, 2)
      }
      if (height >= 12 && i % 18 < 16)
        d((i + round(t * 16)) % 97 < 20 ? c.steel : c.iron, x, y + 6, 1, 6)
    } else if (skin === 'static' || skin === 'block') {
      const j = skin === 'block' ? 19 : 31
      const h = Math.min(
        depth - 3,
        skin === 'block' ? 20 : 6 + round(5 * sin(Math.floor(i / 8) * 7 + t)),
      )
      d(c.ink, x, y, 1, h + 3)
      if (i % j > 1) d(i % j < 4 || i % j > j - 4 ? c.steel : c.iron, x, y + 1, 1, h)
      if (skin === 'block') d(c.steel, x, y + h - 2)
      else if (depth >= 22 && i % 27 < 8) d(c.ice, x, y + 15 + sin(t * 2 + Math.floor(i / 27)) * 6)
    } else if (skin === 'reed') {
      d(c.ink, x, y, 1, Math.min(depth, 11))
      d(i % 7 === 0 ? c.wood : c.sage, x, y, 1, Math.min(depth - 2, 8))
      if (i % 27 < 5) d(c.rope, x, y, 1, Math.min(depth - 1, 12))
    } else if (skin === 'mist') d(c.ice, x, y, 1, 5)
    else {
      const h = Math.min(
        depth - 1,
        dark
          ? 10 + round(3 * cos(Math.floor(x / 13) * 7))
          : frozen
            ? 9 + round((8 + 6 * sin(x * 0.084)) * (0.5 + 0.5 * cos(i * 0.33)) ** 6)
            : 10 + round(6 * abs(((i + 8) % 31) / 15.5 - 1)),
      )
      d(c.ink, x, y, 1, h + 1)
      d(dark ? (i % 19 < 2 ? c.dark : c.iron) : frozen ? c.ice : c.steel, x, y, 1, h)
      if (!dark && h >= 6 && i % 31 < 18) d(c.iron, x, y + h - 3, 1, 3)
      if (h > 7 && !dark && (x + round(t * 9)) % 103 < 6) d(c.ice, x, y + 3, 1, h - 6)
    }
    d(c.ink, x, y - 1)
    d(c.rim, x, y, 1, 2)
  }
  return true
}

// Tiny silhouettes use the same palette as the thing that made them.
// Rows are nine pixels wide. One bit is one doubled pixel on the trail.
const silhouettes = {
  blank: [0x014, 0x014, 0x01e, 0x07a, 0x0fe, 0x1f8, 0x0fe],
  frames: [0x1ff, 0x101, 0x111, 0x139, 0x1fd, 0x139, 0x145, 0x1ff],
  deadair: [0x038, 0x07c, 0x0fe, 0x1ff, 0x000, 0x092, 0x124],
  sleeper: [0x01c, 0x030, 0x070, 0x0e0, 0x0e0, 0x0f1, 0x07e, 0x03c],
  rail: [0x1f8, 0x0fc, 0x1fb, 0x185, 0x19e, 0x0fc, 0x1f8],
  frost: [0x06c, 0x112, 0x002, 0x07e, 0x080, 0x0fe, 0x001, 0x00e],
  thumbnail: [0x040, 0x0a0, 0x1d4, 0x0aa, 0x155, 0x1ff, 0x0fe],
  canopy: [0x00e, 0x01e, 0x036, 0x07e, 0x058, 0x0f0, 0x0c0, 0x100],
  cloud: [0x030, 0x078, 0x0f0, 0x0fe, 0x03c, 0x038, 0x060, 0x040],
  'moonlit-heights': [0x010, 0x038, 0x07c, 0x0ee, 0x1ff, 0x0fe, 0x07c, 0x038],
  observatory: [0x010, 0x054, 0x038, 0x0c6, 0x183, 0x0c6, 0x038, 0x054, 0x010],
  edge: [0x018, 0x03c, 0x03c, 0x03c, 0x024, 0x024, 0x066, 0x0c3],
  unfinished: [0x003, 0x006, 0x00c, 0x018, 0x030, 0x060, 0x0c0, 0x100],
  samehill: [0x046, 0x0fd, 0x155, 0x155, 0x155, 0x155, 0x17e, 0x0c4],
  marsh: [0x002, 0x006, 0x01c, 0x03c, 0x0f0, 0x0b0, 0x0f0, 0x060],
  'twilight-ruins': [0x010, 0x038, 0x06c, 0x0c6, 0x193, 0x0c6, 0x06c, 0x038, 0x010],
  'crystal-caverns': [0x010, 0x038, 0x07c, 0x054, 0x054, 0x054, 0x07c, 0x038, 0x010],
  waterworks: [0x07c, 0x0fe, 0x1c7, 0x183, 0x183, 0x1c7, 0x0fe, 0x07c],
  undercroft: [0x01f, 0x01f, 0x011, 0x011, 0x017, 0x077, 0x0f0, 0x060],
  mines: [0x03c, 0x07e, 0x0ff, 0x1e7, 0x1e7, 0x0fe, 0x078],
  still: [0x038, 0x0c6, 0x111, 0x145, 0x111, 0x0c6, 0x038],
  root: [0x018, 0x03c, 0x07e, 0x046, 0x07e, 0x062, 0x07e, 0x03c, 0x018],
  overflow: [0x038, 0x010, 0x038, 0x044, 0x054, 0x06c, 0x07c, 0x038],
  underside: [0x1ff, 0x0aa, 0x07c, 0x038, 0x010, 0x000, 0x010],
  rainwell: [0x010, 0x010, 0x038, 0x038, 0x07c, 0x074, 0x07c, 0x038],
  shore: [0x003, 0x007, 0x01f, 0x03e, 0x07c, 0x0f0, 0x1c0, 0x180],
  coast: [0x1ff, 0x0ff, 0x07f, 0x03e, 0x01c, 0x018, 0x030, 0x040],
  ember: [0x010, 0x038, 0x054, 0x0aa, 0x054, 0x0aa, 0x054, 0x038],
  glass: [0x0fe, 0x044, 0x038, 0x010, 0x038, 0x054, 0x07c, 0x0fe],
  silent: [0x0ff, 0x081, 0x1bd, 0x181, 0x1ad, 0x1ad, 0x181, 0x0ff],
  basin: [0x003, 0x00e, 0x01f, 0x07c, 0x0f6, 0x1dc, 0x1f0, 0x0e0],
}
export function keepsake(b, c, town, t) {
  const { d } = b
  const w = town.device.bridge
  const x = town.left + town.extension.prize[0],
    y = round(w.surface(x))
  const v = y - 24 + round(2 * sin(t * 2))
  halo(b.ctx, x, v + 7, 24, c.light)
  const rows = silhouettes[w.site.id]
  for (const outline of [1, 0])
    for (const [i, row] of rows.entries()) {
      for (let j = 0; j < 9; j++) {
        if (!(row & (256 >> j))) continue
        const color = i < 2 ? c.cloth : i + j < 9 ? c.light : c.grain
        d(
          outline ? c.ink : color,
          x - 9 + j * 2 - outline,
          v + i * 2 - outline,
          2 + 2 * outline,
          2 + 2 * outline,
        )
      }
    }
  d(c.light, x + 11, v - 4, 1, 5)
  d(c.light, x + 9, v - 2, 5)
}
