const ink = '#17101c'
const brass = { dark: '#85494a', face: '#b8754a', light: '#ed965b', rim: '#ffe3a0' }
const steel = { face: '#605878', light: '#a9a2c0' }

/**
 * A chain of a clock for the climbing squares of a map: flat links, one seen from the front and one from the side.
 * It hangs in the clockwork and goes on into the land below.
 */
export function clockChain(b, s, k) {
  const { x, y } = s
  for (let v = 0; v < 16; v += 8) {
    b.d(ink, x - 3, y + v, 6, 5)
    b.d(brass.dark, x - 2, y + v, 4, 4)
    b.d(brass.light, x - 2, y + v, 1, 4)
    b.d(ink, x, y + v + 1, 1, 2)
    b.d(ink, x - 1, y + v + 4, 3, 4)
    b.d(brass.face, x, y + v + 4, 1, 4)
  }
  // At the border it goes on in the land above, and nothing holds it there.
  if (s.is(0, -1, k.solid)) {
    b.d(ink, x - 7, y - 3, 14, 7)
    b.d(steel.face, x - 6, y - 2, 12, 4)
    b.d(steel.light, x - 6, y - 2, 12, 1)
  }
  if (!s.is(0, 1, k.climb) && s.open(0, 1)) {
    b.d(ink, x - 4, y + 13, 8, 8)
    b.d(brass.face, x - 3, y + 14, 6, 6)
    b.d(brass.rim, x - 3, y + 14, 5, 1)
  }
}
