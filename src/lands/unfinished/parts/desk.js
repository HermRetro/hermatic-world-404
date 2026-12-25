import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { collect, has, register } from '../../kit/text/pages.js'
import { write } from '../../kit/text/write.js'

// Where somebody sits who has thought of all this: a desk with a lamp, nine sheets, a calendar on which it is always the
// same day, and a window that looks out at a lake with a cabin, as they are at this hour. The ninth sheet is white,
// and takes one print of a hand.
const R = Math.round

const table = still(76, 44, (b) => {
  const { d, disk } = b
  // The lamp, bent over the paper.
  d(ink, 55, 18, 14, 4)
  d('#a85c50', 56, 19, 12, 2)
  b.line(ink, 62, 19, 66, 8, 3)
  b.line('#ed965b', 62, 19, 66, 8, 1)
  b.line(ink, 66, 8, 54, 4, 3)
  b.line('#ed965b', 66, 8, 54, 4, 1)
  for (let v = 0; v < 7; v++) {
    d(ink, 47 - v - 1, 4 + v, 2 * v + 9, 1)
    d('#a85c50', 47 - v, 4 + v, 2 * v + 7, 1)
  }
  disk('#fff3bb', 50, 12, 4, 1)
  // Its top, two legs and a drawer.
  d(ink, 2, 21, 72, 6)
  d('#c57351', 3, 22, 70, 4)
  d(peach, 3, 22, 70, 1)
  d(ink, 8, 27, 60, 6)
  d('#9f514b', 9, 27, 58, 5)
  d(peach, 36, 29, 4, 1)
  for (const x of [6, 65]) {
    d(ink, x, 27, 6, 17)
    d('#6d3945', x + 1, 27, 4, 17)
    d('#9f514b', x + 1, 27, 1, 17)
  }
  // Pencils in a cup, all of them short.
  d(ink, 7, 12, 9, 10)
  d('#4a9392', 8, 14, 7, 7)
  for (const [x, y, tone] of [
    [9, 9, '#ed965b'],
    [11, 7, '#c9d4dc'],
    [13, 10, '#c9747a'],
  ])
    d(tone, x, y, 1, 5)
})

function sheets({ d }, x, y, stamped) {
  for (let n = 0; n < 4; n++) {
    d(ink, x + (n % 2) - 1, y - 2 - n, 23, 3)
    d(n % 2 ? '#2f649c' : '#234a83', x + (n % 2), y - 1 - n, 21, 1)
  }
  d('#f4f1e6', x + 1, y - 5, 20, 1)
  if (stamped) d('#2b4f8e', x + 9, y - 5, 5, 1)
}

/** The lake and the cabin, small, by the light of now. */
function view({ d }, x, y, w) {
  const hour = w.hour()
  const night = hour > 20.5 || hour < 5.5
  const dusk = !night && (hour > 16.5 || hour < 8)
  const [sky, low, hill, water, glint] = night
    ? ['#141a3c', '#252b57', '#0e1530', '#1b2c55', '#6b84b8']
    : dusk
      ? ['#8d5270', '#f39a66', '#453b63', '#5b5a86', '#ffcc87']
      : ['#6fa9cf', '#b9d8e2', '#3f6b66', '#4c8fae', '#e6f4f2']
  d(ink, x - 2, y - 2, 36, 26)
  d('#9f514b', x - 1, y - 1, 34, 24)
  d(sky, x, y, 32, 22)
  d(low, x, y + 7, 32, 6)
  if (night)
    for (const [u, v] of [
      [4, 2],
      [13, 4],
      [21, 1],
      [28, 3],
    ])
      d(cream, x + u, y + v)
  for (let u = 0; u < 32; u++) d(hill, x + u, y + 11 - R(3 * Math.sin(u * 0.19 + 0.6)), 1, 5)
  // The cabin with its one window, and smoke.
  d(ink, x + 21, y + 7, 7, 6)
  d('#6d3945', x + 22, y + 9, 5, 4)
  d(ink, x + 20, y + 7, 9, 1)
  d(night || dusk ? '#ffcc87' : '#2a1c33', x + 24, y + 10, 2, 2)
  d('#c5b6b1', x + 26, y + 4, 1, 2)
  d('#c5b6b1', x + 27, y + 2, 1, 2)
  d(water, x, y + 14, 32, 8)
  for (const [u, v, n] of [
    [3, 16, 6],
    [12, 18, 8],
    [22, 16, 5],
    [7, 20, 5],
    [24, 20, 4],
  ])
    d(glint, x + u, y + v, n, 1)
  d('#9f514b', x + 15, y, 1, 22)
  d('#ffcc87', x - 2, y + 23, 36, 1)
}

const kind = {
  layer: 1,
  reach: 20,
  start(it, w) {
    it.stamped = w.kept(it)
    it.at = -9
  },
  prompt(it, w) {
    if (!w.meets(it)) return null
    return has(w, it.pages.id) && !it.stamped ? 'Press' : 'Read'
  },
  use(it, w) {
    if (has(w, it.pages.id) && !it.stamped) {
      it.stamped = true
      it.at = w.time
      w.keep(it)
      w.noise('stamp', it.x, it.y - 20)
      w.read({ ...it.pages, leaf: 8 })
      return 'read'
    }
    collect(w, it.pages)
    w.read(it.pages)
    return 'read'
  },
  light: (it, w) => (w.meets(it) ? { x: it.x + 12, y: it.y - 30, radius: 60 } : null),
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    view(b, x - 22, y - 56, w)
    calendar(b, x - 54, y - 50, it.day)
    table(b.ctx, x, y)
    sheets(b, x - 14, y - 22, it.stamped)
    emit(b.ctx, x + 12, y - 28, 34, warm, 0.9)
  },
}

function calendar(b, x, y, day) {
  const { d } = b
  const wide = 36
  d(ink, x - 1, y - 1, wide + 2, 18)
  d('#f4f1e6', x, y, wide, 16)
  d('#a45658', x, y, wide, 4)
  d(ink, x + (wide >> 1), y - 4, 1, 4)
  write(b, day, x + 3, y + 6, { color: '#1b3263', font: 'small' })
}

/** `sheets` nine leaves, `stamped` what the ninth is from then on, `day` what the calendar says. */
export const desk = ({ sheets: leaves, stamped, day, id, ...more }) => {
  const pages = register({
    id: 'unfinished-drafts',
    title: '',
    look: 'blue',
    leaves: (w) => (w.found.has('unfinished/' + id) ? leaves.with(8, stamped) : leaves),
  })
  return { ...more, id, day, pages, w: 72, h: 40, kind }
}
