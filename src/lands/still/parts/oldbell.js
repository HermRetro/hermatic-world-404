// The bell of some earlier tower. It came down mouth first and has been standing in the sand ever since; a crack
// goes up its side, and it says nothing to anybody.
const R = Math.round
const [ink, dark, body, light, rim] = ['#2a2440', '#5a3142', '#8a5a4d', '#c0835d', '#ffcc87']
const high = 46

const halfAt = (v) => R(9 + 14 * (v / high) ** 0.6 + (v > 34 ? (v - 34) * 0.7 : 0))

const kind = {
  layer: -3,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y) - high]
    d(ink, x - 7, y - 9, 14, 10)
    d(body, x - 6, y - 8, 12, 8)
    d(ink, x - 3, y - 6, 6, 5)
    for (let v = 0; v < high; v++) {
      const half = halfAt(v)
      d(ink, x - half - 1, y + v, 2 * half + 2)
      d(body, x - half, y + v, 2 * half)
      d(light, x - half + 2, y + v, R(half * 0.5))
      d(rim, x - half, y + v, v % 3 ? 1 : 2)
      d(dark, x + R(half * 0.45), y + v, half - R(half * 0.45))
      if (v === 8 || v === 33 || v === 36) d(dark, x - half, y + v, 2 * half)
    }
    // The crack.
    for (let v = 18; v < high; v++)
      d(ink, x + 5 + R(3 * Math.sin(v * 0.6) - (v - 18) * 0.15), y + v, v > 36 ? 3 : 2)
  },
}

export const oldBell = () => ({ kind, w: 48, h: high })
