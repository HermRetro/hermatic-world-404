import { ink } from '../../../art/brush.js'
import { smooth } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'

// The far wall of the blue shaft has a crack from top to bottom, and somebody on the other side of it sews.
const R = Math.round
const S = Math.sin
const every = 11
const [out, over, pull] = [2.4, 5.2, 7.4]
// By then a hand's breadth of it is to be seen.
const waits = 0.75
const most = 13
const step = 27
const crack = (v) => 7 * S(v * 0.043) + 4 * S(v * 0.13 + 1)
// Wool that has been in the wall for a while has its colour: nobody should take a stitch for a board.
const wool = ['#3a3d66', '#5d5a86', '#8480ad']

function crackOf({ d }, x, y, done) {
  for (let v = 0; v < most * step + 60; v++) {
    // What is sewn is nearly shut.
    const open = v < done * step ? 1.4 : 2 + Math.min(6, (v - done * step) * 0.09) + 1.5 * S(v * 0.4)
    d('#141a30', x + crack(v) - open, y + v, 2 * open, 1)
    d('#4b5f80', x + crack(v) + open, y + v, 1, 1)
  }
}

/** Where the thread goes through at one end of a stitch. The wall is drawn together around it. */
function hole({ line, disk }, x, y, side) {
  for (const lean of [-5, 0, 5]) line('#1f2740', x + side * 14, y, x + side * 21, y + lean, 1)
  disk('#141a30', x + side * 13, y, 2, 2)
}

function stitch(b, x, y, n) {
  const v = y + n * step + 12
  const u = x + crack(n * step + 12)
  for (const side of [-1, 1]) hole(b, u, v - side * 5, side)
  b.line('#1a2138', u - 12, v + 6, u + 12, v - 4, 3)
  b.line(wool[1], u - 12, v + 5, u + 12, v - 5, 2)
  for (let k = -9; k < 11; k += 4) b.d(wool[2], u + k, v - R(k * 0.42), 2, 1)
}

/** The needle, as long as three of her: its point is `tip` to the right of the crack, `way` is where it looks. */
function needle({ d }, x, y, tip, way, from) {
  for (let n = 0; n < 150; n++) {
    const u = tip - way * n
    if (u < from) continue
    const half = Math.min(4, 0.6 + n * 0.05)
    const v = y + R(u * 0.3)
    d(ink, x + u, v - half - 1, 1, 2 * half + 3)
    d('#8a9ab8', x + u, v - half, 1, 2 * half + 1)
    d('#e8eef4', x + u, v - half, 1, 1)
    if (n > 122 && n < 140) d(wool[1], x + u, v - 1, 1, 3)
  }
}

/** Thread from one place to another that hangs down by `slack`, both counted from the crack. */
function thread({ d }, x, y, from, to, slack) {
  for (let u = Math.max(from, -200); u <= Math.min(to, 260); u++) {
    const s = (u - from) / Math.max(1, to - from)
    d(wool[u % 4 ? 1 : 2], x + u, y + R(u * 0.3 + slack * S(s * Math.PI)), 1, 2)
  }
}

/**
 * A stitch every eleven seconds, from the other side, with a needle as thick as she is. How far the seam has come
 * depends on how often she has been here. While she sits the needle waits with its point out, and it pulls back
 * from anything loud.
 */
export const seamstress = (more) => ({
  act: {
    name: 'seamstress',
    start(it) {
      it.at = it.shy = 0
      it.sewn = null
    },
    hear(it, name) {
      if (name === 'thud' || name === 'bell' || name === 'crack') it.shy = 5
    },
    hold(it, w) {
      it.sewn ??= Math.min(most - 2, 2 + w.visits(it.land.id))
      it.at = waits
    },
    step(it, w, dt) {
      it.sewn ??= Math.min(most - 4, 1 + w.visits(it.land.id))
      it.shy = Math.max(0, it.shy - dt)
      if (it.sewn >= most) return
      if (it.shy) {
        if (it.at < over) it.at = Math.max(0, it.at - dt * 4)
        return
      }
      // Its point looks out of the wall and waits.
      if (w.quiet >= 1 && it.at > waits && it.at < waits + 0.2) return
      const before = it.at
      it.at += dt
      if (before < 1 && it.at >= 1) sound(it, w, 'creak', { volume: 0.4 })
      if (before < pull && it.at >= pull) sound(it, w, 'rustle', { volume: 0.5 })
      if (it.at < every) return
      it.at = 0
      it.sewn++
    },
    paint(it, b) {
      const [x, y] = [R(it.x), R(it.y)]
      const { at: t } = it
      crackOf(b, x, y, it.sewn ?? 0)
      for (let n = 0; n < (it.sewn ?? 0); n++) stitch(b, x, y, n)
      if (it.sewn >= most || t <= 0) return
      const v = it.sewn * step + 12
      const [u, z] = [x + crack(v), y + v]
      // The next two holes.
      hole(b, u, z + 4, 1)
      if (t > over) hole(b, u, z - 4, -1)
      // It comes out on the right and goes off behind the rock, the thread after it.
      const gone = 13 + 400 * smooth(t / out)
      if (t < out) {
        if (gone > 150) thread(b, u, z, 13, gone - 140, 9)
        return needle(b, u, z, gone, 1, 13)
      }
      // Then it comes back with its point to the left and goes in on the other side.
      const back = 260 - 430 * smooth((t - out) / (over - out))
      if (t < over) {
        thread(b, u, z, 13, back + 140, 12)
        return needle(b, u, z, back, -1, -13)
      }
      // The thread is drawn tight, and what was a loop is a stitch.
      thread(b, u, z, -13, 13, 30 * (1 - smooth((t - over) / (pull - over))))
    },
  },
  ...more,
})
