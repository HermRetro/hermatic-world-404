import { grip, ropeEnd } from '../../../art/joinery.js'
import { fittings } from '../../kit/paint/fittings.js'
import { wood } from './colours.js'

const [col0, row0] = [-12240 / 16, -20]
const ink = '#11172f'
const R = Math.round
const squareOf = (s) => [s.col - col0, s.row - row0]

const plain = fittings({
  plank: [wood[4], wood[3], wood[2]],
  rim: '#d8c3b4',
  cord: '#a98a94',
  prop: [wood[2], wood[4]],
  vine: knotted,
})

// The rope beside the lip is tied to a stake up there.
function knotted(b, s, k) {
  const { x, y } = s
  b.d(ink, x - 2, y, 4, 16)
  b.d('#a98a94', x - 1, y, 2, 16)
  for (let v = 1; v < 16; v += 4) b.d(wood[2], x - 1 + ((v >> 2) % 2), y + v, 1, 2)
  if (!s.is(0, 1, k.climb) && s.open(0, 1)) ropeEnd(b.d, x, y + 16)
  else if (s.row % 2) grip(b.d, x, y + 4)
  if (squareOf(s)[1] !== 30) return
  b.d(ink, x + 14, y - 13, 6, 18)
  b.d(wood[3], x + 15, y - 12, 4, 16)
  b.d('#d8c3b4', x + 15, y - 12, 4, 1)
  b.line(ink, x, y + 1, x + 15, y - 6, 4)
  b.line('#a98a94', x, y + 1, x + 15, y - 6, 2)
  b.d('#a98a94', x + 14, y - 8, 6, 3)
}

/** Boughs and the nest are boards for her feet, but no boards to look at: the trees draw them. */
export function boards(b, s, k) {
  const [col, row] = squareOf(s)
  if (row < 18 || (row === 32 && col < 41)) return
  plain(b, s, k)
}
boards.along = plain.along
boards.across = plain.across

function post(b, x, from, to) {
  b.d(ink, x - 3, from, 7, to - from)
  b.d(wood[2], x - 2, from, 5, to - from)
  b.d(wood[4], x - 2, from, 1, to - from)
}

// What stands under the two roofs, and the canvas over the one in the hollow.
export function shelters(b, s) {
  const [col, row] = squareOf(s)
  const { x, y } = s
  if (row === 20 && col === 209) {
    for (const u of [-3, 3]) post(b, x + u * 16, y + 14, y + 66)
    b.d(ink, x - 27, y + 45, 38, 4)
    b.d(wood[3], x - 26, y + 46, 36, 2)
    b.d(wood[4], x - 26, y + 46, 36, 1)
  }
  if (row !== 32 || col !== 38) return
  post(b, x + 38, y + 6, y + 67)
  // Sailcloth, laced to a pole at either side, that hangs through a little.
  for (let u = -43; u <= 43; u++) {
    const sag = R(3 * (1 - (u / 43) ** 2))
    const fold = Math.abs(u % 16)
    b.d(ink, x + u, y + sag - 1, 1, 12 + (fold < 8 ? 2 : 0))
    b.d(u % 32 < 0 ? '#8ea3bd' : '#a98a94', x + u, y + sag, 1, 9 + (fold < 8 ? 2 : 0))
    b.d('#fff3bb', x + u, y + sag, 1, 1)
    b.d('#d8c3b4', x + u, y + sag + 1, 1, 2)
  }
  for (const u of [-43, 40]) {
    b.d(ink, x + u - 1, y - 3, 6, 9)
    b.d(wood[4], x + u, y - 2, 4, 7)
  }
}
shelters.along = 5
shelters.across = 4
