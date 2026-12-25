import { ink, cream } from '../art/brush.js'

// Each seal picks out one detail of its room. When the room wakes up,
// the same little drawing shines through the opening on the way back.
export function emblem(b, kind, x, y, color, lit) {
  const { d, disk, line } = b
  const light = lit ? cream : color
  const shade = lit ? color : '#6b668a'
  disk(ink, x, y, 10)
  switch (kind) {
    case 'tide':
      disk(light, x - 1, y, 7)
      disk(ink, x + 2, y - 2, 6)
      d(shade, x + 1, y - 2, 5)
      d(shade, x + 3, y - 4, 1, 5)
      break
    case 'glade':
      for (const dir of [-1, 1]) {
        disk(shade, x + dir * 5, y - 1, 3, 2)
        d(light, x + dir * 5 - 1, y - 2, 3)
        line(light, x + dir, y - 3, x + dir * 3, y - 6)
      }
      disk(light, x, y + 3, 3, 4)
      d(ink, x - 3, y + 1, 7)
      d(light, x - 1, y - 3, 3, 3)
      break
    case 'spring':
      for (let j = 0; j < 8; j++) {
        const r = Math.floor(j * 0.6)
        d(light, x - r, y - 8 + j, 2 * r + 1)
      }
      disk(light, x, y, 4)
      d(shade, x - 2, y - 1, 1, 3)
      d(shade, x - 6, y + 6, 13)
      d(light, x - 3, y + 7, 7)
      break
    case 'dial':
      for (let i = -2; i <= 2; i++) {
        const a = (i * Math.PI) / 5
        line(
          shade,
          x + 6 * Math.sin(a),
          y + 1 - 6 * Math.cos(a),
          x + 8 * Math.sin(a),
          y + 1 - 8 * Math.cos(a),
        )
      }
      disk(light, x, y + 2, 5)
      d(ink, x - 5, y + 2, 11, 6)
      d(light, x - 8, y + 3, 17)
      d(shade, x - 4, y + 5, 9)
      break
    case 'prism':
      for (let j = -7; j <= 7; j++) {
        const r = Math.min(5, 7 - Math.abs(j))
        d(shade, x - r, y + j, 2 * r + 1)
        d(light, x - r, y + j, r + 1)
      }
      line(ink, x - 4, y - 2, x + 3, y + 3)
      d(cream, x - 2, y - 4, 2)
      break
    case 'den':
      for (const dir of [-1, 1]) {
        line(light, x, y, x, y + dir * 8)
        for (const side of [-1, 1]) {
          line(shade, x, y + dir * 4, x + side * 2, y + dir * 6)
          line(light, x, y, x + side * 7, y + dir * 4)
          d(light, x + side * 5, y + dir * 3 - 2, 1, 5)
        }
      }
      disk(light, x, y, 2)
      break
    case 'orbit':
      disk(shade, x, y, 5)
      disk(light, x - 1, y - 1, 4)
      line(ink, x - 8, y + 4, x + 8, y - 3, 2)
      line(light, x - 8, y + 3, x + 8, y - 4)
      d(light, x + 5, y - 7, 2, 2)
      break
  }
}
