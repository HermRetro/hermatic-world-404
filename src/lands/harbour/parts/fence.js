import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { dust, span } from '../../kit/parts/movers/machinery.js'

const R = Math.round
const board = 10
const tones = ['#6d3945', '#9f514b', '#7f434a']
/** So long a board takes until it lies, in seconds, and so high is a door somebody has drawn on it, in squares. */
const falling = 1.1
const doorway = 4

const boards = (it) => Math.floor((it.w - 4) / board) + 1
const rag = (n) => [0, 9, 3, 6][n % 4]

const fenceKind = {
  layer: -1,
  always: true,
  start(it, w) {
    // How far each board has come down, from 0 standing to 1 lying.
    it.fallen = Array(boards(it)).fill(w.meets(it) ? 1 : 0)
    it.loose = w.meets(it) ? it.fallen.length : 0
  },
  box(it, w) {
    if (it.fallen.at(-1) > 0) return null
    const low = it.door && w.on(it.land, it.door) ? doorway * size : 0
    return { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y - low }
  },
  step(it, w, dt) {
    if (w.meets(it)) it.loose = it.fallen.length
    // What is drawn on the boards goes with them.
    if (it.fallen[0])
      for (const one of it.land.things) if (one.id === it.land.id + '/' + it.drawn) one.gone = true
    for (let n = 0; n < it.loose; n++) {
      const before = it.fallen[n]
      // One after the other, however they were let go.
      if (before === 1 || (n && it.fallen[n - 1] < 0.6)) continue
      it.fallen[n] = Math.min(1, before + dt / falling)
      if (!before) w.call('creak', it.x, it.y - 40, it, 260)
      if (it.fallen[n] < 1) continue
      w.call('thud', it.x - it.w, it.y, it, 60)
      dust(w, it.x - it.w * 2, it.y - 1, 60, 8)
    }
  },
  paint(it, b) {
    const left = R(it.x - it.w / 2)
    const top = R(it.y - it.h)
    const stand = it.fallen.filter((one) => !one).length
    // The rails hold as long as there is something to hold.
    if (stand)
      for (const y of [top + 26, R(it.y) - 40]) {
        const from = left + (it.fallen.length - stand) * board
        b.d(ink, from, y - 1, left + it.w - from, 8)
        b.d('#41234b', from, y, left + it.w - from, 6)
      }
    for (const [n, down] of it.fallen.entries()) {
      if (down) tipping(it, b, left + n * board, n, down)
      else upright(it, b, left + n * board, top + rag(n), n)
    }
    if (it.fallen[1]) return
    // The knothole that one looks through.
    const y = R(it.y) - 10 * size - 6
    b.disk('#41234b', left + 16, y, 6, 7)
    b.disk('#0e1530', left + 16, y, 4, 5)
    b.d('#dfe3da', left + 13, y + 1, 7, 1)
  },
}

function upright(it, b, x, top, n) {
  const tall = R(it.y) - top
  b.d(ink, x, top - 1, board, tall + 1)
  b.d(tones[n % 3], x + 1, top, board - 2, tall)
  b.d('#c57351', x + 1, top, 1, tall)
  b.d('#ffcc87', x + 1, top, board - 2, 1)
  for (let y = top + 11 + n * 7; y < it.y - 8; y += 37) b.d('#41234b', x + 3 + (n % 3), y, 1, 14)
  for (const y of [top + 28 - rag(n), it.y - 38]) b.d('#ffcc87', x + 4, y, 2, 2)
}

// It tips over towards the nothing and lies there, one behind the other: the way over is made of them.
function tipping(it, b, x, n, down) {
  const turn = (down ** 2.4 * Math.PI) / 2
  const [far, high] = [Math.sin(turn), Math.cos(turn)]
  const long = it.h - rag(n)
  const foot = R(it.y)
  const lies = down === 1 ? 2 * n : 0
  if (down === 1) {
    b.d(ink, x - long, foot + lies - 1, long, 4)
    b.d(tones[n % 3], x - long, foot + lies, long, 2)
    b.d(n ? '#c57351' : '#ffcc87', x - long, foot + lies, long, 1)
    for (const u of [28, long - 38]) b.d(ink, x - u, foot + lies, 2, 1)
    return
  }
  const [wide, tall] = [Math.max(3, R(board * high)), Math.max(3, R(board * far))]
  const strokes = (tone, more) => {
    for (let s = 0; s < long; s += 2)
      b.d(tone, x - far * s - more, foot - high * s - tall - more, wide + 2 * more, tall + 2 * more)
  }
  strokes(ink, 1)
  strokes(tones[n % 3], 0)
}

/**
 * Planks on end across a way, as high as a house. They fall one by one, `it.loose` says how many of them may, and
 * all are down for good once `when` is on. `door` is a signal that opens the door somebody has
 * `drawn` on it.
 */
export const fence = ({ wide = 2, tall = 16, ...more }) => ({
  kind: fenceKind,
  h: tall * size,
  ...more,
  ...span(wide, more),
})
