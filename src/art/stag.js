import { ink, cream } from './brush.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'

const { sin, cos, round, abs, max, PI } = Math

// A spotted coat in the pines, a silver winter coat in the basin.
const russet = ['#f6bb76', '#c8734f', '#8b4549', '#573149']
const winter = ['#fffce2', '#dbedf2', '#96b6cf', '#53628c']

export function stag({ line, disk, d }, x, y, time, visitor, speed = 0, white = false, ground = null) {
  const [rim, coat, shade, dark] = white ? winter : russet
  const pace = clamp(speed / 80, 0, 1)
  const stride = time * (pace > 0.7 ? 17 : 7)
  const bend = clamp((abs(visitor - x) - 54) / 55, 0, 1) * (1 - pace) * (0.5 + 0.5 * sin(time * 0.89))
  const back = y - 21 - round(2 * pace * max(0, sin(stride)))
  // The farther pair stays in the body's shadow. Each hoof measures
  // the slope at contact, even when the other pair stands on a ridge.
  for (let j = 0; j < 4; j++) {
    const rear = j % 2
    const near = j >= 2
    const a = x + 4 + rear * 17 + Number(near) * 4
    const step = stride + (j === 1 || j === 2 ? PI : 0)
    const hoof = round(a + (near ? 2 : -3) + sin(step) * Math.min(6, speed * 0.14))
    const foot = (ground ? ground(hoof) : y) - round(max(0, cos(step)) * 6 * pace)
    const hock = round((a + hoof) / 2) + (rear ? 2 : 0)
    const joint = round((foot + back) / 2)
    line(ink, a - 2, back, hock - 2, joint - 2, 5)
    line(ink, hock - 1, joint, hoof - 1, foot - 4, 3)
    line(near ? coat : shade, a - 1, back, hock - 1, joint - 1, 3)
    line(near ? shade : dark, hock, joint, hoof, foot - 3)
    d(ink, hoof - 2, foot - 2, 4, 2)
    d(dark, hoof - 1, foot - 2, 2)
  }
  const flick = sin(time * 3.7) > 0.84 ? 2 : 0
  line(ink, x + 25, back, x + 31, back - 6 - flick, 4)
  line(rim, x + 26, back, x + 32, back - 5 - flick, 2)
  disk(ink, x + 15, back + 1, 16, 8)
  disk(shade, x + 15, back + 1, 15, 7)
  disk(coat, x + 15, back - 1, 15, 5)
  disk(coat, x + 6, back, 5, 6)
  disk(coat, x + 24, back, 5, 6)
  d(rim, x + 9, back - 6, 10)
  d(rim, x + 10, back + 5, 10)
  for (const [u, v] of [
    [9, -3],
    [12, 0],
    [14, -3],
    [19, -2],
    [22, 0],
    [24, -3],
  ])
    d(rim, x + u, back + v, 2)

  const u = round(x - 5 - 9 * bend - 4 * pace)
  const grass = ground ? ground(u - 6) : y
  const high = back - 14 + 4 * pace
  const v = round(high + (grass - 6 - high) * bend)
  line(ink, x, back - 4, u - 4, v - 4, 8)
  line(shade, x + 1, back - 3, u - 3, v - 3, 6)
  line(coat, x + 2, back - 3, u - 2, v - 3, 4)
  line(rim, x + 5, back - 3, u + 1, v - 2)
  disk(coat, x + 5, back, 5, 5)
  d(rim, x + 4, back - 3, 2)
  d(shade, x + 1, back + 2, 2)
  // Tines and twitching ears emerge from behind the forehead.
  for (const side of [-1, 1]) {
    const root = u + side * 2
    const fork = root + side * 4
    line(dark, root, v - 4, fork, v - 12, 2)
    line(rim, root, v - 4, fork, v - 12)
    line(rim, fork, v - 12, fork + side, v - 16)
    line(rim, fork - side, v - 10, fork + side * 4, v - 12)
    d(rim, fork + side * 4, v - 14, 1, 3)
  }
  const ear = round(sin(time * 2.5) + flick)
  line(ink, u + 2, v - 4, u + 7, v - 9 + ear, 4)
  line(coat, u + 3, v - 3, u + 8, v - 8 + ear, 2)
  disk(ink, u, v, 7, 5)
  disk(coat, u, v, 6, 4)
  disk(ink, u - 5, v + 2, 4, 3)
  disk(rim, u - 5, v + 2, 3, 2)
  d(ink, u - 9, v, 3, 3)
  d(shade, u + 1, v + 2, 4)
  d(ink, u - 3, v - 1, 3, time % 4.8 > 4.63 ? 1 : 3)
  if (time % 4.8 <= 4.63) d(cream, u - 3, v - 1)
}
