import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'

// The light belongs to the approach, off the line of the traveller's
// head. On a windy ledge the same two bands wrap a pennant instead.
function pennant(b, c, x, base, height, dir, t, fabric) {
  const { d } = b
  const y = base - height
  d(c.ink, x - 1, y, 3, height + 1)
  d(c.wood, x, y + 1, 1, height - 2)
  d(c.ink, x - 2, y - 1, 5, 4)
  d(c.rope, x - 1, y, 3, 2)
  for (let i = 0; i < 20; i++) {
    const h = 9 - Math.floor(i / 4)
    const v = y + 4 + Math.round((1.7 * Math.sin(t * 2 - i * 0.24) * i) / 20 + i * 0.11)
    d(i === 3 || i === 4 ? c.cloth : fabric, x + dir * (i + 2), v, 1, h)
  }
  for (const j of [4, 7]) d(c.rope, x - 1, base - j, 3)
}

// Saplings and quay posts lean slightly; the glass hangs straight.
function hook(b, c, x, base, h, reach, tone, steel = false) {
  const { d, line } = b
  const y = base - h
  const end = x + reach
  const surface = steel ? c.steel : c.grain
  const lean = steel ? 0 : -Math.sign(reach) * 3
  line(c.ink, x + lean - 2, base, x - 2, y - 2, 5)
  line(steel ? c.iron : c.shade, x + lean - 1, base, x - 1, y - 1, 3)
  line(surface, x + lean - 1, base, x - 1, y)
  line(c.ink, x, y + 9, end, y, 2)
  d(c.ink, Math.min(x, end) - 2, y - 1, Math.abs(reach) + 6, 4)
  d(surface, Math.min(x, end) - 1, y, Math.abs(reach) + 3)
  d(c.ink, end, y, 1, 11)
  const v = y + 15
  d(c.ink, end - 4, v - 6, 9, 13)
  d(c.ink, end - 5, v - 5, 11, 3)
  d(surface, end - 3, v - 5, 7)
  d(c.wood, end - 3, v - 3, 7, 8)
  d(tone, end - 2, v - 3, 5, 7)
  d('#fff6cd', end - 1, v - 2, 2, 4)
  d(c.ink, end - 5, v + 5, 11, 2)
  halo(b.ctx, end, v, c.night ? 23 : 17, tone)
}

export function routeLight(b, c, site, id, ground, t, inside) {
  if (id === 'past' || id === 'sign' || site === 'drowned') return
  const warm = blend(c.light, '#ffbb63', 0.68)
  const lantern = (x, h, reach, tone = warm, steel = false) =>
    hook(b, c, x, ground(x), h, reach, tone, steel)
  switch (site) {
    case 'whispering-pines':
      lantern(-37, 47, 11)
      break
    case 'burrows':
      lantern(-25, 48, 11)
      break
    case 'root':
      lantern(31, 42, -11, c.sage)
      break
    case 'canopy':
      if (!inside) lantern(-41, 38, 10, blend(c.sage, c.light, 0.6))
      break
    case 'frost':
      if (!inside) pennant(b, c, 30, ground(30), 48, 1, t, c.red)
      break
    case 'waterworks':
      lantern(-30, 45, 10, c.ice, true)
      break
    case 'sunset-lake':
      lantern(31, 48, -10, warm, true)
      break
    case 'overflow':
      lantern(-22, 47, 11, c.ice, true)
      break
    case 'silent':
      lantern(34, 53, -11, warm, true)
      break
    case 'harbour':
      lantern(25, 43, -10)
      break
    // The mine has its own lamp. Cloud Pier already has a windsock.
  }
}
