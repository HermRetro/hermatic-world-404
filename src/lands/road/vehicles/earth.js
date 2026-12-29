import { winch } from '../../../trails/regions/whispering-pines.js'
import * as art from '../../kit/parts/rides/art.js'
import { up } from '../../kit/parts/creatures/mole.js'
import { footAt } from '../../kit/parts/rides/path.js'
import { staves } from '../../kit/parts/rides/bucket.js'
import { write } from '../../kit/text/write.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { signs } from '../texts.js'
import { gantry, lift, pane, top, twinY } from './shaft.js'

// The moles' own bucket, down to Root Hollow. One of them turns the crank at the top, and a basket of stones
// comes the other way. Halfway down somebody has a kitchen.
const R = Math.round
const { iron, wood } = art
const high = winch.height
const kitchen = { x: 2, y: 96 }

const back = art.sprite(34, 56, (b) => {
  b.line(ink, 4, 36, 16, 5, 3)
  b.line(ink, 29, 36, 17, 5, 3)
  b.line(iron.light, 5, 36, 17, 5)
  b.line(iron.face, 29, 36, 18, 5)
  b.disk(ink, 17, 4, 4)
  b.disk(iron.light, 17, 4, 3)
  b.disk(ink, 17, 4, 1)
  b.d(ink, 2, 35, 30, 10)
  b.d(wood.deep, 3, 36, 28, 9)
})
const front = art.sprite(34, 56, (b) => {
  staves(b, 3, 39, 28, 15)
  // Clods of earth along the rim that nobody has ever got off.
  for (const [u, n] of [
    [4, 5],
    [12, 4],
    [23, 6],
  ]) {
    b.d('#603449', u, 38, n, 3)
    b.d('#bf7161', u, 38, n - 1, 1)
  }
  b.d(ink, 2, 45, 30, 4)
  b.d(iron.face, 2, 46, 30, 2)
  b.d(iron.light, 2, 46, 10, 1)
})
const basket = art.sprite(22, 40, (b) => {
  b.line(iron.dark, 3, 22, 11, 3)
  b.line(iron.dark, 18, 22, 11, 3)
  for (const [u, v, r] of [
    [7, 21, 4],
    [14, 20, 5],
    [10, 17, 4],
  ]) {
    b.disk(ink, u, v, r + 1)
    b.disk('#555073', u, v, r)
    b.d('#8993ae', u - 2, v - r + 1, 3)
  }
  staves(b, 2, 24, 18, 13)
})

export const earth = lift({
  soil: 'red',
  bore: { w: 70, x: -11 },
  seat: { y: 4 },
  run: 'chain',
  stride: 26,
  depart: (it, w) => w.noise('ratchet', it.x, it.y),
  track(b, it, from, to) {
    const y = top(it) + kitchen.y
    if (y < top(it) + from - 80 || y > top(it) + to + 80) return
    const x = it.ends[0].x + kitchen.x
    pane(b, x, y, 26, 18)
    // A pot on the stove, its lid not quite on.
    b.d(ink, x - 6, y - 8, 12, 8)
    b.d(iron.face, x - 5, y - 7, 10, 7)
    b.d(iron.light, x - 5, y - 7, 3, 6)
    b.d(ink, x - 7, y - 10, 13, 2)
    b.d(cream, x - 1, y - 12, 2, 2)
    b.d(ink, x - 27, y + 9, 52, 25)
    b.d(wood.face, x - 26, y + 10, 50, 23)
    b.d(peach, x - 26, y + 10, 50, 1)
    // The chain runs down between the words.
    const [soup, not, yet] = signs.soup.split(' ')
    const u = it.ends[0].x
    write(b, soup, u - 4, y + 13, { font: 'small', align: 'right', color: ink })
    write(b, not, u - 4, y + 22, { font: 'small', align: 'right', color: ink })
    write(b, yet, u + 4, y + 22, { font: 'small', color: ink })
  },
  live(it, b, w, t) {
    const { x } = it.ends[0]
    const y = top(it)
    emit(b.ctx, x + kitchen.x, y + kitchen.y - 9, 46, undefined, 0.9)
    // Steam from under the lid.
    for (let i = 0; i < 3; i++) {
      const rise = w.reduced ? i * 4 : (t * 6 + i * 4) % 12
      b.d('#ffe7bd', R(x + kitchen.x + 3 + Math.sin(rise * 0.6 + i)), R(y + kitchen.y - 9 - rise), 2, 1)
    }
    gantry(b, w, it.ends[0], high, 27)
    art.chain(b, x, y - high + 6, it.y - 52, it.y)
    art.chain(b, x - 26, y - high + 6, twinY(it) - 36, -it.y)
    basket(b.ctx, x - 26, twinY(it))
    art.wheel(b, x - 13, y - high + 6, 13, it.y / 13, iron, 6)
    miner(b, it, w)
  },
  paint: (it, b) => back(b.ctx, it.x, it.y + 1),
  near: (it, b) => front(b.ctx, it.x, it.y + 1),
})

// He turns the crank from the edge of the steps, up to his waist in his own hill.
function miner(b, it, w) {
  const { x, y } = it.ends[0]
  const u = x - 46
  const v = footAt(w, u, y, 24) ?? y
  const turn = it.y / 13
  const nod = it.v > 5 && !w.reduced ? R(Math.sin(turn) * 1.5) : 0
  up(b, u - 6, v - 1 + nod, 1)
  b.d(ink, u + 4, v - 17, 4, 18)
  b.d(iron.face, u + 5, v - 16, 2, 17)
  const [a, c] = [u + 6 + R(Math.cos(turn) * 6), v - 14 + R(Math.sin(turn) * 6)]
  b.line(ink, u + 6, v - 14, a, c, 3)
  b.line(iron.light, u + 6, v - 14, a, c)
  b.d(peach, a - 1, c - 1, 3, 3)
  b.disk('#603449', u - 6, v + 1, 9, 3)
  b.d('#bf7161', u - 12, v - 2, 11)
}
