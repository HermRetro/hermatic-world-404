import { floorAt } from '../atlas.js'
import { ink, peach, rose, cream } from '../brush.js'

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

export function lamp({ d, disk }, x, y, n, color = peach) {
  d(ink, x, y, 1, n)
  d(ink, x - 4, y + n, 9, 10)
  d(color, x - 3, y + n + 1, 7, 7)
  d(cream, x - 2, y + n + 2, 3, 4)
  d('#754155', x - 5, y + n - 1, 11, 2)
  disk(color + '24', x, y + n + 4, 11)
}

// The walking surface follows a curve. Each pier meets that curve at its own
// cap, and flares at the foot without painting over the mainland trail.
export function supports(b) {
  const { d, line, disk, route, style, floor } = b
  const wood = style === 'pine-crown',
    rail = style === 'star-rail',
    garden = style === 'sky-garden'
  const shade = wood ? '#4c2b40' : rail ? '#323551' : garden ? '#414064' : '#553049'
  const light = wood ? '#985054' : rail ? '#83789d' : garden ? '#827897' : '#b35d5a'
  const r = wood ? 12 : rail ? 7 : 16
  const piers = route.map(({ x }, i) => (i === 0 ? x - 21 : i === route.length - 1 ? x + 21 : x))
  for (const [i, x] of piers.entries()) {
    const y = floor(x),
      base = floorAt(x)
    if (i) {
      const a = piers[i - 1]
      if (wood || rail) {
        for (const [u, v] of [
          [a, x],
          [x, a],
        ]) {
          line(ink, u - 2, floor(u) + 93, v - 2, floor(v) + 6, 6)
          line(light, u - 1, floor(u) + 93, v - 1, floor(v) + 6, 2)
        }
        if (rail) {
          for (let j = a; j < x; j++) {
            const t = (j - a) / (x - a)
            const y = R(floor(a) * (1 - t) + floor(x) * t + 116 + 125 * t * (1 - t))
            d(ink, j, y, 1, 3)
            d('#826586', j, y)
            if (j === R((a + x) / 2)) lamp(b, j, y, 12, i % 2 ? '#7ce5ca' : peach)
          }
        }
      } else {
        for (let j = a; j < x; j++) {
          const t = (j - a) / (x - a)
          const h = R(78 - 54 * Math.sqrt(4 * t * (1 - t)))
          d(ink, j, floor(j), 1, h)
          d(j % 12 ? shade : ink, j, floor(j) + 9, 1, h - 13)
          d(light, j, floor(j) + h - 5, 1, 2)
        }
      }
    }
    for (let j = -r - 4; j <= r + 4; j++) {
      const deck = floor(x + j),
        ground = floorAt(x + j)
      const edge = Math.abs(j) > r
      const c = j <= -r + 1 || j >= r - 2 ? ink : j <= -r + 4 ? light : j < r / 2 ? shade : '#221d38'
      if (!edge) d(c, x + j, deck, 1, ground - deck)
      if (!rail && !wood && !edge) {
        for (let v = y + 28; v < ground - 15; v += 16) {
          d(ink, x + j, v, 1, 2)
          if (j < 3) d(light, x + j, v + 2)
        }
      }
      d(ink, x + j, ground - 13, 1, 13)
      d(shade, x + j, ground - 11, 1, 5)
      if (j < 0) d(light, x + j, ground - 12, 1, 2)
    }
    const side = i % 2 ? -1 : 1
    for (let v = y + 26; v < base - 31; v += wood ? 97 : 80) {
      beam(b, x - r - 3, v, r * 2 + 7, light)
      if (wood && v + 66 < base) {
        // Strips of bark and little shelves of bracket fungi.
        d('#754153', x - 5, v + 12, 2, 28 + i * 2)
        d(ink, x + 3, v + 25, 1, 24)
        if ((v - y) % 3)
          for (let j = 0; j < 3; j++) {
            const u = x + side * (r - 2 + (j % 2) * 4),
              a = v + 18 + j * 8
            disk('#542b40', u, a, 7 - j, 3)
            disk('#ab5450', u, a - 1, 6 - j, 2)
            d(peach, u - 4 + j, a - 2, 8 - 2 * j)
          }
      }
      if (rail && v + 61 < base) {
        // A riveted web runs down the centre of each iron stanchion.
        for (let j = 0; j < 3; j++) {
          const u = x + (j % 2 ? 3 : -4)
          line('#766889', u, v + 7 + j * 17, 2 * x - u - 1, v + 24 + j * 17, 2)
          d('#cbc3cb', u, v + 7 + j * 17, 2, 2)
        }
      }
      if (garden && v + 75 < base && i > 0 && i < piers.length - 1) {
        for (let j = 0; j < 17; j++) {
          const u = x + side * R(r * Math.cos(j * 0.15)),
            a = v + 6 + j * 4
          disk('#28505c', u, a, 6, 4)
          disk('#518572', u - 2, a, 4, 2)
          if (j % 5 === 2) d('#e498a4', u + 3, a, 3, 3)
        }
      }
      if (!wood && !rail && v + 38 < Math.min(floorAt(x - 4), floorAt(x + 4)) - 13) {
        d(ink, x - 4, v + 15, 9, 23)
        d('#342641', x - 3, v + 16, 7, 20)
        d(i % 3 ? '#9b575c' : peach, x - 2, v + 17, 2, 16)
      }
    }
  }
}

// A cap, uniform, boots and one hand on the brim.
export function attendant(b, x, coat, id) {
  const { d, disk, floor, live } = b
  const y = floor(x)
  for (const dx of [-5, 3]) {
    d(ink, x + dx, y - 11, 4, floor(x + dx) - y + 11)
    d('#7a4b58', x + dx - 1, floor(x + dx) - 3, 5, 2)
  }
  d(ink, x - 8, y - 23, 17, 16)
  d(coat, x - 7, y - 22, 14, 13)
  d(peach, x - 7, y - 12, 14, 2)
  d(cream, x, y - 21, 1, 9)
  disk(ink, x, y - 28, 8, 8)
  d('#d68362', x - 6, y - 31, 12, 8)
  d(peach, x - 6, y - 30, 9, 6)
  d(cream, x - 7, y - 25, 10, 4)
  d(ink, x - 9, y - 38, 17, 8)
  d(coat, x - 8, y - 37, 15, 5)
  d(peach, x - 10, y - 33, 17, 2)
  d(cream, x - 3, y - 36, 3, 3)
  live(x, y - 20, 25, ({ d, line }, t, done) => {
    for (const dx of [-5, 0]) d(ink, x + dx, y - 29, 2, Math.sin(t * 2.9) > 0.96 ? 1 : 3)
    const hand = y - (done.has(id) ? 30 + R(Math.sin(t * 4) * 2) : 14)
    line(ink, x + 6, y - 20, x + 10, hand, 5)
    line(coat, x + 7, y - 19, x + 11, hand, 3)
    d(peach, x + 10, hand - 1, 4, 4)
  })
}
