// The ground of a land as it is at one moment: which page shows at every square, with everything that was put
// there meanwhile. Written down once, it answers much faster than the land itself, and it stays as it was while
// the land goes on.
import {
  water,
  ledge,
  climb,
  thorn,
  solid,
  colOf,
  rowOf,
  topOf,
  leftOf,
  size,
} from '../../src/lands/kit/tiles.js'

// So many are kept. When there are more, those that differ least from one another go first.
const most = 10

/**
 * The ground of a land counted ahead, so asking whether a stretch of a pixel column is free costs two
 * reads. The answers are those of `filled`, asked for one side of the handheld. `sheet` says for every square
 * what is in it. With `before`, another count of the same land, only `columns` that are named are counted anew.
 */
export function counted(
  land,
  filled,
  { sheet = land.sheet, old = false, before = null, columns = null } = {},
) {
  const { left, top, right, bottom, col0, row0 } = land
  const wide = right - left
  const tall = bottom - top + 1
  const sum = before ? before.sum.slice() : new Uint16Array(wide * tall)
  const { cols, rows, bits, lean, names } = sheet
  const full = (c, r) => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return 1
    const i = r * cols + c
    return lean[i] ? -1 : bits[i] & solid
  }
  // Where two pages meet the border may run through the middle of a square, so its lines have to be asked.
  const joined = (a, b) => !names || names[a] === names[b]
  const plain = new Int8Array(cols * rows)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const own = full(c, r)
      const same =
        own >= 0 &&
        [-1, 0, 1].every((j) =>
          [-1, 0, 1].every((i) => {
            const inside = c + i >= 0 && c + i < cols && r + j >= 0 && r + j < rows
            return (
              full(c + i, r + j) === own && (!inside || joined((r + j) * cols + c + i, r * cols + c))
            )
          }),
        )
      plain[r * cols + c] = same ? own : -1
    }
  for (let c = 0; c < cols; c++) {
    if (columns && !columns.has(c)) continue
    for (let u = 0; u < size; u++) {
      const x = c * size + u
      let n = 0
      for (let r = 0; r < rows; r++) {
        const known = plain[r * cols + c]
        const y = topOf(row0 + r)
        for (let v = 0; v < size; v++) {
          n += known >= 0 ? known : Number(filled(leftOf(col0 + c) + u, y + v, y + v + 1, old))
          sum[x * tall + r * size + v + 1] = n
        }
      }
    }
  }
  const quick = (px, from, to, other = false) => {
    const x = px - left
    if (other !== old || x < 0 || x >= wide || from < top || to > bottom)
      return filled(px, from, to, other)
    return sum[x * tall + to - top] > sum[x * tall + from - top]
  }
  quick.sum = sum
  return quick
}

const alike = (a, b) => {
  let n = 0
  for (let i = 0; i < a.names.length; i++)
    if (a.names[i] !== b.names[i] || a.bits[i] !== b.bits[i] || a.lean[i] !== b.lean[i]) n++
  return n
}

/**
 * Watches the pages of a land. `through` also keeps what the handheld shows.
 *
 * @param {any} w
 * @param {any} land
 */
export function viewer(w, land, through = false) {
  const { plane } = w
  const { cols, rows, owner } = land.sheet
  const { col0, row0 } = land
  const { bitsAt, filled, boards, wet, sharp, rope, showing } = plane
  const real = { bitsAt, filled, boards, wet, sharp, rope, showing }
  const pages = [...land.pages.values()]
  const order = new Map(pages.map((page, n) => [page.name, n]))
  /** @type {any} */
  const list = []
  let slack = 0
  let stale = true

  // Whatever a page can depend on.
  const changing = (home, name, news = (/** @type {any[]} */ ..._) => true) => {
    const own = home[name]
    home[name] = (...given) => {
      stale ||= news(...given)
      return own(...given)
    }
  }
  changing(w, 'change')
  changing(w, 'restore')
  changing(w, 'set', (home, name, value) => home === land && !!w.on(home, name) !== !!value)
  changing(plane, 'write', () => {
    plane.filled = real.filled
    return true
  })
  // Most lands have one page and leave it as it is drawn.
  const moves = () => !!land.def.page || pages.some((page) => page.first)

  // Every square with the page that shows there. What nobody has drawn is asked of the world.
  function leafOf(old, before) {
    const names = new Uint8Array(cols * rows)
    const bits = new Uint8Array(cols * rows)
    const lean = new Int8Array(cols * rows)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        if (owner[i] < 0) {
          bits[i] = real.bitsAt(col0 + c, row0 + r, old)
          continue
        }
        const name =
          land.def.page || old
            ? real.showing(land, leftOf(col0 + c) + size / 2, topOf(row0 + r), old)
            : 'now'
        const page = land.pages.get(name)
        if (!page) throw Error(land.id + ' shows a page nobody has drawn: ' + name)
        names[i] = order.get(name)
        bits[i] = real.bitsAt(col0 + c, row0 + r, old)
        lean[i] = page.lean[i]
      }
    return { names, bits, lean, cols, rows, old, before }
  }
  function count(leaf, before) {
    const columns = before && new Set()
    if (before)
      for (let i = 0; i < leaf.bits.length; i++)
        if (leaf.names[i] !== before.names[i] || leaf.bits[i] !== before.bits[i])
          for (const c of [-1, 0, 1]) columns.add((i % cols) + c)
    // The lines of two pages may differ where their squares do not, so names count as well.
    leaf.filled = counted(land, real.filled, {
      sheet: leaf,
      old: leaf.old,
      before: before?.filled,
      columns,
    })
    return leaf
  }

  /** Writes the ground down as it is right now, unless it is known already. Answers with that view. */
  function look() {
    if (list.at && (!stale || (!moves() && list.at === list[0]))) return list.at
    stale = false
    const now = leafOf(false)
    const gaps = list.map((one) => alike(one.now, now))
    const near = gaps.findIndex((gap) => gap === 0 || gap < slack)
    if (near >= 0) return (list.at = list[near])
    const view = {
      now: count(now, list[0]?.now),
      then: through ? count(leafOf(true), list[0]?.then) : null,
    }
    list.push(view)
    if (list.length > most) thin()
    return (list.at = view)
  }
  // The first one stays, and of the others those that differ enough.
  function thin() {
    while (list.length > most) {
      slack = Math.max(4, slack * 2)
      const kept = [list[0]]
      for (const one of list.slice(1))
        if (kept.every((other) => alike(one.now, other.now) >= slack)) kept.push(one)
      list.splice(0, list.length, ...kept)
    }
  }

  const squareOf = (col, row) => {
    const [c, r] = [col - col0, row - row0]
    return c < 0 || c >= cols || r < 0 || r >= rows ? -1 : r * cols + c
  }
  /** Lets the ground be as in a view, or with null as it really is. */
  function show(view) {
    if (!view) {
      Object.assign(plane, real)
      // Ground that never changes is known already.
      if (list[0] && !moves()) plane.filled = list[0].now.filled
      return
    }
    const bitsAt = (col, row, old = false, px) => {
      const leaf = old ? view.then : view.now
      const i = leaf ? squareOf(col, row) : -1
      return i < 0 ? real.bitsAt(col, row, old, px) : leaf.bits[i]
    }
    const has =
      (bit) =>
      (x, y, old = false) =>
        (bitsAt(colOf(x), rowOf(y), old, x) & bit) > 0
    const board = has(ledge)
    Object.assign(plane, {
      bitsAt,
      filled: (px, from, to, old = false) =>
        old && view.then ? view.then.filled(px, from, to, true) : view.now.filled(px, from, to, old),
      boards: (x, y, old) =>
        squareOf(colOf(x), rowOf(y)) < 0
          ? real.boards(x, y, old)
          : topOf(rowOf(y)) === y && board(x, y, old),
      wet: has(water),
      sharp: has(thorn),
      rope: has(climb),
      showing: (other, x, y, old = false) => {
        const leaf = other === land && (old ? view.then : view.now)
        const i = leaf ? squareOf(colOf(x), rowOf(y)) : -1
        return i < 0 ? real.showing(other, x, y, old) : pages[leaf.names[i]].name
      },
    })
  }

  /** Pages of the land that no view has shown anywhere. */
  const hidden = () => {
    const seen = new Set(list.flatMap(({ now, then }) => [...now.names, ...(then?.names ?? [])]))
    return pages.filter((page, n) => !seen.has(n)).map((page) => page.name)
  }
  return { list, look, show, hidden }
}
