import { ink } from '../../../art/brush.js'
import { chain, beam, boards } from '../../kit/parts/rides/art.js'
import { fittings } from '../../kit/paint/fittings.js'
import { colAt, py, rowAt } from './places.js'

// Boards, chains and ladders in the metal of the house, and the one long board over the pool.
const brass = { light: '#ffcc87', face: '#a85c50', dark: '#6d3945', deep: '#3a2530' }

// What she climbs is a chain here.
function links(b, s, k) {
  chain(b, s.x, s.y, s.y + 16, 0, { ...brass, light: '#ed965b' })
  if (!s.open(0, -1)) {
    b.d(ink, s.x - 6, s.y - 3, 12, 7)
    b.d(brass.face, s.x - 5, s.y - 2, 10, 4)
    b.d(brass.light, s.x - 5, s.y - 2, 10, 1)
  }
  if (!s.is(0, 1, k.climb) && s.open(0, 1)) {
    b.disk(ink, s.x, s.y + 17, 5)
    b.disk(brass.light, s.x, s.y + 17, 4)
    b.disk(ink, s.x, s.y + 17, 2)
  }
}

const usual = fittings({
  plank: [brass.face, brass.dark, brass.deep],
  rim: '#ffcc87',
  cord: '#ed965b',
  vine: links,
  prop: [brass.dark, '#ed965b'],
})

const iron = { light: '#a9a2c0', face: '#605878', dark: '#3a3656', deep: '#241f3a' }
const [first, last, height] = [47, 61, 9]
const onBoard = (s) => rowAt(s.y) === height && colAt(s.x) >= first && colAt(s.x) <= last
// The diving board: one pale plank, bolted down behind and lying on a trestle at the rim.
function diving(b, s) {
  const { x, y } = s
  const col = colAt(x)
  const l = x - 8
  b.d(ink, l, y - 1, 16, 7)
  b.d('#cfeadb', l, y, 16, 2)
  b.d('#5fb7a2', l, y + 2, 16, 2)
  b.d('#2f7f7a', l, y + 4, 16, 1)
  if (col > last - 4) b.d(col % 2 ? '#a45658' : '#fff3bb', l, y, 16, 2)
  if (col === last) b.d(ink, x + 8, y - 1, 1, 7)
  if (col === first) {
    const floor = py(13) + 6
    beam(b, x, y + 4, floor, 8, iron)
    beam(b, x + 34, y + 4, py(15) + 8, 8, iron)
    b.line(ink, x, floor - 6, x + 34, y + 8, 5)
    b.line('#605878', x, floor - 6, x + 34, y + 8, 3)
    boards(b, x - 6, y + 5, 48, 5, iron)
  }
}

/** The kit's fittings, but for the diving board and for what hangs by its own chains. */
export function hanging() {
  function pass(b, s, k) {
    if (s.flags & k.ledge && onBoard(s)) diving(b, s)
    else usual(b, s, k)
  }
  pass.along = usual.along
  pass.across = 4
  return pass
}
