// Where rooms meet each other and other lands.
import { wide, tall, solid, water, air } from '../../../src/lands/kit/tiles.js'
import { placeAt, runs } from './site.mjs'
import { count } from './text.mjs'

/** Where a room is open at its edge, the room beyond has to be open too. */
export function seams(site, tell) {
  const { w, land, cols, rows, open, is, roomOf, inside } = site
  const sides = [
    ['left', -1, 0],
    ['right', 1, 0],
    ['top', 0, -1],
    ['bottom', 0, 1],
  ]
  for (const [side, dc, dr] of sides) {
    const upright = dc !== 0
    // Every line of squares that has another room, or nothing, on its far side.
    for (let line = 0; line < (upright ? cols : rows); line++) {
      if (
        upright ? (dc < 0 ? line % wide : (line + 1) % wide) : dr < 0 ? line % tall : (line + 1) % tall
      )
        continue
      const spot = (n) => (upright ? [line, n] : [n, line])
      const beyond = (n) => (upright ? [line + dc, n] : [n, line + dr])
      const found = runs(upright ? rows : cols, (n) => {
        const own = roomOf(...spot(n))
        if (own < 0 || own === roomOf(...beyond(n)) || !open(...spot(n))) return null
        return own
      })
      for (const { start, end } of found) {
        const long = end - start
        const spots = [...Array(long).keys()].map((n) => start + n)
        const what =
          'is open at the ' +
          side +
          ' for ' +
          count(long, 'square') +
          (long > 1
            ? ' (' +
              (upright ? 'down to row ' : 'on to column ') +
              local(site, spot(end - 1), upright) +
              ')'
            : '')
        const through = spots.filter((n) => open(...beyond(n))).length
        const [c, r] = spot(start)
        const [x, y] = beyond(start)
        if (!through) {
          // Open sky needs nothing above it.
          if (side === 'top' && !inside(x, y) && spots.every((n) => is(...spot(n), air))) continue
          // A floor may as well begin in the first row of the room below.
          if (side === 'bottom' && roomOf(x, y) >= 0) continue
          const place = !inside(x, y) && placeAt(land, x, y)
          if (place && !w.lands.has(place.id)) {
            tell.spot('edge', false, c, r, what + ', and ' + place.id + ' beyond it is not written yet')
            continue
          }
          const wall = place || roomOf(x, y) >= 0
          tell.spot(
            'edge',
            true,
            c,
            r,
            what + ', but beyond it is ' + (wall ? 'solid ground' : 'nothing'),
          )
        } else if (upright && dc > 0) steps(site, tell, line, spots, what)
        else if (!upright && dr > 0 && through < 2 && long > 1)
          tell.spot(
            'edge',
            false,
            c,
            r,
            what + ', but only ' + count(through, 'square') + ' of it goes on',
          )
      }
    }
  }
}

/** Rooms of two lands may lie over each other where both are nothing but rock. */
export function shared({ w, land, cols, rows, open, roomOf }, tell) {
  for (const other of w.lands.values()) {
    if (other === land || !other.sheet) continue
    const { bits, lean, owner } = other.sheet
    const both = []
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const [i, j] = [land.col0 + c - other.col0, land.row0 + r - other.row0]
        const n = j * other.sheet.cols + i
        if (i < 0 || i >= other.sheet.cols || !(owner[n] >= 0) || roomOf(c, r) < 0) continue
        if (open(c, r) || !(bits[n] & solid) || lean[n]) both.push([c, r])
      }
    if (both.length)
      tell.spot(
        'shared',
        true,
        ...both[0],
        other.id +
          ' has a room here as well, and ' +
          count(both.length, 'square') +
          ' of it is not rock',
      )
  }
}

// The number of a square within its own room.
function local({ land, owner, cols }, [c, r], upright) {
  const { at } = land.def.rooms[owner[r * cols + c]]
  return upright ? r - at[1] * tall : c - at[0] * wide
}

// The floor on both sides of an opening should meet, or she runs into a step nobody saw.
function steps({ open, roomOf, is }, tell, line, spots, what) {
  const top = spots.find((n) => open(line + 1, n))
  let end = top
  while (spots.includes(end + 1) && open(line + 1, end + 1)) end++
  if (end - top < 1)
    return tell.spot('edge', true, line, spots[0], what + ', but she does not fit through')
  let far = end
  while (roomOf(line + 1, far + 1) === roomOf(line + 1, end) && open(line + 1, far + 1)) far++
  const own = spots.at(-1)
  if (own === spots[0] || Math.abs(far - own) < 2 || is(line + 1, far, water) || is(line, own, water))
    return
  tell.spot(
    'edge',
    false,
    line,
    own,
    'the floor at the right edge is ' +
      Math.abs(far - own) +
      ' squares ' +
      (far > own ? 'higher' : 'lower') +
      ' than the floor of the room beyond',
  )
}
