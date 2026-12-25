import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { sheet } from '../country/sheet.js'
import { moving } from './moving.js'
import { seat } from './seat.js'

// What hangs on the thirteenth hook once all the others hang right: a halt for one. It rides on Agnes, on a
// folded blanket, and has the colours of the paper it was drawn on.
const [grey, pale, dark] = ['#8c9086', '#d6dfc4', '#3d4642']
const [span, rise] = [128, 44]
/** From its left edge to the middle of the chair. */
const chair = 58

const art = sheet(span, rise + 48, ({ d }, w) => {
  const y = rise
  d(ink, 0, y - 1, w, 11)
  d(grey, 1, y, w - 2, 8)
  d(cream, 1, y, w - 2, 2)
  for (let x = 11; x < w; x += 13) d(dark, x, y + 2, 1, 6)
  // The blanket below it, and two girths that go on round her.
  for (let v = 0; v < 26; v++) {
    const half = 52 - (v > 20 ? v - 20 : 0)
    d(ink, w / 2 - half - 1, y + 10 + v, 2 * half + 2, 1)
    d(v % 8 < 2 ? pale : v % 8 < 5 ? dark : grey, w / 2 - half, y + 10 + v, 2 * half, 1)
  }
  for (const x of [22, 98]) {
    d(ink, x - 1, y + 8, 9, 40)
    d(dark, x, y + 8, 7, 40)
    d(pale, x, y + 8, 1, 40)
    d(cream, x + 1, y + 20, 5, 6)
    d(ink, x + 2, y + 22, 3, 2)
  }
  // A chair with a straight back and a cushion somebody has sat on before.
  d(ink, chair - 13, y - 30, 5, 30)
  d(pale, chair - 12, y - 29, 3, 29)
  for (const v of [-28, -21]) {
    d(ink, chair - 13, y + v - 1, 4, 5)
    d(cream, chair - 12, y + v, 2, 3)
  }
  d(ink, chair - 12, y - 12, 24, 5)
  d(cream, chair - 11, y - 11, 22, 2)
  d(ink, chair + 8, y - 8, 4, 8)
  d(pale, chair + 9, y - 8, 2, 8)
  d(ink, chair - 9, y - 15, 20, 4)
  d(grey, chair - 8, y - 14, 18, 2)
})

// The lamp dips when she asks it to, and comes up again.
function lamp(b, x, y, it, w) {
  const trip = it.land.state.round
  const age = trip?.part === it && trip.asked !== undefined ? w.time - trip.asked : 9
  const low = age < 0.7
  b.d(ink, x - 2, y - 32, 5, 32)
  b.d(pale, x - 1, y - 32, 3, 32)
  b.d(ink, x - 7, y - 42, 15, 12)
  b.d(low ? grey : pale, x - 6, y - 41, 13, 10)
  if (!low) b.d(cream, x - 3, y - 39, 7, 7)
  b.d(ink, x - 9, y - 44, 19, 3)
  emit(b.ctx, x, y - 36, 72, 0xfff0c8, low ? 0.25 : 0.9)
}

export const thirteenth = (land) => [
  moving({
    id: 'gap-deck',
    land,
    of: 'x',
    needs: 'fits',
    col: 20,
    row: 17,
    span,
    rise,
    art,
    levels: [[0, span / 16, 0]],
    shines: [102, -36],
    draw: (b, x, y, it, w) => lamp(b, x + 102, y, it, w),
  }),
  at(304, 16, seat({ id: 'gap-chair', rides: 'gap-deck', along: chair, high: 12, free: true })),
]
