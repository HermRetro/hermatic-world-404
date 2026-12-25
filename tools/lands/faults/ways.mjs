// Places nothing leads to, and places nothing leads out of.
import { air, colOf, rowOf } from '../../../src/lands/kit/tiles.js'
import { circles } from '../circles.mjs'
import { around, clumps, helpful } from './site.mjs'
import { count } from './text.mjs'

/** Open corners that nothing leads to. */
export function pockets(site, tell) {
  const { land, cols, rows, passable: open, is, roomOf, inside, near } = site
  const { rooms } = land.def
  const clump = clumps(site, open).sort((a, b) => b.length - a.length)
  const [main] = clump
  const lived = new Set((main ?? []).map((spot) => roomOf(...spot)))
  const every = new Set(clump.flat().map((spot) => roomOf(...spot)))
  const empty = rooms.filter((_, n) => !every.has(n)).map((room) => room.at.join(','))
  if (empty.length)
    tell.room(
      'empty',
      false,
      null,
      cols - 1,
      rows - 1,
      'solid from wall to wall: room ' + empty.join(' '),
    )
  for (const squares of clump.slice(1)) {
    if (squares.every((spot) => is(...spot, air))) continue
    if (squares.some((spot) => around(...spot).some((n) => !inside(...n) && open(...n)))) continue
    if (squares.some((spot) => near(...spot, 0).some(helpful))) continue
    const whole = [...new Set(squares.map((spot) => roomOf(...spot)))].filter(
      (n) => n >= 0 && !lived.has(n),
    )
    const text = whole.length
      ? 'nothing leads into this room'
      : count(squares.length, 'open square') + ' with no way in'
    tell.spot(whole.length ? 'shut' : 'pocket', whole.length > 0, ...squares[0], text)
  }
}

/**
 * Places she can drop into and never leave. This is generous: it believes in jumps that are a little too
 * good, so what it reports is certain, and explore.mjs finds the rest.
 */
export function pits(site, tell) {
  const { cols, rows, stands, holds, passable: open, inside, near } = site
  const spots = []
  const number = new Map()
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (stands(c, r) || holds(c, r)) {
        number.set(r * cols + c, spots.length)
        spots.push([c, r])
      }
  const outside = new Set()
  const ways = spots.map((spot, n) => {
    const seen = new Set([spot[1] * cols + spot[0]])
    const list = [spot]
    const found = []
    for (const [c, r] of list)
      for (const [i, j] of around(c, r)) {
        const key = j * cols + i
        if (seen.has(key) || !open(i, j) || j < spot[1] - 4) continue
        if (Math.abs(i - spot[0]) > 10 + Math.max(0, j - spot[1])) continue
        if (!inside(i, j)) {
          outside.add(n)
          continue
        }
        seen.add(key)
        list.push([i, j])
        if (number.has(key)) found.push(number.get(key))
      }
    return found
  })
  if (!spots.length) return
  const group = circles(ways)
  const size = Math.max(...group) + 1
  const members = Array.from({ length: size }, () => [])
  const leaves = new Array(size).fill(false)
  const entered = new Array(size).fill(false)
  for (const [n, list] of ways.entries()) {
    members[group[n]].push(n)
    if (outside.has(n)) leaves[group[n]] = true
    for (const to of list)
      if (group[to] !== group[n]) {
        leaves[group[n]] = true
        entered[group[to]] = true
      }
  }
  // In a room with two-sided water she may stand on the ceiling, where all of this is the other way round.
  const turned = new Set(
    site.land.things
      .filter((it) => it.two && it.frame)
      .flatMap(({ frame }) => [
        roomAt(site, frame.left + 8, frame.top + 8),
        roomAt(site, frame.right - 8, frame.bottom + 8),
      ]),
  )
  const largest = Math.max(...members.map((list) => list.length))
  for (const [n, list] of members.entries()) {
    if (leaves[n] || !entered[n] || list.length === largest) continue
    if (turned.has(site.roomOf(...spots[list[0]]))) continue
    if (list.some((one) => near(...spots[one]).some(helpful))) continue
    tell.spot(
      'pit',
      true,
      ...spots[list[0]],
      'she can get in here but not out again (' + count(list.length, 'square') + ')',
    )
  }
}

const roomAt = ({ land, roomOf }, x, y) => roomOf(colOf(x) - land.col0, rowOf(y) - land.row0)
