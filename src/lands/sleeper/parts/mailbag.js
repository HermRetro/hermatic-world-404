import { cream, ink } from '../../../art/brush.js'

const R = Math.round

/** A mail bag that hangs from (`x`, `y`), swung aside by `lean` (-1 to 1). */
export function bag({ d, disk }, x, y, lean = 0) {
  const u = x + R(Math.sin(lean) * 5)
  d(ink, x - 1, y - 2, 3, 6)
  disk(ink, u, y + 16, 11, 12)
  d(ink, u - 7, y + 3, 14, 8)
  disk('#a8744e', u, y + 16, 10, 11)
  d('#a8744e', u - 6, y + 4, 12, 8)
  disk('#c9925e', u - 2, y + 13, 6, 7)
  d('#7c4650', u - 7, y + 9, 14, 2)
  d(cream, u - 4, y + 14, 9, 7)
  d('#a93a3c', u + 2, y + 15, 2, 2)
}
