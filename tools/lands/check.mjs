// Reads the rooms of a land without a browser and says in plain words what is wrong with them.
//
//   node tools/lands/check.mjs                  every land that has been written
//   node tools/lands/check.mjs burrows canopy   these lands
//   node tools/lands/check.mjs --bench ground   tests/lands/benches/ground.js
//        [--quiet]                              errors only, no warnings
//
// Every line names the land, the room, the column and the row (counted from 0, as read.mjs prints them), the
// same square as at(…) counts it, and ends with a word in brackets. If something is meant to be like that,
// write that word into the room:
//   { at: [0, 1], fine: ['pit 12,18', 'gap'], map: ... }
// with a place for one spot or without one for the whole room. The exit code is 1 if there are errors.
//
// It checks what can be known by looking. Whether she really gets somewhere is what explore.mjs finds out.
import { parseArgs } from 'node:util'
import { createWorld } from '../../src/lands/kit/world.js'
import { lands as places } from '../../src/lands/places.js'
import { outdoors } from '../../src/lands/road/ground.js'
import * as travel from '../../src/lands/stops/index.js'
import { wide, tall, size, colOf, rowOf, leftOf, topOf, patchOf } from '../../src/lands/kit/tiles.js'
import { solid, ledge, water, climb, thorn, air, veil } from '../../src/lands/kit/tiles.js'
import { load, loadAll, placeName, plansOf, planAt, started } from './read.mjs'
import { signalsOf, textsOf, keeps } from './specs.mjs'

const signs = /^[.:,?#=%&@+\-_~|!$;^*/\\[\]]$/
const letter = /^[a-zA-Z0-9]$/
const matter = { '#': 1, '/': 1, '\\': 1, '=': 2, '[': 2, ']': 2, '%': 3, '&': 4, '@': 5, '+': 6 }
const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many)

/**
 * All problems of one land, errors first: `{ land, room, col, row, square, kind, grave, text }`, where
 * `square` is the same place counted in the land. `source` is the text of its files, `others` are the other
 * lands as read.mjs loads them.
 */
export function check(def, { source = '', others = [] } = {}) {
  const problems = []
  const plans = plansOf(def)
  const col0 = colOf(def.at?.[0] ?? 0)
  const row0 = rowOf(def.at?.[1] ?? 0)

  function add(kind, grave, plan, col, row, text) {
    const spot = col + ',' + row
    const fine = plan?.room.fine ?? []
    if (fine.includes(kind) || fine.includes(kind + ' ' + spot)) return
    const square = plan ? [plan.col - col0 + col, plan.row - row0 + row] : [col, row]
    problems.push({ land: def.id, room: plan?.name ?? null, col, row, square, kind, grave, text })
  }
  const tell = {
    /** About a square of a room, counted in that room. */
    room: (kind, grave, plan, col, row, text) => add(kind, grave, plan, col, row, text),
    /** About a square of the land. */
    spot(kind, grave, col, row, text) {
      const plan = planAt(plans, col0 + col, row0 + row)
      add(
        kind,
        grave,
        plan,
        plan ? col0 + col - plan.col : col,
        plan ? row0 + row - plan.row : row,
        text,
      )
    },
    /** About something in the world. */
    thing: (kind, grave, it, text) =>
      tell.spot(
        kind,
        grave,
        (it.col ?? colOf(it.homeX)) - col0,
        (it.row ?? rowOf(it.homeY - 1)) - row0,
        text,
      ),
  }

  placed(def, plans, tell)
  for (const plan of plans) written(def, plan, tell)
  for (const { text, why, plan, at = [0, 0] } of textsOf(def))
    tell.room('text', true, plan, ...at, 'the text "' + text.slice(0, 24) + '" ' + why)
  signals(def, source, others, tell)
  if (
    !problems.some(
      (one) => one.grave && ['size', 'sign', 'letter', 'overlap', 'grid'].includes(one.kind),
    )
  ) {
    const site = survey(def, others, tell)
    if (site) for (const look of looks) look(site, tell)
  }
  return problems.sort((a, b) => Number(b.grave) - Number(a.grave))
}

// ---- the text itself

function placed(def, plans, tell) {
  if (!def.rooms) return
  if (def.at[0] % size || (def.at[1] - 4) % size)
    tell.room(
      'grid',
      true,
      null,
      0,
      0,
      'its origin ' + def.at + ' is off the grid (x = 16k, y = 16k + 4)',
    )
  for (const [n, one] of plans.entries())
    for (const other of plans.slice(0, n))
      if (
        one.col < other.col + other.cols &&
        other.col < one.col + one.cols &&
        one.row < other.row + other.rows &&
        other.row < one.row + one.rows
      )
        tell.room('overlap', true, one, 0, 0, 'lies over room ' + other.name)
  const place = places.find((one) => one.id === def.id)
  if (!place) return
  const right = leftOf(Math.max(...plans.map((p) => p.col + p.cols)))
  const bottom = topOf(Math.max(...plans.map((p) => p.row + p.rows)))
  const [left, top] = def.at
  if (place.left !== left || place.top !== top || place.right !== right || place.bottom !== bottom)
    tell.room(
      'place',
      true,
      null,
      0,
      0,
      'its rooms fill ' +
        [left, top, right, bottom] +
        ', but places.js says ' +
        [place.left, place.top, place.right, place.bottom],
    )
  for (const other of places)
    if (
      other !== place &&
      other.left < place.right &&
      other.right > place.left &&
      other.top < place.bottom &&
      other.bottom > place.top
    )
      tell.room('place', true, null, 0, 0, 'lies over ' + other.id + ' in places.js')
}

function written(def, plan, tell) {
  const { room, map, rows } = plan
  const lengths = new Map()
  for (const row of map) lengths.set(row.length, (lengths.get(row.length) ?? 0) + 1)
  const [usual] = [...lengths].sort((a, b) => b[1] - a[1])[0]
  const across = Math.max(1, Math.round(usual / wide)) * wide
  for (const [j, row] of map.entries()) {
    const over = row.length - across
    if (over)
      tell.room(
        'size',
        true,
        plan,
        Math.min(row.length, across),
        j,
        'has ' +
          count(row.length, 'sign') +
          ' instead of ' +
          across +
          ', ' +
          Math.abs(over) +
          (over > 0 ? ' too many' : ' too few'),
      )
  }
  if (rows % tall)
    tell.room(
      'size',
      true,
      plan,
      0,
      rows - 1,
      'has ' + count(rows, 'row') + ', not ' + tall + ' or a multiple',
    )

  const used = new Set()
  const stuffs = new Set()
  for (const [j, row] of map.entries())
    for (const [i, char] of [...row].entries()) {
      if (matter[char]) stuffs.add(char)
      if (letter.test(char)) {
        if (!used.has(char) && room.things?.[char] === undefined)
          tell.room(
            'letter',
            true,
            plan,
            i,
            j,
            'names ' + char + ', but the room has no thing called that',
          )
        used.add(char)
      } else if (!signs.test(char))
        tell.room('sign', true, plan, i, j, 'the sign ' + JSON.stringify(char) + ' means nothing')
    }
  for (const name of Object.keys(room.things ?? {}))
    if (!used.has(name))
      tell.room('letter', true, plan, 0, 0, 'the thing ' + name + ' is nowhere in the map')
  const { materials, backs } = def.look ?? {}
  for (const char of stuffs)
    if (materials && !materials[matter[char]])
      tell.room(
        'matter',
        true,
        plan,
        0,
        0,
        'uses ' + char + ', but look.materials has no ' + matter[char],
      )
  if (room.back && !backs?.[room.back])
    tell.room('matter', true, plan, 0, 0, 'wants the wall ' + room.back + ', but look.backs has none')

  for (const patch of [room.then ?? [], ...Object.values(room.pages ?? {})].flat()) {
    const [col, row] = patch.at
    const lines = patchOf(patch.map)
    for (const [j, line] of lines.entries())
      for (const [i, char] of [...line].entries()) {
        if (char === ' ') continue
        if (letter.test(char))
          tell.room('then', true, plan, col + i, row + j, 'the old page names a thing: ' + char)
        else if (!signs.test(char))
          tell.room(
            'sign',
            true,
            plan,
            col + i,
            row + j,
            'the sign ' + JSON.stringify(char) + ' means nothing',
          )
        if (col + i >= plan.cols || row + j >= rows)
          tell.room('then', true, plan, col + i, row + j, 'the old page reaches out of the room')
      }
  }
}

// ---- signals

function signals(def, source, others, tell) {
  const own = signalsOf(def, source)
  const all = others.map((one) => signalsOf(one.def, one.source))
  const short = (name) => (name.startsWith(def.id + '/') ? name.slice(def.id.length + 1) : name)
  const say = (grave, found, text) =>
    tell.room('signal', grave, found?.plan, ...(found?.at ?? [0, 0]), text)
  for (const [name, found] of own.waits) {
    if (own.sets.has(name) || all.some((one) => one.sets.has(name))) continue
    const there = [def, ...others.map((one) => one.def)].some((one) => name.startsWith(one.id + '/'))
    const text = 'something waits for the signal ' + short(name) + ', but nothing ever sets it'
    say(there, found, there ? text : text + ' yet (that land is not written)')
  }
  for (const [name, found] of own.sets)
    if (!own.waits.has(name) && !all.some((one) => one.waits.has(name)))
      say(false, found, 'the signal ' + short(name) + ' is set, but nothing waits for it')
}

// ---- the land as it stands

/** The land raised beside its neighbours and the old road, and short questions about its squares. */
function survey(def, others, tell) {
  const w = createWorld(outdoors())
  w.travel = travel
  let land
  try {
    land = w.raise(def)
  } catch (error) {
    tell.room('raise', true, null, 0, 0, 'cannot be raised: ' + error.message)
    return null
  }
  if (!land.sheet) return null
  for (const { def: other } of others) {
    if (!other.rooms || !touches(land, plansOf(other))) continue
    // A broken neighbour is reported when it is checked itself.
    try {
      w.raise(other)
    } catch {}
  }
  const { cols, rows, bits, lean, owner } = land.sheet
  const { col0, row0 } = land
  const inside = (c, r) => c >= 0 && c < cols && r >= 0 && r < rows
  const at = (c, r) => (inside(c, r) ? bits[r * cols + c] : w.plane.bitsAt(col0 + c, row0 + r))
  const firm = (c, r) => (at(c, r) & solid) > 0 || (inside(c, r) && lean[r * cols + c] !== 0)
  const open = (c, r) => !firm(c, r)
  // What is solid now may be open on another page: the old one, through the handheld, or one that comes later.
  const further = [...land.pages.values()].filter((page) => page.name !== 'now')
  const passable = (c, r) =>
    open(c, r) ||
    (inside(c, r) &&
      further.some(({ bits, lean }) => !(bits[r * cols + c] & solid) && !lean[r * cols + c]))
  const is = (c, r, bit) => (at(c, r) & bit) > 0
  const bolted = squaresOf(land)
  return {
    w,
    land,
    cols,
    rows,
    owner,
    inside,
    at,
    firm,
    open,
    passable,
    is,
    // Room for her head, and something under her feet.
    stands: (c, r) =>
      open(c, r) && open(c, r - 1) && !is(c, r, thorn) && (firm(c, r + 1) || is(c, r + 1, ledge)),
    holds: (c, r) => inside(c, r) && is(c, r, water | climb),
    // Doors and gates sit firmly in the wall around them.
    fixed: (c, r) => bolted.has(c + ',' + r),
    near: (c, r, reach = 2) =>
      land.things.filter(
        (it) =>
          Math.abs(colOf(it.homeX) - col0 - c) <= reach + it.w / size / 2 &&
          Math.abs(rowOf(it.homeY - 1) - row0 - r) <= reach + it.h / size,
      ),
    roomOf: (c, r) => (inside(c, r) ? owner[r * cols + c] : -1),
  }
}

// The squares that doors, gates and hatches fill while they are shut.
function squaresOf(land) {
  const list = new Set()
  for (const it of land.things) {
    if (!it.kind?.box || it.kind.grab || it.kind.carry || it.path) continue
    const c1 = colOf(it.homeX + it.w / 2 - 1)
    for (let c = colOf(it.homeX - it.w / 2); c <= c1; c++)
      for (let y = it.homeY - 1; y > it.homeY - it.h; y -= size)
        list.add(c - land.col0 + ',' + (rowOf(y) - land.row0))
  }
  return list
}

const touches = (land, plans) =>
  plans.some(
    (p) =>
      leftOf(p.col) <= land.right &&
      leftOf(p.col + p.cols) >= land.left &&
      topOf(p.row) <= land.bottom &&
      topOf(p.row + p.rows) >= land.top,
  )

const looks = [names, seams, islands, shelves, squeezes, gaps, brambles, loose, pockets, pits]

function names({ land }, tell) {
  const seen = new Map()
  for (const it of land.things) {
    if (!it.kind) {
      tell.thing('kind', true, it, 'the thing ' + it.name + ' has no kind')
      continue
    }
    if (seen.has(it.id)) tell.thing('id', true, it, 'the id ' + it.name + ' is used more than once')
    seen.set(it.id, it)
    const kept = it.name.includes(',') && keeps(it)
    if (kept)
      tell.thing(
        'id',
        kept === true,
        it,
        (kept === true ? 'is' : 'may be') + ' remembered in the save, but has no id of its own',
      )
  }
}

// Cuts a row of squares into runs that belong together.
function runs(length, key) {
  const list = []
  for (let n = 0; n < length; n++) {
    const k = key(n)
    if (k === null || k === false) continue
    const last = list.at(-1)
    if (last && last.end === n && last.key === k) last.end++
    else list.push({ key: k, start: n, end: n + 1 })
  }
  return list
}

/** Where a room is open at its edge, the room beyond has to be open too. */
function seams(site, tell) {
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

const placeAt = (land, c, r) => {
  const x = leftOf(land.col0 + c) + 8
  const y = topOf(land.row0 + r) + 8
  return places.find((one) => x >= one.left && x < one.right && y >= one.top && y < one.bottom)
}

/** Squares that hang together, as lists of [column, row]. `linked(from, to)` may keep two apart. */
function clumps({ cols, rows, inside }, isPart, linked = () => true) {
  const seen = new Uint8Array(cols * rows)
  const list = []
  for (let first = 0; first < seen.length; first++) {
    const start = [first % cols, Math.floor(first / cols)]
    if (seen[first] || !isPart(...start)) continue
    seen[first] = 1
    const clump = [start]
    for (const spot of clump)
      for (const next of around(...spot)) {
        const i = next[1] * cols + next[0]
        if (!inside(...next) || seen[i] || !isPart(...next) || !linked(spot, next)) continue
        seen[i] = 1
        clump.push(next)
      }
    list.push(clump)
  }
  return list
}
const around = (c, r) => [
  [c - 1, r],
  [c + 1, r],
  [c, r - 1],
  [c, r + 1],
]

/**
 * Ground has to be part of the world's ground. A rock between two tunnels is an island on paper only: it is
 * large, and other ground is close below it. What a rope, boards or a door hold is a matter of taste. The rocks
 * of a land in the sky go on below its lowest row, where clouds hide them: such a land says `sinks: true`.
 */
function islands(site, tell) {
  const { land, rows, inside, firm, is, at, fixed } = site
  const ground = (c, r) => firm(c, r) || is(c, r, veil)
  const holder = (c, r) => is(c, r, climb | ledge) || fixed(c, r)
  const rooted = (squares) =>
    squares.some(
      (spot) =>
        (land.def.sinks && spot[1] === rows - 1) ||
        around(...spot).some((n) => !inside(...n) && firm(...n)),
    )
  const held = clumps(
    site,
    (c, r) => ground(c, r) || holder(c, r),
    (a, b) => (ground(...a) && ground(...b)) || a[0] === b[0] || !((at(...a) | at(...b)) & climb),
  )
  const kept = new Set(held.filter(rooted).flatMap((list) => list.map(String)))
  for (const own of clumps(site, ground)) {
    if (rooted(own)) continue
    const part = new Set(own.map(String))
    const near = own.some(([c, r]) =>
      [2, 3, 4, 5].some((n) => !firm(c, r + 1) && firm(c, r + n) && !part.has(c + ',' + (r + n))),
    )
    if (own.length >= 40 && near) continue
    const long = count(own.length, 'square')
    if (!kept.has(String(own[0])))
      tell.spot('island', true, ...own[0], 'ground hangs in the air (' + long + ')')
    else if (own.length > 24)
      tell.spot(
        'island',
        false,
        ...own[0],
        'only a rope, boards or a door hold this ground (' + long + ')',
      )
  }
}

/** Boards are drawn with a bracket, a rope or a post at each end, if there is anything to fix them to. */
function shelves({ rows, cols, firm, is }, tell) {
  const free = (c, r, dr, most) => {
    let n = 1
    while (n < most && !firm(c, r + dr * n)) n++
    return n === most
  }
  for (let r = 0; r < rows; r++)
    for (const { start, end } of runs(cols, (c) => is(c, r, ledge))) {
      const held = [...Array(end - start).keys()]
        .map((n) => start + n)
        .filter((c) => {
          if (is(c, r, climb) || firm(c, r - 1) || firm(c, r + 1)) return true
          if (c !== start && c !== end - 1) return false
          return firm(c === start ? c - 1 : c + 1, r) || !free(c, r, -1, 13) || !free(c, r, 1, 9)
        })
      const long = 'boards ' + count(end - start, 'square') + ' wide '
      if (!held.length) {
        tell.spot('boards', true, start, r, long + 'have nothing to hang from or stand on')
        continue
      }
      const last = [start - 7, ...held, end + 6]
      const slack = last.find((c, n) => n && c - last[n - 1] > 14)
      if (slack !== undefined)
        tell.spot(
          'boards',
          false,
          slack - 8,
          r,
          long + 'have nothing to hold them for more than 14 squares',
        )
    }
}

function squeezes({ rows, cols, open, firm, is, near }, tell) {
  for (let r = 0; r < rows; r++)
    for (const { start, end } of runs(cols, (c) => open(c, r) && firm(c, r - 1) && firm(c, r + 1))) {
      const through = !firm(start - 1, r) && !firm(end, r)
      if (end - start < 2 && !through) continue
      if (is(start, r, thorn) || near(start, r, 0).length || near(end - 1, r, 0).length) continue
      const long = count(end - start, 'square') + ' long'
      tell.spot(
        'low',
        false,
        start,
        r,
        'a passage one square high (' + long + '), she needs two to crawl',
      )
    }
}

function gaps({ rows, cols, open, firm, is }, tell) {
  for (let r = 1; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const hole = open(c, r) && open(c, r + 1) && firm(c - 1, r) && firm(c + 1, r)
      const level = open(c, r - 1) && open(c - 1, r - 1) && open(c + 1, r - 1)
      if (hole && level && !is(c, r, climb | water | ledge) && !is(c, r + 1, climb | ledge))
        tell.spot('gap', false, c, r, 'a gap one square wide in the floor')
    }
}

/** Thorns wind her back to where she last stood firmly, so there has to be such a place. */
function brambles(site, tell) {
  const { is, open, stands } = site
  for (const thorns of clumps(site, (c, r) => is(c, r, thorn))) {
    const seen = new Set()
    const list = thorns.map((spot) => [...spot, 0])
    let safe = false
    for (const [c, r, far] of list) {
      safe = stands(c, r) && thorns.every((t) => Math.hypot(t[0] - c, t[1] - r) >= 3)
      if (safe || far > 16) break
      for (const [i, j] of around(c, r)) {
        const key = i + ',' + j
        if (seen.has(key) || !open(i, j) || is(i, j, thorn)) continue
        seen.add(key)
        list.push([i, j, far + 1])
      }
    }
    if (!safe) tell.spot('thorns', true, ...thorns[0], 'thorns without safe ground before them')
  }
}

/** A thing that is not `free` is set on the ground or on the roof. This finds those that missed it. */
function loose({ w, land }, tell) {
  const { filled, boards } = w.plane
  for (const it of land.things) {
    const { homeX: x, homeY: y } = it
    const old = it.era === 'then'
    if (it.col === undefined || it.free || it.dy || w.plane.wet(x, y - 8, old)) continue
    if (it.hang ? filled(x, y - 1, y, old) : filled(x, y, y + 1, old) || boards(x, y, old)) continue
    const carried = land.things.some(
      (o) => o !== it && Math.abs(o.homeX - x) <= o.w / 2 && Math.abs(o.homeY - o.h - y) <= 4,
    )
    if (carried) continue
    const text = it.hang ? 'hangs from nothing' : 'stands on nothing'
    tell.thing('float', false, it, 'the thing ' + it.name + ' ' + text + ' (or say free: true)')
  }
}

const helpful = ({ kind = {} }) => !!(kind.use || kind.box || kind.push || kind.hold)

/** Open corners that nothing leads to. */
function pockets(site, tell) {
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
function pits(site, tell) {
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
  const largest = Math.max(...members.map((list) => list.length))
  for (const [n, list] of members.entries()) {
    if (leaves[n] || !entered[n] || list.length === largest) continue
    if (list.some((one) => near(...spots[one]).some(helpful))) continue
    tell.spot(
      'pit',
      true,
      ...spots[list[0]],
      'she can get in here but not out again (' + count(list.length, 'square') + ')',
    )
  }
}

/** Which places lead to each other in both directions (Tarjan), as a number for every place. */
export function circles(ways) {
  const order = new Int32Array(ways.length).fill(-1)
  const low = new Int32Array(ways.length)
  const group = new Int32Array(ways.length).fill(-1)
  const path = []
  let clock = 0
  let groups = 0
  for (let root = 0; root < ways.length; root++) {
    if (order[root] >= 0) continue
    const calls = [[root, 0]]
    while (calls.length) {
      const call = calls.at(-1)
      const [n, next] = call
      if (!next) {
        order[n] = low[n] = clock++
        path.push(n)
      }
      if (next < ways[n].length) {
        call[1]++
        const to = ways[n][next]
        if (order[to] < 0) calls.push([to, 0])
        else if (group[to] < 0) low[n] = Math.min(low[n], order[to])
        continue
      }
      calls.pop()
      if (calls.length) low[calls.at(-1)[0]] = Math.min(low[calls.at(-1)[0]], low[n])
      if (low[n] !== order[n]) continue
      let one
      do {
        one = path.pop()
        group[one] = groups
      } while (one !== n)
      groups++
    }
  }
  return group
}

/** One line of the report. */
export const sentence = ({ land, room, col, row, square, text, kind }) =>
  land +
  (room === null ? '' : ', ' + placeName(room, col, row, square)) +
  ': ' +
  text +
  ' [' +
  kind +
  ']'

/** Problems as lines. What is wrong in the same way all over a room is said once. */
export function report(problems) {
  const alike = new Map()
  for (const one of problems) {
    const key = [one.room, one.kind, one.text].join('/')
    alike.set(key, [...(alike.get(key) ?? []), one])
  }
  return [...alike.values()].map(([first, ...more]) => {
    if (!more.length) return sentence(first)
    const places = more.slice(0, 8).map((one) => one.col + ',' + one.row)
    const rest = more.length > 8 ? ' and ' + (more.length - 8) + ' more' : ''
    return sentence(first) + ' and the same at ' + places.join(' ') + rest
  })
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { bench: { type: 'string' }, quiet: { type: 'boolean' } },
  })
  const all = await loadAll()
  const chosen = values.bench
    ? [await load(values.bench, true)]
    : positionals.length
      ? await Promise.all(positionals.map((id) => load(id)))
      : all
  let errors = 0
  for (const { def, source } of chosen) {
    const others = all.filter((one) => one.def.id !== def.id)
    const problems = check(def, { source, others })
    const grave = problems.filter((one) => one.grave)
    const mild = problems.filter((one) => !one.grave)
    errors += grave.length
    for (const line of report(grave)) console.log('error    ' + line)
    if (!values.quiet) for (const line of report(mild)) console.log('warning  ' + line)
    console.log(def.id + ': ' + count(grave.length, 'error') + ', ' + count(mild.length, 'warning'))
  }
  process.exitCode = errors ? 1 : 0
}

if (started(import.meta)) await main()
