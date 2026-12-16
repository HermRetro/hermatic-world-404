import { brush, ink, cream, peach, rose } from '../../brush.js'
import { crossing } from '../travel.js'

const moss = {
  coast: ['#ffbe83', '#9c625e'],
  shore: ['#ffd38d', '#b67157'],
  drowned: ['#90d7ce', '#427d89'],
  amber: ['#ffe399', '#bd803a'],
  ember: ['#ffb262', '#b64442'],
  root: ['#94f2d1', '#266775'],
  rail: ['#eea56f', '#855265'],
  frost: ['#f4fbff', '#8daed7'],
  cloud: ['#ffdbba', '#92708f'],
  glass: ['#ffe39a', '#c57754'],
  silent: ['#c9b6e3', '#76698c'],
  basin: ['#bebeff', '#72578e'],
}
export function edge(ctx, zone, H, night) {
  const { d, rnd, tuft } = brush(ctx, 492)
  // A living oak spans the stream. Its fork carries the swing pivot.
  if (zone.ride === 'rope') {
    const { line, disk } = brush(ctx)
    for (const [color, w] of Object.entries({ [ink]: 15, '#4b2b42': 10, '#814256': 4, '#bc6753': 1 })) {
      line(color, 554, zone.ground(554) + 5, 568, 109, w)
      line(color, 568, 109, 644, 76, w)
      line(color, 644, 76, 720, 88, w)
      line(color, 641, 80, 612, 50, w / 2)
    }
    for (const [x, y, r] of [
      [590, 57, 43],
      [631, 35, 35],
      [666, 52, 25],
      [692, 64, 21],
      [540, 73, 45],
    ]) {
      disk(night ? '#291c35' : '#67283f', x, y, r, r * 0.56)
      disk(night ? '#52233e' : '#ae3946', x - 2, y - 4, r - 3, r * 0.47)
      for (let i = 0; i < 54; i++)
        d(
          night ? (i % 4 ? '#76344a' : '#ae5360') : i % 4 ? '#de6344' : peach,
          x + (rnd() * 1.7 - 0.85) * r,
          y - rnd() * r * 0.42,
          2 + rnd() * 3,
          2,
        )
    }
  }
  const [rim, earth] = moss[zone.id]
  for (let x = 0; x < 1440; x++) {
    if (crossing(zone) && x >= 400 && x <= 1030) continue
    const y = Math.round(zone.ground(x))
    const dip = 6 + Math.sin(x / 21) * 4 + Math.sin(x / 9) * 3
    d(ink, x, y, 1, H - y)
    d('#1c203e', x, y, 1, 13 + dip + rnd() * 8)
    d('#302844', x, y, 1, 9 + dip / 2 + rnd() * 4)
    d('#534058', x, y, 1, 5 + dip / 4 + rnd() * 3)
    d(earth, x, y, 1, 2 + rnd() * 3)
    d(rim, x, y, 1, 1 + (rnd() > 0.72 ? 1 : 0))
    if (rnd() < 0.12) d(earth, x, y + 5 + rnd() * 8, 1 + rnd() * 3)
    if (rnd() < 0.075) d(rim, x, y - 1 - rnd() * 3, 1, 2)
    if (rnd() < 0.032 && zone.id !== 'frost') {
      if (zone.id === 'drowned' || zone.id === 'root') {
        for (let i = 0; i < 3; i++) {
          const h = 3 + rnd() * 11
          for (let j = 0; j < h; j++)
            d(j + 2 < h ? earth : rim, x + i * 2 + Math.sin(j * 0.38 + i), y - j, 2)
        }
      } else tuft(x, y, 4)
    }
    if (zone.id === 'rail' && x >= 315 && x <= 1210) {
      d('#211c33', x, y - 1, 1, 6)
      d('#ffbd83', x, y - 1, 1, 2)
      if (x % 9 < 6) d('#944952', x, y + 2, 1, 3)
    }
    if (x % 41 === 0) {
      const drop = rnd() * 32 + 8
      for (let j = 0; j < drop; j += 3) {
        const u = x + Math.sin(j / 7) * 2
        d('#302949', u, y + j + 9, 2, 3)
        d(j < 11 ? earth : '#51415d', u + (j % 2 ? 1 : -2), y + j + 10, 3)
      }
    }
  }
}

export function waymark(b, x, y, dir = 1, lit = false) {
  const { d, post } = b
  post(x, y, 34)
  d(ink, x - 13, y - 34, 27, 13)
  d(lit ? '#32646e' : '#8b4851', x - 12, y - 33, 25, 10)
  d(lit ? '#8debd6' : peach, x - 12, y - 33, 25)
  d(cream, x - 6, y - 28, 13)
  for (let i = -3; i <= 3; i++) d(cream, x + dir * (6 - Math.abs(i)), y - 28 + i, 2)
}

export function lamp(b, x, y, active, t, wet = false) {
  const { post, d, disk } = b
  post(x, y, 46)
  d(ink, x - 6, y - 48, 13, 16)
  d(rose, x - 7, y - 49, 15, 2)
  d(peach, x - 6, y - 50, 13)
  if (active) {
    disk(wet ? '#48ffeb1c' : '#ff99471c', x, y - 40, 20)
    disk(wet ? '#50f4f924' : '#ffbb5124', x, y - 40, 12)
  }
  d(active ? (wet ? '#4acbc4' : '#ffad54') : '#554d73', x - 4, y - 46, 9, 11)
  d(active ? (wet ? '#cefff2' : cream) : '#887c93', x - 2, y - 44, 5, 7)
  if (active) d(cream, x + 3 * Math.sin(t), y - 52 - ((t * 6) % 9), 1, 2)
}

export function fireplace(b, x, y, t) {
  const { d, disk } = b
  disk(ink, x, y - 1, 14, 3)
  disk('#ff9f5529', x, y - 8, 22)
  for (let i = -2; i <= 2; i++) {
    const h = 8 + Math.sin(t * 7 + i * 4) * 4
    d('#c15549', x + i * 3, y - h - 3, 3, h)
    d('#ffac52', x + i * 3, y - h, 3, h - 2)
    d(cream, x + i * 3, y - h / 2, 2, h / 2)
    d(peach, x + i * 3 + Math.sin(i + t) * 2, y - 13 - ((t * 17 + i * 5 + 22) % 21))
    d('#91616a', x + i * 5, y - 2, 4, 2)
  }
}

export function bench({ d }, x, y, ground) {
  for (const u of [-11, 11]) {
    const h = ground(u) - y + 22
    d(ink, x + u - 2, y - 20, 5, h)
    d('#9a5757', x + u - 1, y - 19, 2, h - 2)
  }
  for (const v of [-18, -9]) {
    d(ink, x - 16, y + v, 33, 6)
    d('#a85a4e', x - 15, y + v + 1, 31, 3)
    d(peach, x - 15, y + v + 1, 31)
  }
}
