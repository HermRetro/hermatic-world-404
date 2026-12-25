import { cream, ink } from '../../../art/brush.js'

// A lamp that is only drawn, with a cord that is only drawn. It can be pulled all the same, and then the lamp is lit as
// far as a drawing can be: strokes all round it. It makes nothing any lighter.
const R = Math.round
const [line, faint] = ['#dfeeff', '#6fa4d8']

const kind = {
  layer: -1,
  reach: 12,
  start: (it) => Object.assign(it, { on: false, at: -9 }),
  prompt: () => 'Pull',
  wants: () => null,
  use(it, w) {
    it.on = !it.on
    it.at = w.time
    w.noise('switch', it.x, it.y)
    return 'operate'
  },
  paint(it, { d, line: draw }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const top = y - it.high
    const pull = w.time - it.at < 0.25 ? 3 : 0
    for (let v = 0; v < it.hangs; v++) if (v % 4 < 3) d(faint, x - 10, top + v)
    const cy = top + it.hangs + 8
    for (let n = 0; n < 26; n++) {
      const a = (n / 26) * 2 * Math.PI
      d(line, x - 10 + R(6 * Math.cos(a)), cy + R(7 * Math.sin(a)))
    }
    draw(line, x - 13, cy - 8, x - 7, cy - 8)
    draw(it.on ? cream : faint, x - 12, cy + 1, x - 10, cy - 2)
    draw(it.on ? cream : faint, x - 10, cy - 2, x - 8, cy + 1)
    // The cord she can reach.
    for (let v = cy - 8; v < y - 26 + pull; v++) if (v % 4 < 3) d(faint, x, v)
    d(ink, x - 2, y - 27 + pull, 5, 6)
    d(line, x - 1, y - 26 + pull, 3, 4)
    draw(faint, x - 7, cy - 8, x, cy - 8)
    if (!it.on) return
    for (let n = 0; n < 12; n++) {
      const a = (n / 12) * 2 * Math.PI
      const [p, q] = n % 2 ? [11, 17] : [11, 21]
      draw(
        cream,
        x - 10 + p * Math.cos(a),
        cy + p * Math.sin(a),
        x - 10 + q * Math.cos(a),
        cy + q * Math.sin(a),
      )
    }
  },
}
/** `high` pixels from the floor to the roof, `hangs` how long the cord is that holds it. */
export const bulb = (options) => ({ kind, w: 12, h: 26, hangs: 18, ...options })
