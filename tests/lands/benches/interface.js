import { look } from '../../helpers/look.js'
import { places } from '../../../src/lands/places.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { door } from '../../../src/lands/kit/parts/gates/door.js'
import { note } from '../../../src/lands/kit/parts/notes/note.js'
import { sign } from '../../../src/lands/kit/parts/notes/sign.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'

const rows = (n, row) => Array(n).fill(row)
const row = (inside) => '#' + inside.padEnd(38, '.') + '#'

// One room with something for each mark of the map, and what there is to read.
const first = {
  at: [0, 0],
  name: 'Front Room',
  map: [
    ...rows(3, '#'.repeat(40)),
    ...rows(8, '.'.repeat(40)),
    ...rows(4, '#' + '.'.repeat(33) + '|' + '.'.repeat(5)),
    row('..f...n....s....q.....c......d...|').slice(0, 39) + '.',
    ...rows(4, '#'.repeat(34) + '|' + '#'.repeat(5)),
  ].join('\n'),
  things: {
    f: campfire({ id: 'fire-1' }),
    n: note({ id: 'page:nell-1', lies: 'leaning' }),
    s: sign({ text: 'Mind the step' }),
    q: square({ id: 'square-1', from: 'grass', home: 'gap-1' }),
    c: crate(),
    d: door({ when: 'never', id: 'door-1' }),
  },
}

// Low, so that she stands far down in the picture, with water and boards.
const second = {
  at: [1, 0],
  name: 'Low Room',
  map: [
    ...rows(5, '#'.repeat(40)),
    ...rows(6, '.'.repeat(40)),
    ...rows(4, '.'.repeat(10) + '-'.repeat(8) + '.'.repeat(22)),
    '.'.repeat(24) + '~'.repeat(8) + '.'.repeat(8),
    ...rows(4, '#'.repeat(24) + '~'.repeat(8) + '#'.repeat(8)),
  ].join('\n'),
}

/** The land she stands in. */
export default { id: 'interface', at: [48000, 6404], look, rooms: [first, second] }

// Caves of nobody in particular: every room differs, and all of them lead on.
function cave(cols, lines, seed) {
  const wide = cols * 40
  const tall = lines * 20
  const bits = []
  for (let r = 0; r < tall; r++) {
    let text = ''
    for (let c = 0; c < wide; c++) {
      const floor = 14 + Math.round(3 * Math.sin((c + seed) * 0.11 + Math.floor(r / 20)))
      const roof = 5 + Math.round(3 * Math.sin((c - seed) * 0.17))
      const v = r % 20
      const shaft =
        c % 40 > 17 && c % 40 < 22 && (Math.floor(c / 40) + Math.floor(r / 20) + seed) % 3 === 0
      const rope = shaft && c % 40 === 19
      const edge = !c || !r || c === wide - 1 || r === tall - 1
      if (edge) text += '#'
      else if (v > roof && v < floor) text += v === 9 && c % 23 < 6 ? '-' : '.'
      else text += rope ? '|' : shaft ? '.' : v === floor && c % 31 > 24 ? '~' : '#'
    }
    bits.push(text)
  }
  return Array.from({ length: cols * lines }, (_, n) => {
    const [i, j] = [n % cols, Math.floor(n / cols)]
    const map = bits.slice(j * 20, j * 20 + 20).map((line) => line.slice(i * 40, i * 40 + 40))
    return { at: [i, j], map: map.join('\n') }
  })
}

/** The lands of the world but the Burrows, each filled with caves, for the map. */
export const country = places
  .filter(({ id }) => id !== 'burrows')
  .map((sight, seed) => {
    const { id, left, top, right, bottom } = sight
    const rooms = cave((right - left) / 640, (bottom - top) / 320, seed)
    return { sight, land: { id, at: [left, top], look, rooms } }
  })

/** Every room of all of them, as a save remembers it. */
export const everywhere = country.flatMap(({ land }) => land.rooms.map(({ at }) => land.id + ':' + at))
