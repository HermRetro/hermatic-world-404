// The lands are cut from sixteen-pixel squares. Rooms are drawn as text, forty
// squares by twenty, and joined into one sheet before anything moves in them.
// All lands share one grid with the old trails, four pixels below its zero.
export const size = 16
export const wide = 40
export const tall = 20
export const sill = 4

export const colOf = (x) => Math.floor(x / size)
export const rowOf = (y) => Math.floor((y - sill) / size)
export const leftOf = (col) => col * size
export const topOf = (row) => row * size + sill

export const solid = 1
export const ledge = 2
export const water = 4
export const climb = 8
export const thorn = 16
// Nothing behind it: the sky or the far backdrop shows through.
export const air = 32
// Looks like solid ground until she walks into it.
export const veil = 64
// Covered together with the veil it touches, until that is found.
export const hidden = 128
// The matter of a square that says nothing: whoever lies below answers for it, the old road or
// another land. For its neighbours it is rock.
export const nothing = 255

// Letters and figures are free for the things a room names itself.
const legend = {
  '.': [0],
  ':': [air],
  ',': [hidden],
  '?': [veil | hidden],
  '#': [solid, 1],
  '=': [solid, 2],
  '%': [solid, 3],
  '&': [solid, 4],
  '@': [solid, 5],
  '+': [solid, 6],
  '-': [ledge],
  _: [ledge | air],
  '~': [water],
  '|': [climb],
  '!': [climb | air],
  $: [climb | ledge],
  ';': [climb | ledge | air],
  '^': [thorn],
  '*': [solid, nothing],
  '/': [0, 1, 1],
  '\\': [0, 1, -1],
  '[': [0, 2, 1],
  ']': [0, 2, -1],
}
const named = /^[a-zA-Z0-9]$/

export function rowsOf(map) {
  if (Array.isArray(map)) return map
  return map
    .replace(/^\n/, '')
    .replace(/\n *$/, '')
    .split('\n')
    .map((row) => row.trim())
}

// A named square is open. It takes water, sky or a hidden corner from the
// squares around it, so a room never has to say so twice. Water does not rise
// into it: what stands just over a pool stands in the air.
function surroundings(bits, cols, rows, i) {
  const col = i % cols
  const near = []
  if (col) near.push(bits[i - 1])
  if (col + 1 < cols) near.push(bits[i + 1])
  if (i >= cols) near.push(bits[i - cols])
  const under = i < cols * (rows - 1) ? bits[i + cols] : solid
  if (!(under & solid)) near.push(under & ~water)
  const open = near.filter((b) => !(b & solid))
  return open.reduce((all, b) => all | (b & (water | air | hidden)), 0)
}

// Over a slope that lies under the open sky there is sky as well: a roof, a hump of a bridge.
function skies({ bits, lean, cols }) {
  for (let i = cols; i < bits.length; i++)
    if (lean[i] && !(bits[i - cols] & solid)) bits[i] |= bits[i - cols] & air
}

function blank(cols, rows) {
  const count = cols * rows
  return {
    cols,
    rows,
    bits: new Uint8Array(count).fill(solid),
    stuff: new Uint8Array(count).fill(1),
    lean: new Int8Array(count),
  }
}

// A map whose blanks count: it says only what differs.
export const patchOf = (map) =>
  Array.isArray(map) ? map : map.replace(/^\n/, '').replace(/\n *$/, '').split('\n')

function write(sheet, map, col, row, where) {
  const spots = []
  for (const [j, text] of map.entries()) {
    for (let i = 0; i < text.length; i++) {
      const char = text[i]
      if (char === ' ') continue
      const index = (row + j) * sheet.cols + col + i
      const [bits, stuff = 0, lean = 0] = legend[char] ?? []
      if (bits === undefined && !named.test(char))
        throw Error(where + ' has an unknown square ' + JSON.stringify(char) + ' at ' + i + ',' + j)
      sheet.bits[index] = bits ?? 0
      sheet.stuff[index] = stuff
      sheet.lean[index] = lean
      if (bits === undefined) spots.push({ char, col: col + i, row: row + j, index })
    }
  }
  return spots
}

// Rooms sit at whole-room positions and may be several rooms large. Squares no
// room mentions stay solid.
export function sheetOf(rooms, id) {
  let cols = 0
  let rows = 0
  const plans = rooms.map((room, order) => {
    const map = rowsOf(room.map)
    const where = id + ' room ' + (room.name ?? order) + ' at ' + room.at
    const width = map[0].length
    if (width % wide || map.length % tall)
      throw Error(where + ' is ' + width + ' by ' + map.length + ' squares')
    const uneven = map.flatMap((row, j) =>
      row.length === width ? [] : ['row ' + j + ' has ' + row.length],
    )
    if (uneven.length)
      throw Error(where + ' should be ' + width + ' squares wide, but ' + uneven.join(', '))
    const col = room.at[0] * wide
    const row = room.at[1] * tall
    cols = Math.max(cols, col + width)
    rows = Math.max(rows, row + map.length)
    return { room, map, col, row, where, width }
  })
  /** @type {any} */
  const now = { name: 'now', ...blank(cols, rows) }
  const owner = new Int16Array(cols * rows).fill(-1)
  const spots = []
  for (const [order, { room, map, col, row, where, width }] of plans.entries()) {
    for (let j = 0; j < map.length; j++) {
      for (let i = 0; i < width; i++) {
        const index = (row + j) * cols + col + i
        if (owner[index] >= 0) throw Error(where + ' covers another room')
        owner[index] = order
      }
    }
    for (const spot of write(now, map, col, row, where)) spots.push({ ...spot, room })
  }
  for (const spot of spots) now.bits[spot.index] = surroundings(now.bits, cols, rows, spot.index)
  skies(now)
  // A ladder or a rope beside a hidden corner is hidden with it.
  for (let i = 0; i < now.bits.length; i++) {
    if (!(now.bits[i] & climb)) continue
    const beside = [i % cols ? i - 1 : i, (i + 1) % cols ? i + 1 : i]
    if (beside.some((j) => now.bits[j] & hidden)) now.bits[i] |= hidden
  }
  enclose(now.bits, cols)

  // The other pages only need to be drawn where they differ.
  now.owner = owner
  const pages = new Map([['now', now]])
  for (const { room, col, row, where } of plans) {
    const others = room.then ? { ...room.pages, then: room.then } : (room.pages ?? {})
    for (const [name, patches] of Object.entries(others)) {
      if (!pages.has(name)) pages.set(name, copyOf(now, name))
      for (const { at, map } of patches) {
        const [i, j] = at
        if (write(pages.get(name), patchOf(map), col + i, row + j, where + ' ' + name).length)
          throw Error(where + ' names a thing on its page ' + name)
      }
    }
  }
  for (const page of pages.values()) if (page !== now) skies(page)
  return { ...now, pages, spots }
}

// So do boards, water and thorns that have nothing but its hidden squares and rock around them.
function enclose(bits, cols) {
  const fitted = (i) => bits[i] & (ledge | climb | water | thorn) && !(bits[i] & (solid | hidden))
  const seen = new Set()
  for (let first = 0; first < bits.length; first++) {
    if (!fitted(first) || seen.has(first)) continue
    const run = [first]
    seen.add(first)
    let [corner, open] = [false, false]
    for (const i of run) {
      const around = [i - cols, i + cols, i % cols ? i - 1 : -1, (i + 1) % cols ? i + 1 : -1]
      for (const n of around) {
        if (n < 0 || n >= bits.length || bits[n] & solid) continue
        if (bits[n] & hidden) corner = true
        else if (!fitted(n)) open = true
        else if (!seen.has(n)) {
          seen.add(n)
          run.push(n)
        }
      }
    }
    if (corner && !open) for (const i of run) bits[i] |= hidden
  }
}

export const copyOf = (page, name = page.name) => ({
  ...page,
  name,
  bits: page.bits.slice(),
  stuff: page.stuff.slice(),
  lean: page.lean.slice(),
})

/**
 * Writes squares into a page that is in use already. Returns the area as `[left, top, right, bottom]` in
 * squares of the land and a way back, or null if everything was so before.
 */
export function rewrite(page, [col, row], map, where) {
  const lines = patchOf(map)
  const wide = Math.max(...lines.map((line) => line.length))
  const right = col + wide
  const bottom = row + lines.length
  if (col < 0 || row < 0 || right > page.cols || bottom > page.rows)
    throw Error(where + ' reaches out of the land')
  const before = []
  for (let r = row; r < bottom; r++)
    for (let i = r * page.cols + col; i < r * page.cols + right; i++)
      before.push([i, page.bits[i], page.stuff[i], page.lean[i]])
  if (write(page, lines, col, row, where).length) throw Error(where + ' names a thing')
  const changed = before.filter(
    ([i, bits, stuff, lean]) =>
      page.bits[i] !== bits || page.stuff[i] !== stuff || page.lean[i] !== lean,
  )
  if (!changed.length) return null
  const undo = (to = page) => {
    for (const [i, bits, stuff, lean] of changed) {
      to.bits[i] = bits
      to.stuff[i] = stuff
      to.lean[i] = lean
    }
  }
  return { area: [col, row, right, bottom], undo }
}

// What a sign is after one, two and three quarters clockwise. All others look the same from every side.
const signs = {
  '/': '\\##',
  '\\': '##/',
  '[': ']==',
  ']': '==[',
  '-': '|-|',
  _: '!_!',
  '|': '-|-',
  '!': '_!_',
  $: '-$-',
  ';': '_;_',
}
const signAfter = (sign, turns) => (turns && signs[sign]?.[turns - 1]) || sign

/**
 * A map turned clockwise by quarters, as a list of rows. Slopes lean the other way; those that would hang from
 * a roof become full squares, because ground slopes only on its upper side. What was walked on is climbed when
 * it stands on end, and the other way round: boards become a rope, a rope or a ladder becomes boards. Half a
 * turn leaves all three as they are. Water stays water, so put it where it would run to.
 */
export function turned(map, quarters) {
  const rows = patchOf(map)
  const turns = ((quarters % 4) + 4) % 4
  const wide = Math.max(...rows.map((row) => row.length))
  const tall = rows.length
  const at = (c, r) => rows[r][c] ?? ' '
  const [across, along] = turns % 2 ? [tall, wide] : [wide, tall]
  const from = [
    (c, r) => at(c, r),
    (c, r) => at(r, tall - 1 - c),
    (c, r) => at(wide - 1 - c, tall - 1 - r),
    (c, r) => at(wide - 1 - r, c),
  ][turns]
  return Array.from({ length: along }, (_, r) =>
    Array.from({ length: across }, (_, c) => signAfter(from(c, r), turns)).join(''),
  )
}
