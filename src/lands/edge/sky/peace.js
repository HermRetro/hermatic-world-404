// Beside the chair on the needle nothing happens, whatever is going on everywhere else.
const chair = { left: 124 * 16, right: 148 * 16, top: 54 * 16, bottom: 63 * 16 }

export function atPeace({ hero }, { left, top }) {
  const [x, y] = [hero.x - left, hero.y - top]
  return x > chair.left && x < chair.right && y > chair.top && y < chair.bottom
}
