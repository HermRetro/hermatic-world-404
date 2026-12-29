import * as art from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// The Larder beside the earth bucket. It smells of ham, somebody has eaten here lately, and behind the wall they
// are being sung to sleep.
const R = Math.round
const floor = 340

const jars = [
  ['#be5152', '#d97a63'],
  ['#d2854d', '#ffcc87'],
  ['#4d7a5e', '#84ad75'],
  ['#6b4a7c', '#9a6fa0'],
]

const shelf = {
  layer: -2,
  paint(it, b) {
    const { x, y } = it
    emit(b.ctx, x + 34, y - 44, 60, undefined, 0.9)
    art.lamp(b, x + 34, y - 58)
    for (const v of [44, 27]) {
      art.boards(b, x - 46, y - v, 52, 3)
      for (let i = 0; i < 5; i++) {
        const [deep, light] = jars[(i + v) % 4]
        const u = x - 44 + i * 10
        b.d(ink, u, y - v - 12, 9, 12)
        b.d('#65818b', u + 1, y - v - 9, 7, 9)
        b.d(deep, u + 1, y - v - 7, 7, 7)
        b.d(light, u + 1, y - v - 7, 7, 1)
        b.d('#dff7ee', u + 2, y - v - 5, 1, 3)
        b.d('#8b534d', u + 1, y - v - 11, 7, 2)
        b.d(peach, u + 1, y - v - 11, 6, 1)
      }
    }
    // Two cheeses, one of them begun.
    for (const [u, r] of [
      [-36, 9],
      [-15, 8],
    ]) {
      b.d(ink, x + u - r, y - 12, 2 * r + 1, 12)
      b.d('#d2854d', x + u - r + 1, y - 11, 2 * r - 1, 10)
      b.d('#ffcc87', x + u - r + 1, y - 11, 2 * r - 1, 3)
      b.d('#ed965b', x + u - r + 1, y - 7, 2 * r - 1, 1)
    }
    b.d(ink, x - 15, y - 12, 9, 12)
    b.d(cream, x - 15, y - 10, 2, 9)
  },
}

/** A ham on a hook. It swings for a while when somebody has given it a push. */
const ham = {
  touchedBy:{bobbin:true,umbrella:true},
  layer: 1,
  sign: { x: 0, y: -10 },
  start(it) {
    it.pushed = -9
  },
  prompt: () => prompts.poke,
  use(it, w) {
    it.pushed = w.time
    w.noise('creak', it.x, it.y)
    w.puff({
      x: it.x,
      y: it.y - 6,
      wide: 6,
      count: 3,
      spread: 10,
      gravity: 200,
      colors: ['#ffcc87', '#bf7161'],
    })
    return 'operate'
  },
  paint(it, b, w) {
    const since = w.time - it.pushed
    const sway = w.reduced || since > 3 ? 0 : Math.sin(since * 6) * 5 * (1 - since / 3)
    const [x, y] = [it.x, it.y - 40]
    const u = R(x + sway)
    b.line(ink, x, y, u, y + 14, 3)
    b.line('#a9a2c0', x, y, u, y + 14)
    b.disk(ink, u, y + 25, 8, 11)
    b.disk('#a45658', u, y + 25, 7, 10)
    b.disk('#d97a63', u - 2, y + 24, 4, 7)
    b.d('#ffcc87', u - 4, y + 18, 2, 6)
    b.d(ink, u - 1, y + 13, 4, 4)
    b.d(cream, u, y + 14, 2, 3)
    b.d(cream, u - 3, y + 30, 6, 2)
  },
}

/** Sit where the crumbs are, and the beginning of the lullaby comes through the wall. */
const crumbs = {
  layer: 0,
  step(it, w) {
    const { hero: h } = w
    const print=w.gear.tools.pocket.print
    const on=print && Math.hypot(print.x-it.x,print.y-it.y)<18 && w.time-print.at>1.2
    if (w.time < (it.next ?? 0) || !(on || h.sit > 1.2 && Math.hypot(h.x-it.x,h.y-it.y)<40)) return
    it.next = w.time + 9
    w.call('tune:lullaby', it.x - 60, it.y - 20, it, 120)
    done(w, it)
  },
  paint(it, b, w) {
    for (const [u, v] of [
      [-9, 1],
      [-4, 2],
      [0, 1],
      [3, 2],
      [8, 1],
      [12, 2],
    ])
      b.d(v > 1 ? '#ffcc87' : '#bf7161', it.x + u, it.y - v, 2, 1)
    // The crack in the wall glows a little from then on.
    if (!w.kept(it)) return
    emit(b.ctx, it.x + 26, it.y - 16, 22, undefined, 0.8)
    b.line('#ffcc87', it.x + 24, it.y - 24, it.x + 28, it.y - 10)
  },
}

export const larder = [
  { kind: shelf, x: -1422, y: floor, w: 96, h: 64 },
  { kind: ham, id: 'ham', x: -1403, y: floor - 22, w: 16, h: 36, free: true },
  { kind: crumbs, id: 'larder', x: -1424, y: floor, w: 30, h: 8 },
]
