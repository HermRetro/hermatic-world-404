import { ink } from '../../../../art/brush.js'
import { still } from '../../../kit/paint/decor.js'
import { shelf } from '../../../kit/parts/movers/machinery.js'

// Six balloons as large as sheds, each a hand's breadth out of step with its neighbour.
const R = Math.round
const [wide, tall] = [108, 132]

const silk = shelf((tone) => {
  const [light, body, shade, other] = {
    red: ['#f39b57', '#e17c50', '#b5533f', '#ffcc87'],
    cream: ['#fff3bb', '#ead9b4', '#cfa982', '#2f7f97'],
    blue: ['#6fa9bd', '#2f7f97', '#2b5b86', '#ead9b4'],
  }[tone]
  return still(
    wide,
    tall,
    (b) => {
      const [x, y] = [wide / 2, 50]
      const half = (v) =>
        v < 0 ? 46 * Math.sqrt(1 - (v / 48) ** 2) : 46 * Math.cos((v / 66) * 1.42) ** 0.85
      for (let v = -48; v < 62; v++) {
        const r = half(v)
        b.d(ink, R(x - r - 1), y + v, R(2 * r + 3), 1)
        // Six gores: seen from the front the outer ones are narrow.
        for (let u = -R(r); u <= r; u++) {
          const gore = Math.floor(
            (Math.asin(Math.max(-1, Math.min(1, u / (r + 0.5)))) / Math.PI + 0.5) * 7,
          )
          const bright = u / r + v / 60
          b.d(
            gore % 2 ? other : bright < -0.75 ? light : bright > 0.55 ? shade : body,
            x + u,
            y + v,
            1,
            1,
          )
          if (gore % 2 && bright > 0.55) b.d('#11172f33', x + u, y + v, 1, 1)
        }
      }
      // A net over it, a ring at its neck.
      for (const v of [-22, 4, 30]) {
        const r = half(v)
        for (let u = -R(r); u <= r; u++) b.d('#452b3e', x + u, y + v + R(5 * (1 - (u / r) ** 2)), 1, 1)
      }
      b.d(ink, x - 7, y + 61, 15, 6)
      b.d('#c9744c', x - 6, y + 62, 13, 3)
      b.d('#ffcc87', x - 6, y + 62, 13, 1)
    },
    73,
  )
})

/** Where they are tied along the deck, how high over it they hang and what they are made of. */
/** @type {[number, number, string][]} */
const six = [
  [38, 150, 'red'],
  [118, 196, 'cream'],
  [196, 158, 'blue'],
  [286, 194, 'red'],
  [364, 152, 'cream'],
  [444, 190, 'blue'],
]

/** `hide` is a strip of the picture, from and to, that they hang behind. */
export function balloons(b, x, y, t, hide) {
  for (const [n, [u, up, tone]] of six.entries()) {
    const sway = R(2.4 * Math.sin(t * 0.7 + n * 1.9))
    const lift = R(1.5 * Math.sin(t * 0.9 + n * 2.7))
    const [X, foot] = [x + u + sway, y - up + 96 + lift]
    // The ring at the neck, which the ropes run up to.
    const neck = foot - 16
    for (const way of [-1, 1]) {
      const [from, to] = [x + u + way * 22, X + way * 5]
      for (let v = neck; v < y; v += 2) {
        if (v >= hide[0] && v < hide[1]) continue
        const s = (v - neck) / (y - neck)
        b.d('#452b3e', R(to + (from - to) * s), v, 2, 2)
        b.d('#d48a59', R(to + (from - to) * s), v, 1, 2)
      }
    }
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(X - wide / 2, foot - tall, wide, Math.max(0, Math.min(tall, hide[0] - foot + tall)))
    b.ctx.rect(
      X - wide / 2,
      Math.max(foot - tall, hide[1]),
      wide,
      Math.max(0, foot - Math.max(foot - tall, hide[1])),
    )
    b.ctx.clip()
    silk(tone)(b.ctx, X, foot)
    b.ctx.restore()
  }
}
