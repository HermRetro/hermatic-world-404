// The rooms as they are written: how large, with which signs and letters, where they lie, and their pages.
import { lands as places } from '../../../src/lands/places.js'
import { wide, tall, size, leftOf, topOf, patchOf } from '../../../src/lands/kit/tiles.js'

const signs = /^[.:,?#=%&@+\-_~|!$;^*/\\[\]]$/
const letter = /^[a-zA-Z0-9]$/
const matter = { '#': 1, '/': 1, '\\': 1, '=': 2, '[': 2, ']': 2, '%': 3, '&': 4, '@': 5, '+': 6 }
export const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many)

export function placed(def, plans, tell) {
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

export function written(def, plan, tell) {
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

  if (room.then) patches(plan, 'then', room.then, tell)
  for (const [name, list] of Object.entries(room.pages ?? {})) patches(plan, name, list, tell)
}

/** The squares in which another page of a room differs. */
function patches(plan, page, list, tell) {
  const wrong = (kind, c, r, text) => tell.room(kind, true, plan, c, r, 'the page ' + page + ' ' + text)
  if (!Array.isArray(list)) return wrong('page', 0, 0, 'has to be a list of { at, map }')
  for (const {
    at: [col, row],
    map,
  } of list)
    for (const [j, line] of patchOf(map).entries())
      for (const [i, char] of [...line].entries()) {
        if (char === ' ') continue
        const [c, r] = [col + i, row + j]
        if (letter.test(char)) wrong('page', c, r, 'names a thing: ' + char)
        else if (!signs.test(char))
          wrong('sign', c, r, 'has the sign ' + JSON.stringify(char) + ', which means nothing')
        if (c < 0 || r < 0 || c >= plan.cols || r >= plan.rows)
          wrong('page', c, r, 'reaches out of the room')
      }
}
