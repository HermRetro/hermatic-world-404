// What grows here is short and leans away from the wind, which comes from the left. In the Lee and in the caves
// it stands straight.
const R = Math.round
const blades = ['#24505f', '#2f6f73', '#3f8a80', '#63a68e', '#a5cf9b']

/** What still holds on below the line where the sea once stood: shells on the walls, weed under the ledges. */
export function shore(b, s, k) {
  if (!(s.flags & k.solid) || s.col - 115 > 175 || s.row + 120 < 62 || s.stuff !== 1) return
  for (const side of [-1, 1]) {
    if (!s.open(side, 0) || s.chance() > 0.4) continue
    for (let n = 0; n < 3; n++) {
      // A little cone, wider where it holds on.
      const [x, y] = [s.x + side * 6, s.y + 3 + s.chance() * 11]
      for (let v = 0; v < 4; v++) {
        const wide = 4 - v
        b.d(v ? '#6b7ba6' : '#33406b', x + side * v - (side < 0 ? 1 : 0), y - wide / 2, 1, wide)
      }
      b.d('#b9c0d0', x + side, y - 2, 1, 1)
    }
  }
  if (!s.open(0, 1) || s.chance() > 0.45) return
  for (let n = 0; n < 3; n++) {
    const u = 2 + s.chance() * 12
    const long = 6 + s.chance() * 16
    for (let v = 0; v < long; v++)
      b.d(
        v < long * 0.7 ? '#24505f' : '#3f8a80',
        s.x - 8 + u + 1.5 * Math.sin(v * 0.4 + n),
        s.roof(u) + v,
        2,
        1,
      )
  }
}
shore.along = shore.across = 2

/** Grass on the upper side of everything the sky looks at. */
export function turf(b, s, k) {
  if (s.stuff !== 4) return
  const windy = s.is(0, -1, k.air)
  for (let u = s.chance() * 2; u < 16; u += 1 + s.chance() * 3) {
    const tall = 2 + s.chance() * (windy ? 6 : 4)
    const lean = windy ? 0.75 : 0
    const tone = blades[1 + Math.floor(s.chance() * 3.4)]
    for (let v = 0; v < tall; v++)
      b.d(tone, s.x - 8 + u + R(v * v * 0.09 * lean * 2), s.floor(u) - v, 1, 1)
  }
  const what = s.chance()
  const u = 3 + s.chance() * 10
  const y = s.floor(u)
  if (what < 0.13) {
    // Thrift: a round pink head on a bent stalk.
    for (const [dx, tall] of [
      [0, 9],
      [4, 6],
    ]) {
      b.line(blades[2], s.x - 8 + u + dx, y, s.x - 8 + u + dx + (windy ? 3 : 0), y - tall, 1)
      b.d('#c57351', s.x - 9 + u + dx + (windy ? 3 : 0), y - tall - 2, 3, 3)
      b.d('#ffcc87', s.x - 9 + u + dx + (windy ? 3 : 0), y - tall - 2, 2, 1)
    }
  } else if (what < 0.2) {
    b.disk('#1b2344', s.x - 8 + u, y - 1, 5, 4)
    b.disk('#3f4d7c', s.x - 9 + u, y - 2, 4, 3)
    b.d('#a9b6cf', s.x - 12 + u, y - 5, 4, 1)
  }
}
