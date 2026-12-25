import { decor } from '../../kit/paint/decor.js'

// In the rock under the Laundry lies one like the newt, as long as a street. The house was built on its back.
const [wide, tall] = [640, 84]
const [bone, shade, light] = ['#20394d', '#182c40', '#33566a']

const ridge = (u) => 34 + 10 * Math.sin(u / 95) + 5 * Math.sin(u / 41 + 1)
const lies = decor({
  w: wide,
  h: tall,
  layer: -9,
  paint({ d, disk, line }) {
    // Ribs before the spine, longest behind the shoulder.
    for (let n = 0; n < 19; n++) {
      const u = 150 + n * 15
      const long = 34 * Math.sin(((n + 2) / 22) * Math.PI) + 5
      for (let v = 0; v < long; v++) {
        const x = u + 9 * Math.sin((v / 36) * 2.2)
        d(v % 9 === 8 ? shade : bone, x, ridge(u) + 3 + v, 3, 1)
      }
      d(light, u, ridge(u) + 3, 1, long * 0.6)
    }
    // The spine, every joint of it, smaller and smaller into the tail.
    for (let u = 112; u < wide - 8; u += u < 440 ? 11 : 8) {
      const r = u < 440 ? 5 : Math.max(1, 5 - (u - 440) / 48)
      disk(bone, u, ridge(u), r, r * 0.8)
      d(light, u - r / 2, ridge(u) - r * 0.8, r, 1)
      d(bone, u - 1, ridge(u) - r - 5, 3, 6)
    }
    // Two legs folded under it, four fingers each.
    for (const [u, way] of [
      [158, -1],
      [424, 1],
    ]) {
      const v = ridge(u)
      line(bone, u, v + 4, u + way * 16, v + 24, 5)
      line(bone, u + way * 16, v + 24, u + way * 2, v + 36, 4)
      for (let n = 0; n < 4; n++)
        line(bone, u + way * 2, v + 36, u - way * (8 + n * 3), v + 30 + n * 5, 2)
    }
    // The skull, flat and broad, with a mouth that seems content.
    const v = ridge(80)
    for (let n = -15; n <= 15; n++) {
      const half = 48 * Math.sqrt(1 - (n / 16) ** 2)
      d(bone, 72 - half, v + n, half * 1.8, 1)
    }
    d(light, 50, v - 15, 42, 1)
    disk(shade, 52, v - 5, 8, 6)
    disk('#101d2f', 52, v - 5, 5, 4)
    for (let u = 0; u < 62; u++) {
      const low = v + 6 + 3 * Math.sin((u / 62) * Math.PI)
      d('#101d2f', 28 + u, low, 1, 1)
      if (u % 5 === 2) d(light, 28 + u, low - 2, 2, 2)
    }
  },
})
export const bones = (more = {}) => ({ kind: lies, w: wide, h: tall, free: true, ...more })
