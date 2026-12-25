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
  '^': [thorn],
  '/': [0, 1, 1],
  '\\': [0, 1, -1],
  '[': [0, 2, 1],
  ']': [0, 2, -1],
}
const named = /^[a-zA-Z0-9]$/

export function rowsOf(map) {
  return map
    .replace(/^\n/, '')
    .replace(/\n *$/, '')
    .split('\n')
    .map((row) => row.trim())
}

// A named square is open. It takes water, sky or a hidden corner from the
// squares around it, so a room never has to say so twice.
function surroundings(bits, cols, rows, i) {
  const col = i % cols
  const near = []
  if (col) near.push(bits[i - 1])
  if (col + 1 < cols) near.push(bits[i + 1])
  if (i >= cols) near.push(bits[i - cols])
  if (i < cols * (rows - 1)) near.push(bits[i + cols])
  const open = near.filter((b) => !(b & solid))
  return open.reduce((all, b) => all | (b & (water | air | hidden)), 0)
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
  const now = blank(cols, rows)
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

  // The old page only needs to be drawn where it differs.
  let then = null
  for (const { room, col, row, where } of plans) {
    for (const patch of room.then ?? []) {
      then ??= {
        ...now,
        owner,
        bits: now.bits.slice(),
        stuff: now.stuff.slice(),
        lean: now.lean.slice(),
      }
      const map = patch.map.replace(/^\n/, '').replace(/\n *$/, '').split('\n')
      const [i, j] = patch.at
      if (write(then, map, col + i, row + j, where + ' then').length)
        throw Error(where + ' names a thing in its old page')
    }
  }
  return { ...now, then, owner, spots }
}
