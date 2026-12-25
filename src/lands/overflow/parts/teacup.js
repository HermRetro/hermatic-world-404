import { load } from '../../kit/parts/loads/load.js'

// A cup that has come a long way down and is not even chipped. White, with a blue line round it.
const ink = '#0e1530'

export const teacup = (more = {}) =>
  load({
    name: 'cup',
    w: 14,
    h: 10,
    weight: 0.4,
    floats: true,
    returns: true,
    paint({ d }) {
      d(ink, 0, 0, 12, 2)
      d(ink, 0, 1, 11, 6)
      d(ink, 1, 7, 9, 2)
      d(ink, 3, 8, 5, 2)
      d(ink, 10, 2, 4, 5)
      d('#e4f0f5', 11, 3, 1, 3)
      d('#0e1530', 12, 3, 1, 3)
      d('#fff3d6', 1, 1, 9, 5)
      d('#ffffff', 1, 1, 9, 1)
      d('#4f7fd0', 1, 3, 9, 1)
      d('#a9bfd6', 2, 6, 7, 2)
      d('#a9bfd6', 4, 8, 3, 1)
    },
    ...more,
  })
