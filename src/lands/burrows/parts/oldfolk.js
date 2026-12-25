import { ink } from '../../../art/brush.js'

const R = Math.round

/**
 * Somebody from the busy hour before supper, as the handheld shows them: 30 px tall, with its foot at (x, y).
 * `coat` and `hat` are colours, `cap` which hat (`flat brim bonnet none`), `holds` a jar or a case, `step` counts
 * paces, `nod` bows the head.
 */
export function citizen(
  b,
  x,
  y,
  { dir = 1, coat = '#7b4442', hat = '#54303f', cap = 'flat', holds = '', step = null, nod = 0 } = {},
) {
  const [u, v] = [R(x), R(y)]
  const d = (tone, a, c, w = 1, h = 1) => b.d(tone, dir > 0 ? u + a : u - a - w + 1, v + c, w, h)
  const walk = step === null ? 0 : [0, 2, 0, -2][Math.floor(step) % 4]
  d(ink, -4 + walk, -8, 4, 8)
  d(ink, 1 - walk, -8, 4, 8)
  d(ink, -6, -21, 12, 15)
  d(coat, -5, -20, 10, 13)
  d('#e6b98a', -5, -20, 2, 13)
  d(ink, -5, -30 + nod, 11, 11)
  d('#f2dcc2', -4, -29 + nod, 9, 9)
  d(ink, 2, -26 + nod, 1, 2)
  d(ink, 5, -25 + nod, 2, 2)
  if (cap === 'flat') {
    d(ink, -6, -33 + nod, 13, 5)
    d(hat, -5, -32 + nod, 9, 3)
  } else if (cap === 'brim') {
    d(ink, -8, -30 + nod, 17, 3)
    d(ink, -4, -35 + nod, 10, 6)
    d(hat, -3, -34 + nod, 8, 4)
  } else if (cap === 'bonnet') {
    d(ink, -7, -32 + nod, 9, 12)
    d(hat, -6, -31 + nod, 7, 10)
  }
  if (holds === 'jar') {
    d(ink, 5, -18, 9, 10)
    d('#dfeee0', 6, -17, 7, 8)
    d('#a04a68', 6, -14, 7, 5)
  } else if (holds === 'case') {
    d(ink, 3, -11, 12, 9)
    d('#d08a5c', 4, -10, 10, 7)
  } else {
    d(ink, 3, -17, 6, 4)
    d('#f2dcc2', 7, -16, 2, 2)
  }
}
