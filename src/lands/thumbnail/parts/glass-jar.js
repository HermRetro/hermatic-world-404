import { ink, peach } from '../../../art/brush.js'

/** Luz's blue, four fingers thick. This one does not break. */
export function blue({ d }) {
  d(ink, 0, 4, 12, 10)
  d(ink, 1, 3, 10, 1)
  d('#24607f', 1, 4, 10, 9)
  d('#2f7f97', 2, 5, 8, 7)
  d('#6fb6bd', 2, 5, 2, 7)
  d('#d6f0e0', 2, 5, 1, 4)
  d('#173a5c', 2, 12, 8, 1)
  d('#97f5e7', 8, 6, 1, 2)
  d(ink, 1, 0, 10, 4)
  d('#24607f', 2, 1, 8, 2)
  d('#d6f0e0', 2, 1, 7, 1)
  d(peach, 8, 10, 1, 1)
}
