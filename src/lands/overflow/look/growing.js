// Ropes and roots of a place that has been in the light for too long: hardly any colour is left in them.
const ink = '#1a2347'
const pale = ['#605878', '#a9a2c0', '#fff3d6']

/** A rope of three strands with a knot every second square. */
export function rope(b, s, k) {
  const { x, y } = s
  b.d(ink, x - 2, y, 4, 16)
  b.d(pale[1], x - 1, y, 2, 16)
  for (let v = 1; v < 16; v += 4) b.d(pale[0], x - 1 + ((v >> 2) % 2), y + v, 1, 2)
  if (s.row % 2) {
    b.d(ink, x - 3, y + 4, 6, 6)
    b.d(pale[0], x - 2, y + 5, 4, 4)
    b.d(pale[2], x - 2, y + 5, 3, 1)
  }
  if (s.is(0, 1, k.climb) || !s.open(0, 1)) return
  // Its end has come apart.
  b.d(ink, x - 3, y + 13, 6, 5)
  for (const u of [-2, 0, 2]) b.d(pale[1], x + u - 1, y + 14, 1, u ? 5 : 7)
}

/** Roots under overhanging stone, thin and forked, as pale as what they grow from. */
export function roots(b, s) {
  if (s.chance() > 0.16) return
  const u = s.chance() * 14
  const long = 10 + s.chance() * 26
  const bend = s.chance() * 6 - 3
  let [x, y] = [s.x - 8 + u, s.roof(u) - 1]
  for (let j = 0; j < long; j++, y++) {
    x += (bend * Math.sin(j * 0.31 + s.col)) / 9
    b.d(j < long * 0.4 ? '#4a5d8c' : '#6f86ad', x, y, j < long * 0.35 ? 2 : 1, 1)
    if (j === Math.floor(long * 0.55)) b.line('#4a5d8c', x, y, x + (bend > 0 ? 5 : -5), y + 7, 1)
  }
}
