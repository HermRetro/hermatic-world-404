// What the Regulator was for: one note at each long mark, up in the belfry, forwards as the tower falls and backwards
// as it rises. Nobody hears it before the clock is wound.
const every = 5
const verse = [0, 2, 4, 3, 1, 2, 4, 1, 0]

const kind = {
  always: true,
  start: (it) => (it.at = null),
  step(it, w) {
    const { t } = it.land.kept
    const before = it.at ?? t
    it.at = t
    if (before === t || !w.on(it.land, 'carillon')) return
    // The marks it has just gone over, as a rule none and never more than one.
    const n = Math.floor(Math.max(before, t) / every)
    if (n * every <= Math.min(before, t) || n < 0) return
    it.struck = w.time
    w.play(it, verse[n % verse.length], { name: 'chime', sound: 'chime', up: 20, range: 900 })
  },
  paint(it, b, w) {
    if (!w.on(it.land, 'carillon')) return
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const rings = w.time - (it.struck ?? -9) < 0.6
    b.d('#2a2440', x - 22, y - 26, 44, 3)
    b.d('#a8664f', x - 21, y - 25, 42, 1)
    for (let i = 0; i < 5; i++) {
      const u = x - 18 + i * 9
      const r = 4 - (i >> 1)
      const lean =
        rings && !w.reduced && i === verse[Math.floor(it.land.kept.t / every + 0.5) % 9] ? 1 : 0
      b.d('#2a2440', u + lean - 1, y - 24, 2, 4)
      b.d('#2a2440', u + lean - r - 1, y - 20, 2 * r + 2, 2 * r + 1)
      b.d('#d99a5f', u + lean - r, y - 19, 2 * r, 2 * r - 1)
      b.d('#ffe3a3', u + lean - r, y - 19, 1, 2 * r - 1)
    }
  },
}

export const carillon = () => ({ kind, id: 'carillon', w: 44, h: 30, layer: -3, free: true })
