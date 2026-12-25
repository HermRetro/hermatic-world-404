// What hangs from the roof of the cave: roots of dust, thin as icicles, each with a grain at its tip that has
// been about to fall for a very long time.
const R = Math.round
const [ink, body, light, grain] = ['#2a2440', '#75636a', '#a8937f', '#ffe3a3']

export function hung(b, s) {
  if (s.chance() > 0.3) return
  const many = 1 + Math.floor(s.chance() * 2)
  for (let n = 0; n < many; n++) {
    const u = 2 + s.chance() * 12
    const long = 5 + R(s.chance() ** 2 * 26)
    const [x, top] = [R(s.x - 8 + u), s.roof(u) - 2]
    for (let j = 0; j < long; j++) {
      const w = Math.max(1, R(3.4 * (1 - j / long) ** 1.5))
      b.d(ink, x - w, top + j, 2 * w + 1)
      b.d(body, x - w + 1, top + j, Math.max(1, 2 * w - 1))
      if (w > 1) b.d(light, x - w + 1, top + j)
    }
    if (s.chance() < 0.4) b.d(grain, x, top + long + 2)
  }
}
