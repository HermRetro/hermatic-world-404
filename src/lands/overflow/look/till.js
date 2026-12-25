// The small brass things of the great counter: a pipe with a lamp for each of its slabs, and the plate beside
// the door in the cellar.
const ink = '#0e1530'

function lamp(b, x, y, on, gold) {
  b.d(ink, x - 5, y - 4, 11, 3)
  b.d('#c9875f', x - 4, y - 4, 9, 2)
  b.disk(ink, x, y + 2, 5, 5)
  b.disk(on ? (gold ? '#ffb52e' : '#ffcc87') : '#3b2440', x, y + 2, 4, 4)
  if (on) b.disk(gold ? '#fff3bb' : '#ffffff', x, y + 2, 2, 2)
  else b.d('#9f6550', x - 2, y, 2, 1)
  // Whoever has made all the landings has a crown over every lamp.
  if (gold && on) for (const u of [-3, 0, 3]) b.d('#fff3bb', x + u, y - 7, 1, 3)
}

/** Behind the holes, `y` the foot of the slabs. */
export function pipe(b, x, y, lit, gold) {
  b.d(ink, x - 144, y + 5, 288, 5)
  b.d('#6d3f4a', x - 144, y + 6, 288, 3)
  b.d('#9f6550', x - 144, y + 6, 288, 1)
  for (const [n, on] of lit.entries()) {
    const u = x - 120 + n * 48
    b.d(ink, u - 24, y, 3, 8)
    lamp(b, u, y + 12, on, gold)
  }
}

export function panel(b, x, y, lit, gold) {
  b.d(ink, x - 22, y - 30, 44, 30)
  b.d('#6d3f4a', x - 21, y - 29, 42, 28)
  b.d('#9f6550', x - 21, y - 29, 42, 2)
  b.d('#ffcc87', x - 21, y - 29, 42, 1)
  b.d('#3b2440', x - 21, y - 2, 42, 1)
  for (const [n, on] of lit.entries())
    lamp(b, x - 13 + (n % 3) * 13, y - 22 + (n > 2 ? 13 : 0), on, gold)
}
