import { cream, ink, peach, rose } from '../../art/brush.js'
import { sites } from './west-sites.js'
import { clearings } from './west/clearings.js'
import { scenes } from './scenes.js'

function prints({ d, disk }, f, x, y, found) {
  if (f.layer === 'land') {
    for (let i = -6; i <= 5; i++) {
      const u = x + i * 6
      disk('#323349', u, f.ground(u) - 7, 8, 11 + (i % 3))
      disk('#976054', u, f.ground(u) - 10, 7, 6 + (i % 2))
    }
    return
  }
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 14,
      v = f.ground(u) - (i % 2 ? 12 : 9)
    for (const k of [-3, 1]) {
      d(ink, u - 4, v + k, 8, 3)
      d(ink, u - 5, v + k + 1, 2)
      d(found ? cream : peach, u - 3, v + k, 5)
      d(found ? peach : rose, u - 3, v + k + 1, 2)
    }
  }
}

// A panel of ochre in the lee of the ridge. The animal's antlers and
// the fresh prints have the same split tips.
function hart({ d, line, disk }, f, x, y, found) {
  if (f.layer === 'land') {
    for (let i = -41; i <= 41; i++) {
      const u = x + i,
        top = y - 61 + Math.floor((i * i) / 36) + Math.round(Math.sin(i / 5) * 3),
        h = f.ground(u) - top
      d(ink, u, top, 1, h + 3)
      d(i < 16 ? '#473452' : '#332d4c', u, top + 2, 1, h - 3)
      d(i < 11 ? '#765066' : '#5b3f5c', u, top + 3, 1, 4 + Math.abs(i % 9))
      d('#51795e', u, top + 1, 1, 3 + Math.round(Math.sin(i * 0.5) * 2))
      if (i % 4) d('#9fc67b', u, top + 1)
    }
    const v = y - 23
    const pigment = '#f0996b'
    line(pigment, x - 15, v - 8, x + 10, v - 6, 6)
    line(peach, x - 15, v - 8, x + 10, v - 6)
    line(pigment, x - 15, v - 5, x - 21, v - 11, 2)
    disk(pigment, x - 9, v - 5, 6, 4)
    for (let i = -2; i <= 1; i++) d(cream, x + i * 5, v - 5, 2)
    line(pigment, x + 9, v - 3, x + 16, v - 17, 4)
    line(pigment, x + 17, v - 17, x + 23, v - 15, 3)
    d(cream, x + 18, v - 16)
    for (const side of [-1, 1]) {
      line(pigment, x + 11 * side, v - 3, x + 18 * side, v + 9, 2)
      line(pigment, x + 9 * side, v - 3, x + 7 * side, v + 9, 2)
      line(peach, x + 16, v - 16, x + 16 + side * 7, v - 24, 2)
      line(peach, x + 16 + side * 4, v - 20, x + 16 + side * 4, v - 24)
    }
    return
  }
  const pull = found ? Math.min(1, f.age('pine-hart') * 2) : 0
  for (let i = -4; i <= 4; i++) {
    const a = x + i * 6
    const length = 29 + ((i * i * 3) % 13)
    const h = length - pull * (length - 2 - Math.abs(i))
    for (let j = 0; j < h; j += 4) {
      const u = a + Math.round(2 * Math.sin(i + j / 4)),
        z = y - 58 + Math.round(i * i * 0.8) + j
      d(ink, u - 3, z, 6, 6)
      d(j % 8 ? '#356059' : '#457562', u - 3, z - 1, 6, 4)
      d('#89bd75', u - 2, z - 2, 3)
    }
  }
  if (pull === 1) {
    for (let i = 0; i < 5; i++) {
      const a = x + Math.sin(f.t * 0.8 + i * 3) * 35,
        h = y - 61 - i * 4 + Math.cos(f.t * 1.3 + i) * 9
      disk('#eab65936', a, h, 4)
      d(cream, a, h, 2, 2)
    }
  }
}

const discoveries = scenes(sites, {
  'pine-tracks': { draw: prints, radius: 47 },
  'pine-hart': { draw: hart, radius: 42 },
})

export function paint(b, f) {
  clearings(b, f)
  discoveries(b, f)
}
