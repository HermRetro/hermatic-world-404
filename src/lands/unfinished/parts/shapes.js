// Somebody practised here before trying it on a hill: a round one, a square one, one with points. It is only pencil, and
// a sleeve is enough to take it away. The next time she comes it is back, and has been practised once more.
const lead = '#8b8fa8'
const crumb = '#555d80'
const R = Math.round
const wipes = 0.8

const ring = (r, n) =>
  Array.from({ length: n + 1 }, (_, i) => [
    R(r * Math.cos((i / n) * 2 * Math.PI)),
    R(-14 + r * Math.sin((i / n) * 2 * Math.PI)),
  ])
const shapes = {
  round: ring(13, 22),
  square: [
    [-12, -2],
    [-12, -26],
    [12, -26],
    [12, -2],
    [-13, -2],
  ],
  roof: [
    [-14, -2],
    [0, -28],
    [14, -2],
    [-15, -2],
  ],
  star: Array.from({ length: 6 }, (_, n) => {
    const a = (n * 4 * Math.PI) / 5 - Math.PI / 2
    return [R(14 * Math.cos(a)), R(-13 + 14 * Math.sin(a))]
  }),
}

const kind = {
  layer: -2,
  reach: 8,
  start(it) {
    it.gone = false
    it.wiped = null
  },
  prompt: (it) => (it.wiped === null ? 'Rub' : null),
  wants: () => null,
  use(it, w) {
    it.wiped = w.time
    it.visit = w.visits('unfinished')
    w.noise('scrape', it.x, it.y - 14, { soft: true })
    w.puff({
      x: it.x,
      y: it.y - 10,
      wide: 12,
      vy: -8,
      spread: 18,
      gravity: 90,
      count: 9,
      colors: ['#8b8fa8', '#c9747a'],
    })
    return 'operate'
  },
  step(it, w) {
    if (it.wiped !== null && w.visits('unfinished') !== it.visit) it.wiped = null
  },
  paint(it, b, w) {
    const points = shapes[it.look]
    const [x, y] = [R(it.x), R(it.y)]
    const u = it.wiped === null ? 0 : w.reduced ? 1 : Math.min(1, (w.time - it.wiped) / wipes)
    for (let n = 1; n < points.length; n++) {
      const [[a, c], [e, f]] = [points[n - 1], points[n]]
      const long = Math.max(Math.abs(e - a), Math.abs(f - c), 1)
      for (let i = 0; i < long; i++) {
        const [p, q] = [R(a + ((e - a) * i) / long), R(c + ((f - c) * i) / long)]
        // From the left to the right, as an arm goes, and a trace of it stays.
        const rubbed = (p + 15) / 30 < u
        if (!rubbed) b.d(lead, x + p, y + q)
        else if ((i + n) % 7 === 0) b.d(crumb, x + p, y + q)
      }
    }
  },
}
/** `look` round, square, roof or star. */
export const shape = (options) => ({ kind, w: 26, h: 28, free: true, ...options })
