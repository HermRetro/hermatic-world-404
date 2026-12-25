import { size, solid, air, nothing, colOf, rowOf } from '../tiles.js'
import { across, placeOf, reaching, second } from './borders.js'
import { lookOf } from './leaves.js'
import { placing, stuffs } from './stuffs.js'

// What the painter of a cell has to know of the land next door: its squares, because light and shadow of an edge do
// not end at the border, and what its rock and its walls are made of, because they come in along a ragged line.

// Every neighbour has a range of its own in the one list of materials. A land has far fewer than that.
const range = 60
// So many squares it looks for something like it on the other side, first inwards and then along the line.
const inwards = 6
const aside = 12

function neighbour(border, land, n) {
  const other = across(border, land)
  const page = other.sheet
  const matters = stuffs({ look: lookOf(other, 'now'), def: other.def })
  const { look, def } = other
  const place = placing(other)
  const index = (col, row) => {
    const [c, r] = [col - other.col0, row - other.row0]
    return c < 0 || r < 0 || c >= page.cols || r >= page.rows ? -1 : r * page.cols + c
  }
  const drawn = (i) => i >= 0 && page.owner[i] >= 0 && page.stuff[i] !== nothing
  // From the line into the neighbour.
  const way = other === border.second ? 1 : -1
  const { upright, line } = border
  const edge = line - (way > 0 ? 0 : 1)
  /** The nearest square of the neighbour, seen from a place along the line, that `fits`. */
  function nearest(along, fits) {
    for (let far = 0; far <= aside; far++)
      for (const side of far ? [-far, far] : [0])
        for (let deep = 0; deep < inwards; deep++) {
          const [u, v] = [edge + way * deep * size, along + side * size]
          const i = upright ? index(colOf(u), rowOf(v)) : index(colOf(v), rowOf(u))
          if (drawn(i) && fits(page.bits[i])) return i
        }
    return -1
  }
  const remembered = (find) => {
    const kept = new Map()
    return (along) => {
      const at = Math.floor(along / size)
      if (!kept.has(at)) kept.set(at, find(along))
      return kept.get(at)
    }
  }
  return {
    border,
    way,
    /** Whether its wall is to be seen at a place of open air. */
    inside(x, y) {
      return this.opens(placeOf(border, x, y)[1]) && second(border, x, y, true) === way > 0
    },
    first: range * (n + 1),
    page,
    matters,
    place,
    index,
    drawn,
    rock: remembered((along) => {
      const i = nearest(along, (bits) => bits & solid)
      return i < 0 ? matters.list[1] : matters.of(page.owner[i], page.stuff[i] || 1)
    }),
    /** Whether a room of the neighbour opens here, so that its wall goes on a little way into the open air. */
    opens: remembered((along) => {
      const i = upright ? index(colOf(edge), rowOf(along)) : index(colOf(along), rowOf(edge))
      return drawn(i) && !(page.bits[i] & (solid | air))
    }),
    wall: remembered((along) => {
      const i = nearest(along, (bits) => !(bits & (solid | air)))
      return (i >= 0 && look.backs?.[def.rooms[page.owner[i]]?.back]) || look.back
    }),
  }
}

/** All neighbours that matter for a rectangle of ground, or null where there are none, as nearly everywhere. */
export function jointOf(land, left, top, right, bottom) {
  const near = reaching(land, left, top, right, bottom)
  if (!near.length) return null
  const all = near.slice(0, 3).map((border, n) => neighbour(border, land, n))
  return {
    /** The materials of a land and those of its neighbours behind them. */
    list(own) {
      const list = [...own]
      for (const { first, matters } of all)
        for (const [n, one] of matters.list.entries()) list[first + n] = one
      return list
    },
    /** The square of a neighbour at a place of the shared grid: what `carve` asks its own page for. */
    square(col, row) {
      for (const one of all) {
        const i = one.index(col, row)
        if (!one.drawn(i)) continue
        const { page, matters, first } = one
        const number = matters.numberOf(page.owner[i], page.stuff[i] || 1)
        return { page, i, matter: first + (matters.list[number] ? number : 1) }
      }
      return null
    },
    /** The neighbour a place of this land looks like, or null: it looks like its own land. */
    looks(x, y) {
      for (const one of all) {
        const [far] = placeOf(one.border, x, y)
        // Another room of the land may lie on the other side.
        if (far >= 0 === one.way < 0 && second(one.border, x, y) === one.way > 0) return one
      }
      return null
    },
  }
}
