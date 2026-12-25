import { ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'
import { measure, write } from '../../text/write.js'
import { outlook, parallax } from '../squares/hole.js'
import { plate, make, mend, frame, away, nail } from './shared.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { prompts, unsaid } from '../../../words.js'

const R = Math.round
const S = Math.sin
const onWall = 32

const planks = plate(38, 54, ({ d }) => {
  d(ink, 0, 0, 38, 54)
  d('#6d3945', 1, 1, 36, 53)
  d(rose, 1, 1, 36, 1)
  d(rose, 1, 1, 1, 52)
  d(ink, 5, 5, 28, 49)
  for (let i = 0; i < 5; i++) {
    d(i % 2 ? '#8a4a4c' : '#7c4250', 6 + i * 5, 6, 5, 48)
    d('#4c2c40', 10 + i * 5, 6, 1, 48)
    d('#9f5a50', 6 + i * 5, 6 + i * 3, 1, 14)
  }
  d('#c57351', 6, 6, 26, 1)
  for (const y of [13, 45]) {
    d(ink, 6, y, 22, 3)
    d(violet, 6, y, 21, 1)
    for (const x of [8, 16, 24]) d(peach, x, y + 1, 1, 1)
  }
  d(ink, 27, 33, 4, 5)
  d(peach, 28, 34, 2, 2)
})
const gap = {
  layer: -2,
  reach: 10,
  start(it) {
    it.looked = -9
  },
  prompt: () => prompts.look,
  use(it, w) {
    it.looked = w.time
    if (it.to) w.glance(it.x + it.to[0] * 16, it.y + it.to[1] * 16, 2.4)
    return 'read'
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const { y } = it
    b.ctx.drawImage(planks(), x - 19, y - 54)
    outlook(b, it.view, x - 13, y - 33, 26, 8, parallax(w, it.x, 26), t)
    b.d(ink, x - 13, y - 33, 26, 1)
    b.d(rose, x - 13, y - 25, 26, 1)
    // Somebody on the other side had the same idea.
    const age = w.time - it.looked
    if (age > 2.4 || age < 0.3) return
    const shut = age % 1.1 < 0.12
    const u = x - 3 + clamp(R((w.hero.x - it.x) / 6), -4, 4)
    for (const v of [u, u + 6]) {
      b.d('#241a35', v - 2, y - 32, 5, 7)
      b.d(shut ? '#5a4069' : cream, v - 1, y - 30, 3, shut ? 1 : 3)
      if (!shut) b.d(ink, v, y - 29, 1, 2)
    }
  },
}
/**
 * A locked door with one row of squares missing at the height of her eyes. Something else lies behind it
 * (`view`, one of those of a `hole`), and when she looks, somebody looks back. With `to: [right, down]` in
 * squares the camera looks there for a moment: a place she cannot reach yet.
 */
export const gapDoor = make(gap, { w: 34, h: 54, view: 'dusk' })

const mosaic = plate(64, 48, ({ d, disk }) => {
  const night = '#33305c'
  d(night, 0, 0, 64, 48)
  d('#6a4470', 0, 12, 64, 36)
  d('#b0626e', 0, 21, 64, 27)
  d('#ed965b', 0, 27, 64, 21)
  disk('#ffdc94', 40, 25, 11)
  d('#2b2a4d', 0, 32, 64, 16)
  for (let x = 0; x < 64; x++) {
    const tall = 4 + R(3 * S(x * 0.13) + 2 * S(x * 0.37))
    d('#2b2a4d', x, 32 - tall, 1, tall)
  }
  d('#2f6f8f', 0, 34, 64, 14)
  for (const [x, y, w] of [
    [32, 35, 17],
    [35, 38, 12],
    [38, 41, 7],
    [6, 37, 9],
    [14, 43, 12],
    [50, 44, 9],
  ])
    d(x > 30 && x < 40 ? '#ffdc94' : '#5fb7c6', x, y, w, 1)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      d(ink, i * 16 + 15, j * 16, 1, 16)
      d(ink, i * 16, j * 16 + 15, 16, 1)
    }
})
const slipped = {
  layer: -3,
  reach: onWall,
  start(it, w) {
    it.u = w.kept(it) ? 1 : 0
    it.pushed = false
  },
  prompt: (it) => (it.u || it.pushed ? null : prompts.push),
  use(it, w) {
    it.pushed = true
    w.noise('scrape', it.x, it.y - 24)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.pushed || it.u === 1) return
    it.u = Math.min(1, it.u + dt / 0.55)
    if (it.u < 1) return
    mend(it, w)
    w.puff({ x: it.x + 8, y: it.y - 14, count: 4, vy: -4, spread: 14, life: 0.5 })
  },
  paint(it, { d, ctx }) {
    const x = R(it.x) - 32
    const y = it.y - 48
    const image = mosaic()
    frame(d, x, y, 64, 48)
    ctx.drawImage(image, x, y)
    if (it.u === 1) return
    d(ink, x + 32, y + 16, 16, 16)
    d(plum, x + 34, y + 18, 13, 13)
    d(violet, x + 34, y + 30, 13, 1)
    const at = x + 16 + R(16 * it.u)
    d(ink, at - 1, y + 15, 18, 19)
    ctx.drawImage(image, 32, 16, 16, 16, at, y + 16, 16, 16)
    d(peach, at, y + 16, 15, 1)
  },
}
/** A picture of tiles in the wall. One tile lies one square too far to the left, over its neighbour; E pushes it back. `sets` */
export const slippedTile = make(slipped, { w: 64, h: 48, free: true })

const boards = new Map()
function boardOf(text, points) {
  const key = text + points
  if (boards.has(key)) return boards.get(key)
  const w = 2 * Math.ceil((measure(text, 'bold') + 22) / 2)
  const paint = (b) => {
    const { d } = b
    for (let y = 0; y < 21; y++) {
      const tip = Math.max(0, R(Math.abs(y - 10) * 0.8) - (Math.abs(y - 10) === 10 ? 1 : 0))
      const left = points < 0 ? tip : y % 20 ? 0 : 1
      const right = points > 0 ? tip : y % 20 ? 0 : 1
      d(ink, left, y, w - left - right)
      if (y < 1 || y > 19) continue
      const tone = y < 2 ? '#c57351' : y > 17 ? '#5c344a' : y === 10 ? '#78404a' : '#8a4a4c'
      d(tone, left + 1, y, w - left - right - 2)
    }
    write(b, text, w / 2 - points * 2, 6, {
      font: 'bold',
      align: 'center',
      color: peach,
      shade: '#472a3c',
    })
  }
  const board = { w, image: plate(w, 21, paint) }
  boards.set(key, board)
  return board
}
const sign = {
  layer: -1,
  start(it, w) {
    it.u = w.kept(it) ? 1 : 0
    it.swaps = false
  },
  prompt: (it) => (it.u || it.swaps ? null : prompts.swap),
  use(it, w) {
    it.swaps = true
    w.noise('creak', it.x, it.y - 40)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.swaps || it.u === 1) return
    it.u = Math.min(1, it.u + dt / 0.6)
    if (it.u === 1) mend(it, w)
  },
  paint(it, { d, ctx }) {
    const { w: wide, image } = boardOf(it.text, it.points)
    const x = R(it.x)
    const { y } = it
    const half = wide / 2
    d(ink, x - 3, y - 30, 6, 32)
    d('#6d3945', x - 2, y - 30, 4, 30)
    d(rose, x - 2, y - 30, 1, 30)
    const top = y - 47
    const u = it.u * it.u * (3 - 2 * it.u)
    const over = R(12 * S(u * Math.PI))
    // The end of the sentence lies where it should begin.
    ctx.drawImage(image(), half, 0, half, 21, x - half + R(half * u), top + over, half, 21)
    ctx.drawImage(image(), 0, 0, half, 21, x - R(half * u), top - over, half, 21)
    if (it.u < 1) d(ink, x - 1, top + 1, 1, 19)
  },
}
/**
 * A signboard whose halves have changed places, so it reads the wrong way round. E swaps them back.
 * `text`, `points` 1, -1 or 0 for a board without an arrow. `sets`
 */
export const swappedSign = make(sign, { w: 30, h: 48, text: unsaid.board, points: 1 })

const nothing = plate(40, 32, ({ d }) => {
  d('#e9e4d4', 0, 0, 40, 32)
  d('#fffdf2', 0, 0, 40, 1)
  d('#fffdf2', 0, 0, 1, 32)
  // The little picture that says there is no picture.
  d('#8d88a8', 5, 5, 12, 11)
  d('#cfd9e8', 6, 6, 10, 9)
  d('#5fb7c6', 6, 11, 10, 4)
  d('#6b9473', 6, 12, 4, 3)
  d('#6b9473', 11, 13, 5, 2)
  d('#ffdc94', 12, 7, 2, 2)
  d('#e9e4d4', 13, 5, 4, 4)
  d('#a45658', 21, 6, 12, 1)
  d('#a45658', 21, 9, 8, 1)
})
const lost = {
  layer: -3,
  reach: onWall,
  start(it, w) {
    it.u = w.kept(it) ? 1 : 0
    it.loads = false
  },
  prompt: (it) => (it.u === 1 || it.loads ? null : prompts.look),
  use(it) {
    it.loads = true
    return 'read'
  },
  step(it, w, dt) {
    if (!it.loads || it.u === 1) return
    // It only arrives while somebody waits for it.
    if (away(it, w) > 90) it.loads = false
    const before = Math.floor(it.u * 8)
    it.u = Math.min(1, it.u + dt / 3.2)
    if (Math.floor(it.u * 8) !== before) w.noise('tick', it.x, it.y - 16)
    if (it.u === 1) mend(it, w, 'opened')
  },
  paint(it, b, w, t) {
    const x = R(it.x) - 20
    const y = it.y - 32
    nail(b, R(it.x), y - 4, 12)
    frame(b.d, x, y, 40, 32)
    if (it.u < 1) b.ctx.drawImage(nothing(), x, y)
    const rows = 4 * Math.floor(it.u * 8)
    if (!rows) return
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x, y, 40, rows)
    b.ctx.clip()
    outlook(b, it.view, x, y, 40, 32, parallax(w, it.x, 40), t)
    b.ctx.restore()
    if (it.u < 1) b.d(ink, x, y + rows, 40, 1)
  },
}
/**
 * A picture on a nail that never arrived: a white card with the small mark for it. E looks at it, and
 * while she stays it comes in from the top, four rows at a time. `view` is one of those of a `hole`. `sets`
 */
export const lostPicture = make(lost, { w: 40, h: 32, free: true, view: 'sea' })

const long = 168
const tallTree = plate(48, long, (b) => {
  const { d, disk } = b
  d('#141a44', 0, 0, 48, 112)
  d('#33305c', 0, 44, 48, 40)
  d('#5a4069', 0, 74, 48, 24)
  for (let i = 0; i < 16; i++)
    d(i % 4 ? '#93a7e0' : cream, R(speck(i, 1, 6) * 47), R(speck(i, 2, 6) * 46), 1, 1)
  for (const [x, y, r] of [
    [13, 42, 13],
    [35, 40, 13],
    [24, 32, 15],
  ]) {
    disk('#173445', x, y + 4, r, r * 0.7)
    disk('#2d5a5c', x, y, r, r * 0.7)
    disk('#4f8468', x - 2, y - 3, r * 0.7, r * 0.4)
  }
  d(ink, 18, 48, 13, 56)
  d('#6d3945', 19, 48, 11, 56)
  d('#9f514b', 19, 48, 3, 56)
  d('#472a3c', 27, 50, 2, 50)
  // An owl in its hole, half way.
  disk(ink, 24, 66, 5, 6)
  disk('#c5b6b1', 24, 68, 3, 4)
  d(peach, 22, 66, 2, 2)
  d(peach, 25, 66, 2, 2)
  d(ink, 23, 67, 1, 1)
  d(ink, 25, 67, 1, 1)
  d('#241f3f', 0, 98, 48, 70)
  d(peach, 0, 97, 48, 1)
  d(rose, 0, 98, 48, 2)
  d(plum, 0, 100, 48, 5)
  for (const [x, X, y] of [
    [20, 6, 124],
    [24, 21, 134],
    [28, 43, 122],
  ]) {
    b.line(ink, x, 100, X, y, 4)
    b.line('#6d3945', x, 100, X, y, 2)
  }
  // And at the very bottom somebody lives.
  d(ink, 8, 140, 32, 22)
  d('#8a4a45', 9, 141, 30, 20)
  d('#5a2f3a', 9, 155, 30, 6)
  d('#ffe2a0', 13, 145, 7, 7)
  d('#6d3945', 16, 145, 1, 7)
  d(ink, 27, 146, 8, 15)
  d('#c57351', 28, 147, 6, 14)
  d(peach, 32, 153, 1, 1)
  d(peach, 9, 161, 30, 1)
})
const scroller = {
  layer: -3,
  reach: onWall,
  start(it, w) {
    it.goal = w.kept(it) ? it.stops : 0
    it.at = it.goal
  },
  prompt: () => prompts.scroll,
  use(it, w) {
    it.goal = it.goal === it.stops ? 0 : it.goal + 1
    w.noise('slide', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    const gap = it.goal - it.at
    if (!gap) return
    it.at += Math.sign(gap) * Math.min(Math.abs(gap), dt * (gap < 0 ? 4 : 1.6))
    if (it.at === it.stops && !w.kept(it)) mend(it, w, 'opened')
  },
  paint(it, { d, ctx }) {
    const x = R(it.x) - 28
    const y = it.y - 56
    frame(d, x, y, 57, 56)
    it.image ??= it.paint ? plate(48, it.long, it.paint) : tallTree
    const deep = R(((it.long - 56) * it.at) / it.stops)
    ctx.drawImage(it.image(), 0, deep, 48, 56, x, y, 48, 56)
    d(ink, x + 48, y, 1, 56)
    d('#b9b4b0', x + 49, y, 8, 56)
    d('#e9e4d4', x + 49, y, 1, 56)
    for (const [v, way] of [
      [y + 2, 1],
      [y + 51, -1],
    ])
      for (let i = 0; i < 3; i++) d(plum, x + 53 - i, v + (way > 0 ? i : 2 - i), 2 * i + 1, 1)
    const size = R((44 * 56) / it.long)
    const v = y + 6 + R(((44 - size) * it.at) / it.stops)
    d(plum, x + 50, v, 7, size)
    d('#fffdf2', x + 50, v, 6, size - 1)
    d('#d5cdc4', x + 51, v + 1, 5, size - 2)
    d('#8d88a8', x + 52, v + (size >> 1) - 1, 3, 1)
    d('#8d88a8', x + 52, v + (size >> 1) + 1, 3, 1)
  },
}
/**
 * A picture in the wall that is longer than its frame, with the bar for it at its side. E moves it down
 * by one of `stops`; there is something at the bottom, and there it `sets`. Your own drawing is
 * `paint(b)`, 48 wide and `long` high.
 */
export const scrollbar = make(scroller, { w: 57, h: 56, free: true, stops: 3, long })

const clock = {
  layer: -3,
  start(it, w) {
    it.runs = w.kept(it)
    it.hand = 11
    it.calm = 0
  },
  step(it, w, dt) {
    const second = Math.floor(w.time)
    if (second !== it.second) {
      // One forward, one back.
      it.hand = it.runs ? it.hand + 1 : second % 2 ? 11 : 10
      w.noise(second % 2 ? 'tick' : 'tock', it.x, it.y - 12, { volume: 0.5 })
      it.second = second
    }
    if (it.runs || w.quiet < 1 || away(it, w) > 100) return
    it.calm += dt
    if (it.calm < 2) return
    it.runs = true
    mend(it, w, 'clock')
  },
  paint(it, b) {
    const { d, disk } = b
    const x = R(it.x)
    const y = it.y - 13
    nail(b, x, y - 13, 7)
    disk(ink, x, y, 13)
    disk('#9f514b', x, y, 12)
    disk(rose, x, y - 1, 11)
    disk(ink, x, y, 10)
    disk('#f3e6bf', x, y, 9)
    for (let i = 0; i < 12; i++) {
      const [u, v] = around(i, 7.6)
      d(i % 3 ? '#c9a98a' : ink, x + u, y + v, 1, 1)
    }
    b.line(plum, x, y, x - 3, y - 4)
    const [u, v] = around(it.hand, 7)
    b.line(red, x, y, x + u, y + v)
    d(ink, x, y, 1, 1)
  },
}
const around = (hour, r) => [R(r * S((hour * Math.PI) / 6)), R(-r * Math.cos((hour * Math.PI) / 6))]
/**
 * A clock on the wall whose hand goes one forward and one back. When she sits near it for a while it
 * makes up its mind, strikes and goes on for good. `sets`
 */
export const stuckClock = make(clock, { w: 26, h: 26, free: true })
