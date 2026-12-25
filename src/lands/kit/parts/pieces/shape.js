import { plane } from '../../plane.js'
import { sheetOf, size, sill, wide, tall, solid, ledge, climb } from '../../tiles.js'
import { shelf } from '../movers/machinery.js'

// What a small map comes to: what is solid in it, where its boards and ropes are, and a sheet the
// painter of the ground can paint. All of it is made once for every map, however many pieces share it.
// Around the map lies a margin of open air for tufts, roots and stalactites to reach into.
const margin = 4

/** The rows of a map given as a list or as text. Blanks at the left count, a common indent does not. */
export function rowsIn(map) {
  const rows = Array.isArray(map) ? map : map.replace(/^ *\n/, '').replace(/\n *$/, '').split('\n')
  const indent = Array.isArray(map) ? 0 : Math.min(...rows.map((row) => row.search(/[^ ]|$/)))
  const cols = Math.max(...rows.map((row) => row.length)) - indent
  return rows.map((row) => row.slice(indent).padEnd(cols))
}

// The sheets of the lands come in whole rooms, so the map is written into the corner of one.
function sheetWith(rows) {
  const cols = Math.ceil((rows[0].length + 2 * margin) / wide) * wide
  const high = Math.ceil((rows.length + 2 * margin) / tall) * tall
  const open = ':'.repeat(cols)
  const map = Array.from({ length: high }, (_, r) => {
    const row = rows[r - margin]
    return row ? (':'.repeat(margin) + row.replaceAll(' ', ':')).padEnd(cols, ':') : open
  })
  return sheetOf([{ at: [0, 0], map: map.join('\n') }], 'piece')
}

/** Neighbouring columns with the same stretch of ground in them become one box. */
function merged(columns) {
  const boxes = []
  let open = new Map()
  for (let u = 0; u <= columns.length; u++) {
    const next = new Map()
    for (const [top, bottom] of columns[u] ?? []) {
      const key = top + ',' + bottom
      const box = open.get(key) ?? { left: u, top, right: u, bottom }
      box.right = u + 1
      next.set(key, box)
    }
    for (const [key, box] of open) if (!next.has(key)) boxes.push(box)
    open = next
  }
  return boxes
}

// What of the stretches in one column has nothing beside it in the next.
function bare(column, beside = []) {
  let left = column
  for (const [from, to] of beside)
    left = left.flatMap(([a, b]) =>
      [
        [a, Math.min(b, from)],
        [Math.max(a, to), b],
      ].filter(([c, d]) => c < d),
    )
  return left
}

/** Stretches of neighbouring squares in a row that pass a test, as `[first, last + 1, row]`. */
function lines(cols, rows, test) {
  const found = []
  for (let r = 0; r < rows; r++)
    for (let c = 0, from = -1; c <= cols; c++) {
      const on = c < cols && test(c, r)
      if (on && from < 0) from = c
      if (!on && from >= 0) {
        found.push([from, c, r])
        from = -1
      }
    }
  return found
}

function measure(rows, natural) {
  const { pages, spots } = sheetWith(rows)
  const sheet = pages.get('now')
  const land = {
    id: 'piece',
    sheet,
    pages,
    col0: 0,
    row0: 0,
    left: 0,
    top: sill,
    right: sheet.cols * size,
    bottom: sheet.rows * size + sill,
    def: { rooms: [{}] },
    state: {},
  }
  const alone = plane()
  alone.lay(land, (stuff) => natural.has(stuff))
  const [cols, high] = [rows[0].length, rows.length]
  const [x0, y0] = [margin * size, margin * size + sill]
  const at = (c, r) => (r + margin) * sheet.cols + c + margin
  const bits = (c, r) => sheet.bits[at(c, r)]
  const filled = (u, from, to) => alone.filled(x0 + u, y0 + from, y0 + to)

  // Built squares are full to their edges. Only where nature rounds something off it pays to look at every pixel.
  const rolling = (c, r) =>
    sheet.lean[at(c, r)] || (bits(c, r) & solid && natural.has(sheet.stuff[at(c, r)]))
  const plain = (c, r) => !rolling(c, r) && !rolling(c, r - 1) && !rolling(c, r + 1)
  const columns = Array.from({ length: cols * size }, (_, u) => {
    const c = Math.floor(u / size)
    const runs = []
    const add = (from, to) => {
      const last = runs.at(-1)
      if (last?.[1] === from) last[1] = to
      else runs.push([from, to])
    }
    for (let r = 0; r < high; r++) {
      const top = r * size
      if (plain(c, r)) {
        if (bits(c, r) & solid) add(top, top + size)
        continue
      }
      for (let v = top; v < top + size; v++) if (filled(u, v, v + 1)) add(v, v + 1)
    }
    return runs
  })
  const boxes = merged(columns)
  const boards = lines(cols, high, (c, r) => bits(c, r) & ledge).map(([a, b, r]) => ({
    left: a * size,
    top: r * size,
    right: b * size,
    bottom: r * size + 7,
    ledge: true,
  }))
  const slabs = [...boxes, ...boards]
  return {
    land,
    wide: cols * size,
    tall: high * size,
    // Where the painted sheet lies, seen from the upper left corner of the map.
    dx: -x0,
    dy: -y0,
    boxes,
    // Its outline, for whatever it might run into: [along, from, to]. She gets through boards, rock does not.
    faces: {
      up: slabs.map((b) => [b.top, b.left, b.right]),
      down: slabs.map((b) => [b.bottom, b.left, b.right]),
      left: [
        ...columns.flatMap((runs, u) => bare(runs, columns[u - 1]).map(([a, b]) => [u, a, b])),
        ...boards.map((b) => [b.left, b.top, b.bottom]),
      ],
      right: [
        ...columns.flatMap((runs, u) => bare(runs, columns[u + 1]).map(([a, b]) => [u + 1, a, b])),
        ...boards.map((b) => [b.right, b.top, b.bottom]),
      ],
    },
    boards,
    ropes: lines(high, cols, (r, c) => bits(c, r) & climb).map(([a, b, c]) => [
      c * size + size / 2,
      a * size,
      b * size,
    ]),
    /** Whether a place in it belongs to it and is open: there one is inside. */
    inside(u, v) {
      const c = Math.floor(u / size)
      const r = Math.floor(v / size)
      return c >= 0 && c < cols && r >= 0 && r < high && rows[r][c] !== ' ' && !(bits(c, r) & solid)
    },
    /** The ground nearest to a height in one pixel column, or the roof with `way` -1. */
    settle(u, v, way) {
      const holds = (n) => filled(u, n, n + 1) || (way > 0 && alone.boards(x0 + u, y0 + n))
      for (let n = 0; n <= 12; n++)
        for (const s of [v + n, v - n])
          if (way > 0 ? holds(s) && !filled(u, s - 1, s) : holds(s - 1) && !filled(u, s, s + 1)) return s
      return v
    },
    spots: spots.map(({ char, col, row }) => ({ char, col: col - margin, row: row - margin })),
  }
}

const kept = shelf((text, natural) =>
  measure(text.split('\n'), new Set(natural.split('.').filter(Boolean).map(Number))),
)

/** Everything about a map, the same object for everybody who asks for the same one. */
export function shapeOf(rows, natural = new Set([1, 4, 5])) {
  const odd = rows.join('').match(/[~^?,]/)
  if (odd) throw Error('A piece cannot have the square ' + odd[0] + ' in its map')
  return kept(rows.join('\n'), [...natural].sort().join('.'))
}
