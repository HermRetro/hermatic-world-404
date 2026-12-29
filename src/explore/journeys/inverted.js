import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { hull } from '../../lands/kit/behind/marks.js'

export const returnLight = 'return-light'

// The missing roof sketched at the far end of the district casts its
// inverted counterpart back on Ceiling Road. Never include these in
// ordinary gravity, even directly beneath the sleeping quarter.
export function hangHouses(site) {
  const r = site.ceiling
  const homes = [
    [701, 796, -183],
    [829, 901, -136],
    [934, 1018, -88],
    [1055, 1191, -42],
    [770, 1020, 5],
  ]
  r.roofs = homes.map(([a, z, y], i) => {
    const points = [
      [site.left + a, y],
      [site.left + z, y],
    ]
    const w = contour(points, { id: 'upturned-' + i, site, inverted: true, trail: r.deck.trail })
    r.geometry.push(contour(points.map(([x, v]) => [x, -v])))
    return w
  })
  // The eastern hill is the underside of the station clock. A second
  // sequence climbs west, winding back above the first line of roofs.
  r.square = [
    [1452, 1542, -307],
    [1335, 1413, -256],
    [1426, 1507, -206],
    [1279, 1394, -157],
    [1180, 1294, -111],
  ].map(([a, z, y], i) => {
    const points = [
      [site.left + a, y],
      [site.left + z, y],
    ]
    r.geometry.push(contour(points.map(([x, v]) => [x, -v])))
    return contour(points, { id: 'return-' + i, site, inverted: true, trail: r.deck.trail })
  })
  r.walks = [r.deck, ...r.roofs, ...r.square]
}

export function ceilingSave(site, save, x) {
  if (!site?.ceiling || !Array.isArray(save.finds) || !save.finds.includes(site.town.gate)) return
  return site.ceiling.walks.slice(1).find((w) => w.id === save.foot && x >= w.left && x <= w.right)
}

export function rooftops(b, c, g, site, t) {
  const ceiling = site.ceiling
  if (!ceiling || !g.finds.has(site.town.gate)) return
  const { d, disk } = b
  for (const [i, w] of ceiling.square.entries()) {
    const a = w.left,
      x = (w.left + w.right) / 2,
      y = w.top
    const on = g.finds.has(returnLight)
    const base = ceiling.deck.surface(x)
    d(c.dark, x - 17, base - 14, 34, y - base + 10)
    d(c.iron, x - 15, base - 14, 3, y - base)
    for (let v = y - 28; v > base + 4; v -= 33) {
      for (const u of [x - 10, x + 3]) {
        d(c.ink, u, v, 10, 16)
        d(on ? c.grain : c.iron, u + 2, v + 1, 6, 11)
        d(c.ink, u, v + 6, 9, 2)
      }
    }
    if (i === 2) {
      disk(c.ink, x, y - 47, 41)
      disk(c.grain, x, y - 47, 38)
      disk(c.shade, x, y - 47, 35)
      for (let k = 0; k < 12; k++) {
        const theta = (k * Math.PI) / 6
        disk(c.cloth, x + 30 * Math.cos(theta), y - 47 + 30 * Math.sin(theta), 2)
      }
      for (const rate of [0.24, 0.02])
        b.line(c.light, x, y - 47, x + 22 * Math.sin(rate * t), y - 47 + 22 * Math.cos(rate * t), 2)
    }
    b.line(c.iron, a, y - 4, x, y - 30, 4)
    b.line(c.iron, w.right - 3, y - 4, x, y - 30, 4)
    d(c.ink, a, y - 7, w.right - a, 9)
    d(c.rim, a, y - 1, w.right - a, 2)
  }
  for (const [i, w] of ceiling.roofs.entries()) {
    const { left: a, right: z, top: y } = w
    const x = (a + z) / 2
    const rise = y - ceiling.deck.surface(x)
    const h = Math.min(57, rise - 13)
    const r = i === 4 ? 52 : 25
    d(c.ink, x - 5, y - rise - 23, 11, rise + 19)
    d(c.shade, x - 2, y - rise - 23, 4, rise + 19)
    d(c.dark, x - r, y - h, 2 * r, h - 7)
    for (let u = x - r + 8; u < x + r - 6; u += 14) {
      d(c.iron, u - 1, y - h + 2, 11, 14)
      d(i !== 4 || g.finds.has(returnLight) ? c.grain : c.dark, u, y - h + 3, 8, 10)
      d(c.ink, u + 4, y - h + 3, 1, 10)
    }
    hull(b, c.shade, [
      [a, y - 2],
      [x - r, y - 15],
      [x + r, y - 15],
      [z, y - 2],
    ])
    d(c.ink, a, y - 6, z - a, 8)
    d(c.rim, a, y - 1, z - a, 2)
    for (let j = 0; j < 9; j++) {
      const u = a + ((j * 137) % (z - a)),
        p = (j * 0.39 + t * 0.44) % 1
      disk(c.ice + '99', u, y - p * rise, 1)
    }
  }
}
