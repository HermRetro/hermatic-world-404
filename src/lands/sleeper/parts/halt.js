import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'
import { lineOf } from '../line.js'
import { moving } from './moving.js'
import { pair } from './wanting.js'

// What changes at Little Wanting. Before anybody has got off there it is a platform with a board whose two halves
// have slid apart; afterwards the name stands in one piece, and somebody lives there.
const [little, wanting] = signs.halt.split(' ')

const hut = still(92, 84, ({ d }) => {
  for (let v = 0; v < 24; v++) {
    const half = 14 + v * 1.4
    d(ink, 46 - half - 1, v, 2 * half + 2, 1)
    d(v % 6 === 5 ? '#6d3746' : v % 6 < 2 ? '#c75b55' : '#9f4a4c', 46 - half, v, 2 * half, 1)
  }
  d(ink, 7, 24, 78, 60)
  d('#a5643c', 8, 25, 76, 59)
  for (let x = 14; x < 84; x += 9) d('#7c4650', x, 25, 1, 59)
  d('#ed965b', 8, 25, 76, 1)
  // The door, and a mat in front of it that a pair of boots fits on.
  d(ink, 13, 40, 24, 44)
  d('#4a6a72', 14, 41, 22, 43)
  d('#7fa0a0', 14, 41, 22, 1)
  d('#ffcc87', 32, 62, 2, 3)
  d(ink, 46, 38, 32, 26)
  d('#ed965b', 47, 39, 30, 24)
  d(peach, 49, 41, 26, 20)
  d(ink, 61, 39, 2, 24)
  d(ink, 47, 50, 30, 2)
  // Under the window hangs a box.
  d(ink, 43, 66, 38, 9)
  d('#7c4650', 44, 67, 36, 7)
  d(ink, 60, 0, 1, 1)
})

const flower = ({ d }, x, y, n, tall) => {
  d('#3f7f7a', x, y - tall, 1, tall)
  d(['#f0a0a8', peach, '#c99ae0'][n % 3], x - 1, y - tall - 2, 3, 3)
}

// Out of the window comes a sleeve, and at its end a small can.
function hand(b, x, y, t, still) {
  const u = (t * 0.11) % 1
  const out = still ? 1 : Math.max(0, Math.min(1, 3 - Math.abs(u - 0.4) * 12))
  if (out <= 0) return
  const { d } = b
  const long = Math.round(15 * out)
  d(ink, x, y - 1, long + 2, 7)
  d('#4a4468', x, y, long, 5)
  if (out < 0.9) return
  const v = x + long
  d(peach, v, y, 4, 4)
  d(ink, v + 3, y - 1, 10, 9)
  d('#5d8a5e', v + 4, y, 8, 7)
  b.line('#5d8a5e', v + 11, y + 4, v + 16, y + 1, 2)
  for (let n = 0; n < 3; n++) {
    const fall = (still ? n / 3 : (t * 1.6 + n / 3) % 1) * 13
    d('#a9d3d8', v + 16 + n, y + 2 + Math.round(fall), 1, 3)
  }
}

function board(b, x, y, apart) {
  const { d } = b
  for (const [side, text, wide] of /** @type {[number, string, number][]} */ ([
    [-1, little, 34],
    [1, wanting, 42],
  ])) {
    const left = side < 0 ? x - wide - apart : x + apart
    d(ink, side < 0 ? left + 3 : left + wide - 6, y - 52, 3, 52)
    d(ink, left - 1, y - 55, wide + 2, 13)
    d('#41234b', left, y - 54, wide, 11)
    d('#ffcc87', left, y - 54, wide, 1)
    write(b, text, left + 5, y - 51, { font: 'small', color: cream })
  }
}

/** Behind whoever stands on the platform. */
export const halt = (land) => ({
  ...moving({
    id: 'halt-board',
    land,
    of: 'h',
    col: 8,
    row: 17,
    span: 384,
    draw(b, x, y, it, w, t) {
      const home = !!w.on(it.land, 'arrival')
      if (lineOf(it.land).hailed>0) {
        b.d(ink, x+166, y-45, 2, 45)
        for(let dy=0;dy<12;dy++)b.d(dy<4?cream:'#e37556',x+168,y-45+dy,16-Math.abs(dy-6),1)
      }
      board(b, x + 292, y, home && !it.land.state.outing ? 0 : home ? 4 : 16)
      if (!home || it.land.state.outing) return
      hut(b.ctx, x + 98, y)
      for (let n = 0; n < 9; n++) flower(b, x + 98 + n * 4, y - 18, n, 4 + ((n * 5) % 4))
      emit(b.ctx, x + 114, y - 34, 52, 0xffb070, 0.8)
      pair(b, x + 82, y)
      hand(b, x + 108, y - 40, t, w.reduced)
    },
  }),
  layer: -1,
})
