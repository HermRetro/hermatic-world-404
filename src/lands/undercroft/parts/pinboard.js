import { board, boardSize } from '../../books/postcards/index.js'
import { brass, ink, iron } from '../furniture/piece.js'

const R = Math.round
const S = Math.sin

// ---- The kettle on its tripod

const kettle = {
  layer: 0,
  start: (it) => (it.pops = 0),
  step(it, w, dt) {
    it.pops = Math.max(0, it.pops - dt * 1.4)
  },
  paint(it, b, w, t) {
    const { d, line, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    for (const s of [-1, 1]) {
      line(ink, x, y - 40, x + s * 18, y - 1, 3)
      line(iron[3], x, y - 40, x + s * 18, y - 1, 1)
    }
    const sway = w.reduced ? 0 : R(S(t * 30) * it.pops * 2)
    const u = x + sway
    d(ink, x, y - 40, 1, 8)
    d(ink, u - 6, y - 33, 13, 2)
    d(ink, u - 7, y - 32, 2, 6)
    d(ink, u + 6, y - 32, 2, 6)
    disk(ink, u, y - 21, 9, 7)
    disk('#4a9392', u, y - 21, 8, 6)
    d('#99e3ca', u - 5, y - 25, 4)
    line(ink, u - 8, y - 22, u - 13, y - 27, 3)
    line('#4a9392', u - 8, y - 22, u - 12, y - 26, 1)
    const up = R(it.pops * 7)
    d(ink, u - 5, y - 30 - up, 11, 3)
    d('#99e3ca', u - 4, y - 29 - up, 9)
    d(brass[3], u - 1, y - 32 - up, 3, 2)
  },
}
export const mailKettle = (options) => ({
  kind: kettle,
  id: 'kettle',
  w: 36,
  h: 42,
  free: true,
  ...options,
})

// ---- The board with the postcards

// Every letter that has arrived has sent a card back, and in Ash's there lay a leaf.
const has = (w, who) => w.found.has('sent:' + (who === 'leaf' ? 'ash' : who))

const pinned = {
  layer: -4,
  paint(it, b, w) {
    board(b, R(it.x) - boardSize.w / 2, R(it.y) - it.h, (who) => has(w, who))
  },
}
export const postcardBoard = (options) => ({ kind: pinned, ...boardSize, free: true, ...options })
