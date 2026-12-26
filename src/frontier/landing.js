import { jetty } from './routes.js'
import { lamp } from './art/ground.js'
import { brush, cream, ink } from '../art/brush.js'

// The boards follow the bank, including the far side of a crossing.
export function platform({ d }, x, ground) {
  for (let i = -3; i <= 3; i++) {
    const u = i * 6,
      v = ground(u)
    d(ink, x + u - 3, v - 2, 7, 6)
    d('#904f4c', x + u - 3, v - 1, 6, 4)
    d('#ffb96f', x + u - 3, v - 1, 5)
    d('#593444', x + u + 1, v + 1)
  }
}

// A pair of posts with the same bunting on either shore. Paint the
// destination on the board so it still reads when the lantern is behind her.
export function ferry(b, x, ground, t, region = '') {
  const { d, line, post } = b
  const left = ground(-12),
    right = ground(12)
  platform(b, x, ground)
  lamp(b, x - 12, left, true, t, region === 'drowned')
  post(x + 12, right, 46)
  line(ink, x - 8, left - 47, x + 12, right - 45, 2)
  line('#ffb96f', x - 8, left - 47, x + 12, right - 45)
  for (let i = 0; i < 3; i++) {
    const u = x - 4 + i * 5
    const v = left - 47 + ((right - left + 2) * (4 + i * 5)) / 20
    d(i === 1 ? cream : '#ff8452', u, v, 3, 3)
    d(i === 1 ? cream : '#ff8452', u + 1, v + 3)
  }
  const u = x + 12,
    v = right - 32
  d(ink, u - 13, v - 10, 27, 19)
  d('#26616b', u - 12, v - 9, 25, 16)
  d('#8debd6', u - 12, v - 9, 25)
  for (const dx of [-10, 9]) d('#8debd6', u + dx, v - 2, 2)
  if (region) {
    for (let i = 0; i <= 5; i++) d(cream, u - i, v - 6 + i, 2 * i + 1)
    d(cream, u - 4, v, 9, 4)
    d(ink, u - 1, v + 1, 3, 3)
    d(cream, u + 3, v - 5, 2, 4)
  } else {
    for (let i = 0; i < 7; i++) d(cream, u - i, v - 6 + i, i + 1)
    for (let i = 0; i < 5; i++) d('#8debd6', u + 2, v - 4 + i, i + 1)
    d(cream, u - 7, v + 2, 15)
    d(cream, u - 6, v + 3, 13)
  }
  for (const dx of [-9, -2, 5]) d('#8debd6', u + dx, v + 5, 5)
}

export function landing(ctx, ox, oy, ground, t) {
  const x = jetty - ox
  if (x < -60 || x > ctx.canvas.width + 60) return
  ferry(brush(ctx), x, (u) => ground(jetty + u) - oy, t)
}
