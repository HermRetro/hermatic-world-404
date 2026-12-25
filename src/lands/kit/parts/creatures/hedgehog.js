import { mood, since, luck, beat, pleases } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, redraw, quarter } from './art.js'
import { stand, stride, walkTo, footing } from '../../steer.js'

const walk = [
  '.....KKKKKK.......',
  '...KKRYLRYLKK.....',
  '..KYLBRLBRLYLK....',
  '.KLRLYBLRYBLRKKK..',
  '.KYBLRLYBLRBLssKK.',
  'KLRBYLBRLYBLsKwssK',
  'KBLRLBRLBLRBsssssN',
  'KLBLRBLBRLBwwssKK.',
  '.KBKBLBKBLBwwKK...',
  '..KRRK..KRRK......',
]
const other = redraw(walk, 8, '.KBBKLBBKLBwwKK...', '...KRRK..KRRK.....')
const nod = redraw(walk, 5, 'KLRBYLBRLYBLKKwssK')
const ball = [
  '...KKKKKK...',
  '.KKRYLLRYKK.',
  '.KLBRLBLRLK.',
  'KRLYLRLYLRLK',
  'KLBLRLBLRLBK',
  'KYLRLsLRLYLK',
  'KBLBsKNLBLRK',
  'KLRLRsLBLBLK',
  'KBLBLRLRLBBK',
  '.KBLBLBLBBK.',
  '.KKBBLBBBKK.',
  '...KKKKKK...',
]
const steps = [walk, other, nod].map((rows) => pose(rows, { foot: 9 }))
const balls = [0, 1, 2, 3].map((n) => pose(quarter(ball, n)))

const kind = animal('hedgehog', {
  layer: 2,
  start(it) {
    it.goal = it.homeX
    it.spin = 0
    it.speed = 0
    mood(it, 'snuffle')
  },
  hear(it, w, { name, x }) {
    if (!pleases(it, name) || it.mood === 'ball') return
    it.goal = x
    mood(it, 'snuffle')
  },
  // She can nudge the ball along with her feet, and it rolls on by itself.
  touch(it, w, h) {
    if (it.mood !== 'ball' || Math.abs(h.vx) < 40 || (it.x - h.x) * h.vx < 0) return
    it.speed = Math.sign(h.vx) * Math.max(Math.abs(it.speed), Math.abs(h.vx) * 1.15)
  },
  step(it, w, dt) {
    if (!stand(w, it, dt)) return
    const h = w.hero
    if (it.mood === 'ball') {
      roll(it, w, dt)
      if (it.gap < 80 && w.quiet < 1) it.moodAt = it.clock
      if (since(it) > 2.4 && !it.speed) mood(it, 'snuffle')
      return
    }
    if (it.fear > 0.35 || (it.gap < 26 && w.quiet < 0.6 && !h.low)) {
      w.noise('snuffle', it.x, it.y)
      return mood(it, 'ball')
    }
    if (beat(it, w) && since(it) > 2 + (it.homeX % 3)) {
      it.goal = it.homeX + (luck(it) - 0.5) * 2 * it.range
      it.moodAt = it.clock
    }
    it.pace = walkTo(w, it, it.goal, 22, dt) || it.stopped ? 0 : 22
  },
  paint(it, b, w, t) {
    if (it.mood === 'ball') {
      const n = Math.floor((((it.spin / 9) % 4) + 4) % 4)
      const shiver = !w.reduced && !it.speed && it.gap < 50 && Math.floor(t * 9) % 2
      return balls[(4 - n) % 4](b, it.x + (shiver ? 1 : 0), it.y, 1, it.dye)
    }
    const draw = blinks(it, t) ? steps[2] : steps[it.pace ? Math.floor(it.clock * 7) % 2 : 0]
    draw(b, it.x, it.y, it.dir, it.dye)
  },
})

function roll(it, w, dt) {
  // Slopes pull at it: feel for the ground a few pixels to each side.
  const down = (side) => {
    for (let n = -4; n <= 4; n++) if (footing(w, it, it.x + side * 5, it.y + n)) return n
    return 5
  }
  const lean = down(1) - down(-1)
  if (Math.abs(lean) > 1) it.speed += Math.sign(lean) * 260 * dt
  it.speed -= Math.sign(it.speed) * Math.min(Math.abs(it.speed), 70 * dt)
  it.speed = Math.max(-240, Math.min(240, it.speed))
  if (!it.speed) return
  const before = it.x
  if (stride(w, it, it.speed * dt, 400) === 'wall') it.speed *= -0.4
  it.spin += it.x - before
  if (Math.abs(it.speed) < 8 && Math.abs(lean) < 2) it.speed = 0
}

/**
 * A hedgehog. Snuffles about, and rolls into a ball when she comes close or something is loud. The ball
 * stays shut while she is near: nudge it by walking into it and it rolls on, down slopes, off ledges and
 * onto plates, where it weighs half of her. Sit still, or wait further off, and it opens again.
 */
export const hedgehog = (options = {}) => ({
  kind,
  w: 14,
  h: 11,
  weight: 0.5,
  range: 60,
  shy: 60,
  ...options,
})
