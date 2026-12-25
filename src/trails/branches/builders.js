import { floorAt } from '../atlas.js'
import { ink, peach, rose } from '../../art/brush.js'

const R = Math.round
// Sample the entire footprint, including the downhill edge.
export function upright({ d, floor }, x, top, r, light = rose, shade = '#693749') {
  for (let i = -r; i <= r; i++) {
    const y = floor(x + i)
    d(i === -r || i > r - 2 ? ink : i === 1 - r ? light : shade, x + i, top, 1, y - top)
  }
  d(ink, x - r - 1, top, 2 * r + 3, 4)
  d(light, x - r, top + 1, 2 * r + 1)
}

export function beam({ d }, x, y, w, c = rose) {
  d(ink, x, y, w, 6)
  d(c, x + 1, y + 1, w - 2, 2)
  d(peach, x + 2, y + 1, 4)
  d(peach, x + w - 6, y + 1, 4)
}

// Leave the ladder itself clear on either bank.
export function anchors(route) {
  return route.map(({ x }, i) => (i === 0 ? x - 21 : i === route.length - 1 ? x + 21 : x))
}

// The rope walk sits on living trunks. Roots taper into each bank instead
// of ending on a straight cut across a slope.
function trunk({ d, line, floor, rnd, left, right }, x) {
  const r = 8 + R(5 * rnd())
  for (let j = -r - 14; j <= r + 14; j++) {
    const u = x + j,
      root = floorAt(u),
      edge = Math.abs(j) - r
    const top = edge > 0 ? Math.max(floor(u), root - R((15 - edge) ** 1.45)) : floor(u)
    d(edge >= 0 || j > r / 2 ? ink : j < -r + 3 ? '#915153' : '#4c2b40', u, top, 1, root - top)
    if (edge < 0) {
      for (let v = top + R(rnd() * 41); v < root - 24; v += 53 + R(rnd() * 64))
        d(j < 0 ? '#713948' : '#372237', u, v, 1, 8 + R(14 * rnd()))
    }
  }
  for (const side of [-1, 1]) {
    const u = x + side * 31
    // The last trees have no deck to hold on their far side.
    if (u < left || u > right) continue
    line(ink, x, floor(x) + 56, u, floor(u) + 8, 6)
    line('#794250', x, floor(x) + 56, u, floor(u) + 8, 2)
  }
}

// Frost-split outcrops carry the alpine turf. Offset the long facets so
// successive spurs have different silhouettes and a few deep gaps.
function spur({ d, floor, rnd, left, right }, x) {
  // Leave windows of sky between the spurs. At road level the two end
  // columns must leave the vine and the knotted rope in silhouette.
  const west = 7 + R(10 * rnd()),
    east = 7 + R(9 * rnd())
  const slope = 6 + R(7 * rnd()),
    slant = rnd() * 0.62 - 0.41
  for (let j = -west - 14; j <= east + 14; j++) {
    const u = x + j,
      ground = floorAt(u),
      top = floor(u)
    const width = j < 0 ? x - left : right - x
    if (Math.min(x - left, right - x) < 24 && Math.abs(j) > 13) continue
    const edge = Math.max(0, -j - west, j - east, Math.abs(j) - width + 10)
    const shelf = Math.floor(edge / 5)
    const v = top + shelf * 48 + edge * slope + R(4 * rnd())
    if (v >= ground) continue
    d(ink, u, v, 1, ground - v)
    // Each fracture offsets the lit face of the stone beneath it.
    let y = top + 9
    for (let i = 0; y < ground; i++) {
      const cut = floor(x) + 55 + i * 69 + R(19 * Math.sin(i + x) + j * slant)
      const face = Math.sin(u * 0.18 + i) + Math.sin(u * 0.076)
      const shade = face > 1 ? '#505c80' : face > 0 ? '#3f486c' : '#262b4d'
      const start = Math.max(y, v)
      const end = Math.min(cut, ground - 3)
      if (end > start) {
        d(shade, u, start, 1, end - start)
        if (y > v && rnd() < 0.7) d('#677690', u, y)
      }
      y = cut + 2
    }
    if (shelf) d('#acccdb', u, v, 1, Math.min(3, ground - v))
  }
}

function viaduct({ d, floor }, a, x) {
  for (let u = a; u < x; u++) {
    const t = (u - a) / (x - a)
    const y = floor(u)
    // Spring a single curve between the capitals, independent of the deck.
    const chord = floor(a) + t * (floor(x) - floor(a))
    const h = Math.max(20, R(chord + 132 - 76 * Math.sqrt(4 * t * (1 - t))) - y)
    d(ink, u, y, 1, h)
    d('#392c48', u, y + 9, 1, h - 13)
    const first = Math.floor((y + 13) / 9) * 9
    for (let v = first; v < y + h - 7; v += 9) {
      if ((u + v) % 19) d('#51314b', u, v, 1, Math.min(8, y + h - 7 - v))
    }
    if (u % 10) d('#a25b60', u, y + h - 6, 1, 3)
  }
}

// The belfry spans the lake and the millrace. The two interior footings
// stand on bare rock either side of the entrance, west of the old aqueduct.
function belfryBridge(b, banks) {
  const { d, floor, rnd } = b
  const piers = b.route[0].key === 'bell-tower:0' ? [banks[0], 2415, 2679, banks.at(-1)] : banks
  for (let i = 1; i < piers.length; i++) viaduct(b, piers[i - 1], piers[i])
  for (const x of piers) {
    const top = floor(x),
      base = floorAt(x)
    const foot = 33 + R(rnd() * 31)
    // Taper the buttresses into the slope under each pier.
    for (let j = -17; j <= 17; j++) {
      const u = x + j,
        ground = floorAt(u),
        edge = Math.max(0, Math.abs(j) - 7)
      const start = edge ? ground - R(foot * (1 - edge / 11)) : floor(u)
      d(ink, u, start, 1, ground - start)
      d(j <= -5 ? '#69415a' : j < 3 ? '#392c48' : '#211e38', u, start + 1, 1, ground - start - 3)
      if (edge) d(j < 0 ? '#a86664' : '#57344c', u, start, 1, 2)
      if (edge && j % 4 === 0) d(ink, u, start + 1, 1, ground - start - 1)
    }
    for (let y = top + 27; y < base - foot; y += 14 + R(13 * rnd())) {
      d('#211e38', x - 7, y, 15)
      d('#a86664', x - 6, y + 1, 2 + R(rnd() * 4))
      if (rnd() < 0.45) d('#211e38', x - 3 + R(rnd() * 6), y, 1, 8)
    }
    beam(b, x - 12, top + 110, 25, '#a86664')
  }
}

function railBridge(b, piers) {
  const { d, floor, line } = b
  const light = '#83789d',
    shade = '#323551'
  for (const [i, x] of piers.entries()) {
    if (i) {
      const a = piers[i - 1]
      for (const [u, v] of [
        [a, x],
        [x, a],
      ]) {
        line(ink, u - 2, floor(u) + 93, v - 2, floor(v) + 6, 6)
        line('#786b90', u - 1, floor(u) + 93, v - 1, floor(v) + 6, 2)
      }
    }
    for (let j = -12; j <= 12; j++) {
      const deck = floor(x + j),
        ground = floorAt(x + j)
      if (Math.abs(j) <= 7) {
        const c = Math.abs(j) >= 6 ? ink : j <= -3 ? light : j < 4 ? shade : '#221d38'
        d(c, x + j, deck, 1, ground - deck)
      }
      d(ink, x + j, ground - 13, 1, 13)
      d(shade, x + j, ground - 11, 1, 5)
      if (j < 0) d(light, x + j, ground - 12, 1, 2)
    }
    beam(b, x - 10, floor(x) + 20, 21, light)
    for (let v = floor(x) + 28; v < floorAt(x) - 56; v += 36) {
      line('#635b7d', x - 4, v, x + 3, v + 17, 2)
      line('#635b7d', x + 3, v + 17, x - 4, v + 36, 2)
    }
  }
}

export function supports(b) {
  const piers = anchors(b.route)
  if (b.style === 'star-rail') return railBridge(b, piers)
  if (b.style === 'pine-crown') return piers.forEach((x) => trunk(b, x))
  if (b.style === 'sky-garden') return piers.forEach((x) => spur(b, x))
  belfryBridge(b, piers)
}

// The water stays level under a sloping deck. Sink each pile into the
// streambed, with an exposed length determined by the clearance above it.
export function pool(b) {
  const { d, floor, route, left, right, rnd, live } = b
  const stone = b.style === 'mirror-grotto'
  const water = Math.max(...route.map((p) => p.y)) + 17
  const bed = (x) => water + R(57 + 6 * Math.sin(x * 0.037) + 3 * Math.sin(x * 0.12))
  for (let u = left; u <= right; u++) {
    const h = bed(u) - water
    d('#193554', u, water, 1, h)
    d('#295974', u, water, 1, R(h * 0.61))
    d('#377885', u, water, 1, 7)
    d('#6ea8b9', u, water)
    if (rnd() < 0.13) d('#47758a', u, water + 7 + rnd() * 31, 3 + rnd() * 9)
  }
  const start = left + 20
  const count = stone ? 8 : 12
  for (let i = 0; i <= count; i++) {
    const x = start + R((i * (right - start - 20)) / count)
    if (stone && i) {
      const a = start + R(((i - 1) * (right - start - 20)) / count)
      for (let u = a; u < x; u++) {
        const f = (u - a) / (x - a)
        const h = R((water - floor(u) - 14) * (1 - Math.sqrt(4 * f * (1 - f))))
        d('#253750', u, floor(u) + 13, 1, h + 3)
        d('#3c617e', u, floor(u) + 13 + h, 1, 2)
      }
    }
    for (let j = -6; j <= 6; j++) {
      const u = x + j,
        top = floor(u)
      d(ink, u, top, 1, bed(u) - top)
      const color = stone ? (j < -2 ? '#3c617e' : '#253750') : j < -2 ? '#925456' : '#4f3449'
      d(Math.abs(j) >= 5 ? ink : color, u, top, 1, water - top)
      d('#203652', u, water, 1, bed(u) - water - 8)
    }
    // The cave walls close over the end posts, so the water laps only the open ones.
    if (i % count === 0) continue
    live(x, water, 26, ({ d }, t) => {
      for (let j = 0; j < 3; j++)
        d(j ? '#4b8e9a' : '#9de4db', x - 10 + 5 * Math.sin(t + j + x), water + j * 4, 17 - j * 3)
    })
  }
  return water
}
