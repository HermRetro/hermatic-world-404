import { ink } from '../../../art/brush.js'
import { sheet } from '../country/sheet.js'

// Now and then somebody goes by close before the picture, toward the front, with a rolled-up evening over the
// shoulder. One sees a coat, an ear, and the light at the end of the roll. Nobody on board ever mentions it.
const [wide, high] = [420, 300]
const [dark, soft] = ['#0a0c1e', '#1d2042']
const R = Math.round

const figure = sheet(wide, high, ({ d, disk }) => {
  const m = 210
  // The roll, a little lower at the back.
  for (let x = 12; x < 408; x++) {
    const y = R(52 + (408 - x) * 0.07)
    d(dark, x, y, 1, 50)
    d(soft, x, y, 1, 2)
    if (x % 46 < 3) d('#151832', x, y + 2, 1, 46)
  }
  // Its end: a spiral of canvas, and a hand's breadth of a painted sky.
  disk(ink, 404, 77, 12, 26)
  disk('#3a3a66', 404, 77, 10, 23)
  disk('#a8506a', 404, 77, 7, 17)
  disk('#5a3158', 404, 77, 4, 11)
  disk(ink, 404, 77, 2, 5)
  for (let v = 0; v < 46; v++) {
    const w = 12 - (v >> 2)
    d(v < 18 ? '#5a3a70' : '#d4744a', 396 - w - (v >> 3), 98 + v, w, 1)
  }
  // Coat and head, bent under it.
  for (let v = 0; v < 210; v++) {
    const half = R(44 + v * 0.12 + 5 * Math.sin(v * 0.05))
    const x = R(m - 8 + 10 * Math.sin(v * 0.014))
    d(dark, x - half, 92 + v, 2 * half, 1)
    d(soft, x + half - 2, 92 + v, 2, 1)
  }
  disk(dark, m + 30, 74, 26, 30)
  disk(dark, m + 50, 84, 12, 10)
  disk(soft, m + 24, 74, 5, 9)
  disk(dark, m + 24, 75, 3, 7)
  // The arm that holds it from below, and four fingers over the edge.
  for (let v = 0; v < 74; v++) d(dark, m + 38 + R(v * 0.5), 168 - v, 32, 1)
  for (let n = 0; n < 4; n++) d(soft, m + 74 + n * 8, 58 + (n % 2), 6, 12)
})

/** Paints it round its foot; `it.gone` is how far it has come. */
export function porter({ ctx }, s, it) {
  const bob = s.w.reduced ? 0 : R(3 * Math.abs(Math.sin(it.gone * 0.022)))
  figure.flat(ctx, -wide / 2, -high + bob)
}
