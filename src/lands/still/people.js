import { at } from '../kit/place.js'
import { still } from '../kit/paint/decor.js'
import { person } from '../kit/parts/folk/person.js'
import { cat } from './parts/cat.js'
import { otis } from './parts/otis.js'
import { otis as look } from './look/otis.js'
import { steward } from './papers.js'
import { people } from './texts.js'

const lines = people.otis
// When the cat has come in by the Porch and lies before the fire.
const catLies = 36

// The armchair by the fire of the Porch. It has been waiting there for somebody.
const armchair = still(44, 44, ({ d }) => {
  const [ink, dark, plush, light, rim] = ['#2a2440', '#5a3142', '#8f4d49', '#c57351', '#ffcc87']
  d(ink, 5, 4, 14, 36)
  d(plush, 6, 5, 12, 33)
  d(light, 7, 6, 6, 22)
  d(rim, 6, 5, 11, 1)
  for (const v of [12, 20]) d(dark, 12, v, 2, 2)
  d(ink, 15, 27, 24, 12)
  d(dark, 16, 28, 22, 10)
  d(light, 16, 28, 22, 4)
  d(rim, 17, 28, 20, 1)
  d(ink, 9, 20, 25, 6)
  d(plush, 10, 21, 23, 4)
  d(rim, 10, 21, 23, 1)
  for (const u of [7, 34]) d(ink, u, 39, 4, 5)
})
const chairKind = { layer: -1, paint: (it, b) => armchair(b.ctx, it.x, it.y) }

/** Everybody who lives here, as far as they are needed for a riddle. */
export const residents = [
  otis(),
  at(119, 65, { kind: chairKind, w: 44, h: 44 }),
  at(
    119,
    65,
    person({
      id: 'otis-by-the-fire',
      look,
      when: (w, it) => !!it.land.state.fireside,
      seat: 15,
      dx: 2,
      act: 'work',
      job: 'reads',
      holds: 'newspaper',
      lines,
      says: [
        { line: 'slip', gives: steward, test: (w) => !w.found.has(steward.id) },
        { line: 'fire', first: true },
        { line: 'post', test: carriesPost },
        { line: 'cat', test: (w) => w.lands.get('still').kept.t > catLies },
        { line: 'cup', when: 'cup' },
        { line: 'wine', when: 'cellar' },
        { line: 'mountain', when: 'road/home-still' },
        { line: 'chair', when: 'chair' },
        { line: 'regulator', when: 'carillon' },
        { line: 'tram', when: 'tram' },
        ...lines.later,
      ],
      mutters: [{ line: 'night', quiet: true }],
    }),
  ),
  cat(),
]

function carriesPost(w) {
  return [...w.found].some((name) => name.startsWith('letter:') && !w.found.has('sent:' + name.slice(7)))
}
