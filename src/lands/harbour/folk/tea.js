import { ink } from '../../../art/brush.js'
import { person } from '../../kit/parts/folk/person.js'
import { at } from '../../kit/place.js'
import { little } from '../look/flags.js'
import { people as words } from '../texts.js'
import { aboard } from './follow.js'

// Once both have had their letters they spend the evening in the house in the middle: each comes in by the own door,
// they sit down back to back, and there is a cake on the table with two flags in it.
const R = Math.round
const evening = (hour) => hour > 18.5 || hour < 5.5
const seen = (h, x, y) => Math.abs(h.x - x) < 370 && Math.abs(h.y - y) < 220

/** Whether the two of them sit in the house. */
export const teaTime = (land) => !!land.state.tea

const cake = {
  layer: 0,
  step(it, w) {
    const { land } = it
    const wish = evening(w.hour()) && w.on(land, 'sent:ada') && w.on(land, 'sent:bram')
    // Whoever comes in the evening finds them there.
    land.state.tea ??= wish
    if (wish === teaTime(land)) return
    // Nobody is seen on the way: they go while she looks elsewhere.
    const near = it.homes.some(([col, row]) => seen(w.hero, land.left + col * 16, land.top + row * 16))
    if (near || seen(w.hero, it.x, it.y)) return
    land.state.tea = wish
  },
  paint(it, b, w, t) {
    if (!teaTime(it.land)) return
    const [x, y] = [R(it.x), R(it.y) - 26]
    b.d(ink, x - 12, y - 2, 25, 2)
    b.d('#cfc6b4', x - 11, y - 2, 23, 1)
    b.d(ink, x - 9, y - 10, 19, 9)
    b.d('#c57351', x - 8, y - 9, 17, 7)
    b.d('#ead9b4', x - 8, y - 9, 17, 3)
    for (const u of [-6, -1, 5]) b.d('#ead9b4', x + u, y - 6, 2, 2)
    b.d('#7a3344', x - 8, y - 4, 17, 1)
    for (const [u, name, way] of /** @type {[number, string, number][]} */ ([
      [-5, 'kettle', -1],
      [6, 'hold', 1],
    ])) {
      b.d('#ffcc87', x + u, y - 21, 1, 12)
      little(b, name, x + u, y - 21, way, w.reduced ? 0 : t)
    }
  },
}

const guest = (who, look, aside, face) =>
  aboard(
    person({
      id: who + '-tea',
      look,
      act: 'sit',
      seat: 16,
      face,
      when: (w, it) => teaTime(it.land),
      says: [{ say: words[who].cake, hail: true }],
    }),
    aside,
  )

export const tea = [
  at(
    124,
    41,
    aboard(
      {
        id: 'tea-cake',
        kind: cake,
        homes: [
          [98, 18],
          [162, 22],
        ],
        w: 24,
        h: 30,
      },
      0,
    ),
  ),
  at(122, 41, guest('ada', 'ada', -40, -1)),
  at(126, 41, guest('bram', 'bram', 40, 1)),
].flat()
