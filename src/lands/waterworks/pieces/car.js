import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'
import { brass, iron } from './metal.js'

// The car of the lift: a parlour of brass and worn red velvet, open on both sides, four squares wide.
export const [wide, high, thick] = [64, 58, 10]
const R = Math.round

export const cabin = still(wide + 8, high + 4, ({ d }) => {
  const x = 4
  // Panels of velvet between brass laths, and a mirror nobody can see much in.
  d(ink, x + 3, 12, wide - 6, high - 8)
  d('#3a1f33', x + 4, 13, wide - 8, high - 9)
  for (let u = 0; u < 4; u++) {
    d('#5c2a3c', x + 6 + u * 14, 15, 11, high - 14)
    d('#763853', x + 6 + u * 14, 15, 11, 1)
    d('#4a2338', x + 14 + u * 14, 16, 3, high - 15)
  }
  d(ink, x + 5, 19, wide - 10, 20)
  d('#16283a', x + 6, 20, wide - 12, 18)
  d('#1f3a4c', x + 8, 34, 20, 1)
  d('#1f3a4c', x + 30, 22, 18, 1)
  d(brass.rim, x + 5, 39, wide - 10, 1)
  // A roof with a curve and a ball on it.
  for (let v = 0; v < 9; v++) {
    const side = R(Math.sqrt(81 - (8 - v) * (8 - v)) * 3.7) + 1
    d(ink, x + wide / 2 - side - 1, 3 + v, 2 * side + 2, 2)
    d(v < 2 ? brass.rim : v < 5 ? brass.light : brass.body, x + wide / 2 - side, 4 + v, 2 * side)
  }
  d(ink, x - 3, 11, wide + 6, 4)
  d(brass.rim, x - 2, 12, wide + 4, 1)
  d(brass.dark, x - 2, 13, wide + 4, 1)
  d(ink, x + wide / 2 - 4, 0, 8, 6)
  d(brass.rim, x + wide / 2 - 3, 1, 6, 3)
})

export const floor = still(wide + 4, thick + 8, ({ d }) => {
  const x = 2
  d(ink, x - 1, 0, wide + 2, thick)
  d(brass.light, x, 0, wide, thick - 2)
  d('#ffcc87', x, 0, wide, 2)
  d(brass.dark, x, thick - 3, wide, 2)
  for (let u = 5; u < wide; u += 9) d(brass.rim, x + u, 4, 2, 1)
  // An eye in its belly, for whatever is to be hung there.
  d(ink, x + wide / 2 - 5, thick - 1, 10, 8)
  d(iron.rim, x + wide / 2 - 4, thick - 1, 8, 7)
  d(ink, x + wide / 2 - 2, thick, 4, 4)
})

/** What somebody has chalked on the back of the car. */
export const chalk = (b, x, y) =>
  write(b, signs.liftCar, x, y - 36, { font: 'small', align: 'center', color: '#c3d6d2' })

/** One post in front with its plate: an arrow up or down, lit while the car can go there. */
export function post(b, x, y, up, lit, pressed) {
  b.d(ink, x - 3, y - 46, 6, 46)
  b.d(brass.body, x - 2, y - 46, 4, 46)
  b.d(brass.rim, x - 2, y - 46, 1, 46)
  b.d(brass.dark, x + 1, y - 46, 1, 46)
  b.d(ink, x - 6, y - 29, 12, 14)
  b.d(brass.light, x - 5, y - 28, 10, 12)
  b.d(brass.rim, x - 5, y - 28, 10, 1)
  b.d(ink, x - 4, y - 26 + pressed, 8, 8)
  const tone = lit ? '#ffcc87' : '#54303f'
  for (let v = 0; v < 4; v++) b.d(tone, x - 1 - v, y - (up ? 25 - v : 20 + v) + pressed, 2 + 2 * v, 1)
  if (lit) b.d(cream, x - 1, y - (up ? 25 : 20) + pressed, 2, 1)
}
