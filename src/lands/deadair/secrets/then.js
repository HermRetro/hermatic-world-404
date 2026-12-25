import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { drawn } from '../../kit/text/pages.js'
import { measure, write } from '../../kit/text/write.js'
import { looks } from '../../kit/parts/folk/index.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { note } from '../../kit/parts/notes/note.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import drawings from '../drawings.js'
import { papers, signs } from '../texts.js'
import { cook, reader } from '../parts/neighbours.js'
import { xOf } from '../places.js'
import { hat, rail } from './green.js'

// The old page: a small broadcasting house in the evening. Four studios side by side on one corridor, and there have
// only ever been four people.
const era = 'then'
const R = Math.round
const written = drawn(papers, drawings)

// ---- the corridor

const doors = [67, 78, 89, 100]
const door = still(40, 56, ({ d }) => {
  d(ink, 4, 8, 32, 48)
  d('#694459', 5, 9, 30, 47)
  d('#8d4a4c', 7, 11, 26, 45)
  d('#5c344a', 10, 15, 20, 14)
  d('#ffcc87', 11, 16, 18, 12)
  d('#5c344a', 19, 16, 2, 12)
  d('#a85c50', 10, 34, 20, 17)
  d('#6d3945', 11, 35, 18, 15)
  d('#ffdc92', 28, 31, 3, 3)
  // Light under it.
  d('#fff3bb', 7, 55, 26, 1)
})
const plate = 74
const studio = {
  kind: {
    layer: -4,
    light: (it) => ({ x: it.x, y: it.y - 30, radius: 70 }),
    paint(it, b) {
      const [x, y] = [R(it.x), R(it.y)]
      door(b.ctx, x, y)
      b.d(ink, x - plate / 2, y - 72, plate, 14)
      b.d('#7a2f3a', x - plate / 2 + 1, y - 71, plate - 2, 12)
      b.d('#cf554a', x - plate / 2 + 1, y - 71, plate - 2, 1)
      write(b, signs.studio, x - R(measure(signs.studio, 'small') / 2), y - 68, {
        font: 'small',
        color: '#fff3bb',
      })
      emit(b.ctx, x, y - 64, 60, '#cf554a', 0.5)
      emit(b.ctx, x, y - 34, 44, '#ffcc87', 0.4)
    },
  },
  era,
  w: 40,
  h: 72,
}

// Every so many seconds each of them comes out of one door and is in the next one just in time, wearing something
// else. Nobody has ever been late.
const four = [looks.forecaster, reader, cook, looks.quizmaster]
const [turn, speed] = [6.5, 118]
const runners = {
  kind: {
    layer: 1,
    paint(it, b, w, t) {
      const now = w.reduced ? turn * Math.floor(t / turn) + 0.9 : t
      for (const [n, one] of four.entries()) {
        const round = Math.floor((now - n * 0.8) / turn)
        const since = now - n * 0.8 - round * turn
        const at = (i) => xOf(doors[(((n + i * (n % 2 ? 1 : 3)) % 4) + 4) % 4]) + 8
        const [from, to] = [at(round), at(round + 1)]
        const way = Math.sign(to - from)
        const gone = since * speed
        if (gone > Math.abs(to - from)) continue
        const x = from + way * gone
        const step = Math.floor(gone / 9) & 3
        one.show(b.ctx, x, it.y, { act: 'walk', step, gaze: 0, mouth: 0 }, way)
        hat(b, (((n + round) % 4) + 4) % 4, R(x) + way, R(it.y) - one.tall + 2 - (step & 1))
      }
    },
  },
  era,
  id: 'four',
  w: 16,
  h: 40,
  keen: 900,
  free: true,
}

// ---- what else stood there

const bicycle = (tone, n) =>
  toy({
    id: 'bicycle-' + n,
    era,
    w: 40,
    h: 26,
    layer: -2,
    word: prompts.ring,
    does: (it, w) => void w.call('bell', it.x, it.y - 24, it, 160),
    paint(b, x, y, u) {
      for (const c of [-12, 12]) {
        b.disk(ink, x + c, y - 8, 8)
        b.disk('#605878', x + c, y - 8, 7)
        b.disk('#2b2140', x + c, y - 8, 5)
        b.d('#a9a2c0', x + c - 6, y - 8, 12, 1)
        b.d('#a9a2c0', x + c, y - 14, 1, 12)
      }
      b.line(tone, x - 12, y - 8, x - 4, y - 20, 2)
      b.line(tone, x - 4, y - 20, x + 8, y - 20, 2)
      b.line(tone, x - 2, y - 8, x + 8, y - 20, 2)
      b.line(tone, x + 12, y - 8, x + 8, y - 24, 2)
      b.d(ink, x - 9, y - 23, 9, 3)
      b.d(ink, x + 5, y - 26, 9, 2)
      b.d('#ffcc87', x + 9, y - 28 - (u && u < 0.4 ? 1 : 0), 3, 2)
    },
  })

const goods = still(110, 82, ({ d, disk }) => {
  for (const y of [22, 48]) {
    d(ink, 0, y, 110, 5)
    d('#c98a5b', 1, y + 1, 108, 2)
  }
  for (const x of [2, 54, 104]) {
    d(ink, x, 8, 4, 74)
    d('#8d4a4c', x + 1, 8, 2, 73)
  }
  // A lion's head, a globe, trumpets, three left shoes, half a horse.
  disk('#c57351', 20, 13, 10, 9)
  disk('#f3bd6b', 20, 13, 6)
  d(ink, 17, 11, 2, 2)
  d(ink, 22, 11, 2, 2)
  disk('#2f7f97', 40, 14, 8)
  d('#6aa36f', 36, 10, 7, 4)
  d(ink, 39, 20, 3, 3)
  for (const x of [64, 78]) {
    d('#ffcc87', x, 17, 12, 2)
    disk('#f3bd6b', x, 18, 2, 4)
  }
  for (const x of [10, 22, 34]) d('#a45658', x, 42, 9, 6)
  for (const x of [10, 22, 34]) d('#a45658', x, 38, 4, 5)
  d('#a9a2c0', 62, 34, 28, 14)
  d('#a9a2c0', 86, 28, 12, 9)
  d('#605878', 62, 34, 28, 2)
  for (let n = 0; n < 9; n++)
    d(['#9f514b', '#5fb3a5', '#d9b45c'][n % 3], 8 + n * 11, 60 + (n % 2) * 4, 9, 22 - (n % 2) * 4)
})
const shelves = {
  kind: { layer: -4, paint: (it, b) => void goods(b.ctx, it.x, it.y) },
  era,
  w: 110,
  h: 82,
}

const desk = still(84, 40, ({ d }) => {
  for (const x of [4, 60]) {
    d(ink, x, 18, 20, 22)
    d('#8d4a4c', x + 1, 19, 18, 20)
    for (const y of [21, 28, 35]) d('#ffcc87', x + 8, y, 4, 1)
  }
  d(ink, 0, 13, 84, 6)
  d('#c57351', 1, 14, 82, 3)
  d('#ffcc87', 1, 14, 82, 1)
  // A lamp, a pen that lies straight, one book.
  d(ink, 66, 1, 14, 6)
  d('#3f7c74', 67, 2, 12, 4)
  d('#ffdc92', 72, 7, 2, 7)
  d('#5b8fd0', 12, 9, 14, 4)
  d('#fff5d9', 30, 12, 20, 1)
})
const neat = {
  kind: {
    layer: -1,
    paint(it, b) {
      desk(b.ctx, it.x, it.y)
      emit(b.ctx, it.x + 30, it.y - 30, 60, '#ffcc87', 0.5)
    },
  },
  era,
  w: 84,
  h: 40,
}

// The one who may never move, for hours. The blackboard and the owl are where they always are.
const seat = still(22, 16, ({ d }) => {
  d(ink, 1, 0, 20, 5)
  d('#c98a5b', 2, 1, 18, 2)
  for (const x of [3, 16]) d('#8d4a4c', x, 5, 3, 11)
  d('#8d4a4c', 5, 10, 12, 1)
})
const stool = { kind: { layer: -1, paint: (it, b) => void seat(b.ctx, it.x, it.y) }, era, w: 22, h: 16 }

const camera = toy({
  id: 'old-camera',
  era,
  w: 34,
  h: 52,
  layer: -1,
  word: prompts.look,
  lasts: 1.4,
  does: (it, w) => void w.noise('clack', it.x, it.y - 40),
  // It has no film in it, but it does look round.
  paint(b, x, y, u) {
    const off = R(3 * Math.sin(u * 2 * Math.PI))
    for (const v of [-10, 8]) {
      b.line(ink, x, y - 28, x + v, y - 5, 3)
      b.disk(ink, x + v, y - 3, 3)
      b.disk('#a9a2c0', x + v, y - 3, 1)
    }
    b.d(ink, x - 13 + off, y - 48, 27, 21)
    b.d('#605878', x - 12 + off, y - 47, 25, 19)
    b.d('#a9a2c0', x - 12 + off, y - 47, 25, 1)
    b.disk(ink, x - 5 + off, y - 53, 6)
    b.disk('#7d7497', x - 5 + off, y - 53, 4)
    b.disk(ink, x + 7 + off, y - 53, 6)
    b.disk('#7d7497', x + 7 + off, y - 53, 4)
    b.d(ink, x - 20 + off, y - 42, 8, 8)
    b.d('#5fb3a5', x - 19 + off, y - 41, 3, 6)
    b.d('#cf554a', x + 9 + off, y - 44, 3, 3)
  },
})

// ---- the wardrobe behind the ledge, and what one notices of it today

const hem = {
  kind: {
    layer: 4,
    // Now and then a draught comes through a wall that has none, and with it the hem of a coat.
    paint(it, { d }, w, t) {
      const u = w.reduced ? 0.5 : (t % 7) / 2.2
      if (u > 1) return
      const out = R(9 * Math.sin(u * Math.PI))
      const [x, y] = [R(it.x), R(it.y)]
      for (let v = 0; v < 13; v++) {
        const wide = R((out * v) / 12)
        d(ink, x, y - 13 + v, wide + 1, 1)
        if (wide) d(v > 10 ? '#ffcc87' : '#a45658', x, y - 13 + v, wide, 1)
      }
    },
  },
  era: 'now',
  id: 'draught',
  w: 10,
  h: 14,
  free: true,
  clears: 12,
}

export const oldPage = [
  doors.map((col) => at(col, 55, studio)),
  at(84, 55, runners),
  at(47, 59, { ...hem, dx: 8 }),
  at(44, 59, rail({ id: 'old-hats', era, dx: 8 })),
  at(44, 59, note({ id: 'deadair-wardrobe', leaves: written.wardrobe, look: 'old', era })),
  [87, 95, 113].map((col, n) => at(col, 93, bicycle(['#a45658', '#5fb3a5', '#d9b45c'][n], n))),
  at(94, 35, shelves),
  at(153, 15, neat),
  at(
    152,
    15,
    note({ id: 'deadair-desk', leaves: written.desk, look: 'old', era, dy: -26, free: true, dx: 4 }),
  ),
  at(122, 95, stool, girlThen({ id: 'girl:deadair', does: 'look', sits: true, dy: -15, free: true })),
  at(128, 95, camera),
]
