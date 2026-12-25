import { still } from '../../kit/paint/decor.js'
import { chalk, ink, light, silk, wood } from './tones.js'

// What Ori lives with, on and before the back wall of his hut: a window to the east, his plans, spare goggles
// and a bed that is too short, like most of what he has planed.
const plan = '#b4c4ea'
const pale = '#fff6ea'

export const homely = still(80, 80, ({ d, line }) => {
  // The window, with the evening in it and two cups on the sill.
  d(ink, 43, 12, 30, 27)
  d(wood[1], 44, 13, 28, 25)
  d('#c69fae', 46, 15, 24, 8)
  d('#ddb8b8', 46, 23, 24, 7)
  d('#f1ddd0', 46, 30, 24, 6)
  d(light, 46, 27, 9, 1)
  d('#9d86a5', 58, 26, 12, 3)
  d('#9d86a5', 61, 29, 6, 3)
  d(wood[2], 57, 15, 2, 21)
  d(wood[2], 46, 24, 24, 1)
  d(wood[0], 44, 13, 28, 1)
  d(ink, 40, 38, 36, 4)
  d(wood[0], 41, 39, 34, 1)
  d(wood[2], 41, 40, 34, 1)
  d(ink, 46, 33, 7, 5)
  d(silk[1], 47, 34, 5, 4)
  d(ink, 63, 33, 7, 5)
  d(chalk[1], 64, 34, 5, 4)
  // His plans. In every one of them the wing is a little shorter.
  d(ink, 6, 9, 27, 21)
  d(plan, 7, 10, 25, 19)
  d(pale, 7, 10, 25, 1)
  line(pale, 10, 17, 28, 14)
  line(pale, 10, 18, 28, 15)
  line(pale, 14, 21, 26, 21)
  line(pale, 17, 17, 18, 21)
  line(pale, 24, 15, 23, 21)
  for (const u of [10, 16, 21]) d(pale, u, 25, 4, 1)
  d(silk[1], 7, 9, 2, 2)
  d(silk[1], 30, 9, 2, 2)
  // Spare goggles on a nail.
  d(ink, 37, 43, 2, 2)
  line(wood[3], 37, 45, 33, 51)
  line(wood[3], 38, 45, 42, 51)
  for (const u of [32, 38]) {
    d(ink, u, 50, 6, 6)
    d(silk[0], u + 1, 51, 4, 4)
    d(plan, u + 2, 52, 2, 2)
  }
  // The bed.
  for (const u of [31, 74]) {
    d(ink, u - 1, 57, 5, 23)
    d(wood[2], u, 58, 3, 21)
    d(wood[0], u, 58, 3, 1)
  }
  d(ink, 33, 68, 42, 7)
  d(wood[3], 34, 69, 40, 5)
  d(chalk[1], 34, 64, 40, 5)
  d(ink, 34, 63, 40, 1)
  d(silk[2], 34, 63, 27, 8)
  d(silk[1], 34, 63, 27, 2)
  for (const u of [40, 48, 56]) d(silk[0], u, 65, 2, 6)
  d(ink, 62, 59, 12, 6)
  d(pale, 63, 60, 10, 4)
  d(chalk[2], 63, 63, 10, 1)
})
