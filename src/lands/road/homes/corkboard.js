import { ink, rose, peach, cream } from '../../../art/brush.js'
import { pack } from '../../../stream/library.js'
import { speck } from '../../kit/paint/raster.js'
import { handOf } from '../../kit/text/pages.js'
import { sheets } from '../../kit/text/paper.js'

// The board of cork in the cellar of the cabin: Pim's postcards, letters she still has to take to somebody, and the
// loose leaves of the five books. Between the first two cards that came somebody has drawn a string.
const R = Math.round
const board = { w: 82, h: 46 }
const [cards, letters, leaves] = [8, 5, 9]

const named = (w, sort) => [...w.found].filter((name) => name.startsWith(sort + ':'))
const held = (w) => ({
  cards: named(w, 'sent'),
  letters: named(w, 'letter').filter((name) => !w.found.has('sent:' + name.slice(7))),
  leaves: named(w, 'page'),
})

function surface({ d }, x, y, w, h) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d('#98544e', x, y, w, h)
  d(peach, x, y, w, 1)
  d(rose, x, y, 1, h)
  d('#603449', x + 2, y + 2, w - 4, h - 4)
  d('#8a5c44', x + 3, y + 3, w - 6, h - 6)
  for (let i = 0; i < (w * h) / 40; i++)
    d(
      i % 2 ? '#a87553' : '#6d4538',
      x + 3 + R(speck(i, 1, 71) * (w - 8)),
      y + 3 + R(speck(i, 2, 71) * (h - 7)),
      1 + (i % 2),
      1,
    )
}

const pins = ['#d9655a', '#efa855', '#99e3ca']
function pin({ d }, x, y, n) {
  d(ink, x, y, 2, 2)
  d(pins[n % 3], x, y)
}

// A card is an evening over roofs, each with its lit window somewhere else.
function card({ d }, x, y, n) {
  d('#4b302d', x, y + 1, 13, 9)
  d(cream, x, y, 12, 9)
  for (const [i, tone] of ['#4f3d6f', '#955a74', '#e98a5c'].entries()) d(tone, x + 1, y + 1 + i, 10, 1)
  d('#33274a', x + 1, y + 4, 10, 4)
  for (const u of [1, 5, 8]) d('#4a3560', x + u, y + 3 + ((u + n) % 2), 3, 2)
  d('#ffc870', x + 2 + ((n * 3) % 8), y + 5, 1, 2)
  pin({ d }, x + 5, y - 1, n)
}
function envelope({ d }, x, y, n) {
  d('#4b302d', x, y + 1, 13, 8)
  d('#f3dcc0', x, y, 12, 8)
  for (let i = 0; i < 6; i++) d('#c79c86', x + i, y + (i >> 1), 1)
  for (let i = 0; i < 6; i++) d('#c79c86', x + 11 - i, y + (i >> 1), 1)
  d('#d9655a', x + 5, y + 3, 2, 2)
  pin({ d }, x + 6, y - 1, n + 1)
}
function sheet({ d }, x, y, name, n) {
  const [face, lit, shade] = sheets[handOf(name)].tones
  d('#4b302d', x, y + 1, 9, 11)
  d(face, x, y, 8, 11)
  d(lit, x, y, 8, 1)
  d(shade, x, y + 10, 8, 1)
  for (let v = 3; v < 9; v += 2) d(shade, x + 1, y + v, 6 - ((v + n) % 3), 1)
  pin({ d }, x + 3, y - 1, n + 2)
}

const tilt = (n) => R(speck(n, 3, 72) * 2) - 1
const cardAt = (n) => [6 + (n % 4) * 14 + tilt(n + 9), 6 + (n >> 2) * 12 + tilt(n)]
const sheetAt = (n) => [n < 3 ? 64 + tilt(n) * 2 : 6 + (n - 3) * 10, n < 3 ? 5 + n * 12 : 31 + tilt(n)]

/** As it hangs on the wall. What finds no place any more lies in her journal. */
export function corkboard(b, x, y, w) {
  surface(b, x, y, board.w, board.h)
  const has = held(w)
  for (const [n, name] of has.leaves.slice(0, leaves).entries()) {
    const [u, v] = sheetAt(n)
    sheet(b, x + u, y + v, name, n)
  }
  for (const n of has.letters.slice(0, letters).keys())
    envelope(b, x + 8 + ((n * 14) % 56), y + 24 + tilt(n), n)
  for (const n of has.cards.slice(0, cards).keys()) card(b, x + cardAt(n)[0], y + cardAt(n)[1], n)
  if (has.cards.length > 1)
    string(b, [x + cardAt(0)[0] + 6, y + cardAt(0)[1]], [x + cardAt(1)[0] + 6, y + cardAt(1)[1]], 3)
  else if (has.cards.length) b.d('#c8434f', x + cardAt(0)[0] + 6, y + cardAt(0)[1] + 1, 1, 14)
}

function string({ d }, [x, y], [X, Y], sag) {
  for (let u = x; u <= X; u++) {
    const p = (u - x) / (X - x)
    d('#c8434f', u, R(y + (Y - y) * p + sag * 4 * p * (1 - p)))
  }
}

/**
 * The same from near by. Pim's cards make one picture together, so they hang in his order as in the post office;
 * beside them, as many as fit, letters and leaves.
 */
export function collection(b, w, W, H) {
  const { ctx } = b
  const has = held(w)
  const post = pack('books')?.pinboard
  const [wide, high] = [Math.min(W - 12, 460), Math.min(H - 60, 232)]
  const [x, y] = [R((W - wide) / 2), R(H * 0.45 - high / 2)]
  surface(b, x, y, wide, high)
  const n = wide >= 260 && high >= 200 ? 2 : 1
  const size = post?.size ?? { w: 116, h: 96 }
  const [left, top] = [x + R((wide - size.w * n) / 2), y + R((high - size.h * n) / 2)]
  if (post) {
    ctx.save()
    ctx.translate(left, top)
    ctx.scale(n, n)
    post.board(b, 0, 0, (who) => w.found.has(who === 'leaf' ? 'sent:ash' : 'sent:' + who))
    ctx.restore()
  }
  const room = R((left - x - 8) / (n * 14))
  const down = Math.floor((high - 12) / (n * 14))
  const put = (i, side, paint) => {
    const [col, row] = [i % room, Math.floor(i / room)]
    if (row >= down) return
    ctx.save()
    ctx.translate((side ? left + size.w * n + 6 : x + 8) + col * n * 14, y + 10 + row * n * 14)
    ctx.scale(n, n)
    paint(tilt(i + side * 40))
    ctx.restore()
  }
  if (room < 1) return
  for (const i of has.letters.keys()) put(i, 0, (v) => envelope(b, 0, v, i))
  for (const [i, name] of has.leaves.entries()) put(i, 1, (v) => sheet(b, 1, v, name, i))
}
