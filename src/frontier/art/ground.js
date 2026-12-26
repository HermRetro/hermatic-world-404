import { brush, ink, cream, peach, rose } from '../../art/brush.js'
import { crossing } from '../travel.js'
import { markers, width } from '../routes.js'
import { subsoil } from './subsoil.js'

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
export function edge(ctx, zone, H) {
  const b = brush(ctx, 492)
  if (crossing(zone)) {
    bank(b, zone, H, 0, 400)
    bank(b, zone, H, 1031, width)
  } else bank(b, zone, H, 0, width)
}
function bank(b, zone, H, start, end) {
  const { d, rnd, tuft } = b
  const [rim, earth] = moss[zone.id]
  const stops = markers(zone)
  const repair = stops.find((s) => s.kind === 'repair').x
  for (let x = start; x < end; x++) {
    const y = Math.round(zone.ground(x))
    const dip = 6 + Math.sin(x / 21) * 4 + Math.sin(x / 9) * 3
    d(ink, x, y, 1, H - y)
    d('#1c203e', x, y, 1, 13 + dip + rnd() * 8)
    d('#302844', x, y, 1, 9 + dip / 2 + rnd() * 4)
    d('#534058', x, y, 1, 5 + dip / 4 + rnd() * 3)
    d(earth, x, y, 1, 2 + rnd() * 3)
    d(rim, x, y, 1, 1 + (rnd() > 0.72 ? 1 : 0))
    if (rnd() < 0.12) d(earth, x, y + 5 + rnd() * 8, 1 + rnd() * 3)
    const clear = stops.some((s) => Math.abs(x - s.x) < 26)
    if (!clear && rnd() < 0.075) d(rim, x, y - 1 - rnd() * 3, 1, 2)
    if (zone.id === 'frost') {
      d('#51668b', x, y + 4, 1, 5 + Math.sin(x / 10) * 2)
      d('#768fb4', x, y + 3, 1, 3)
    }
    if (zone.id === 'glass') {
      const v = y + 8 + Math.sin(x / 24) * 2
      d('#733e4f', x, v, 1, 3)
      if (Math.cos(x / 12) > -0.5) d('#b36957', x, v)
      if (Math.sin(x / 27) > 0.15) d('#533550', x, v + 7 + Math.sin(x / 19) * 3, 1, 2)
    }
    const rail = zone.id === 'rail' && x >= 315 && x <= 1210
    if (!clear && rnd() < 0.032 && zone.id !== 'frost' && !rail) {
      if (zone.id === 'drowned' || zone.id === 'root') {
        for (let i = 0; i < 3; i++) {
          const h = 3 + rnd() * 11
          for (let j = 0; j < h; j++)
            d(j + 2 < h ? earth : rim, x + i * 2 + Math.sin(j * 0.38 + i), y - j, 2)
        }
      } else if (zone.id === 'glass' || zone.id === 'basin') {
        d(earth, x - 1, y - 2, 4, 2)
        d(rim, x, y - 3, 2)
      } else tuft(x, y, 4)
    }
    // Worn paving leads to the working face of the landmark. Keep the
    // rail itself continuous through the station.
    const step = Math.abs(x - repair)
    if (!rail && step < 36 && step % 9 < 8) {
      d('#382941', x, y + 1, 1, 4)
      d(earth, x, y, 1, 4)
      d(rim, x, y, 1, step < 16 ? 2 : 1)
    }
    if (rail) {
      d('#211c33', x, y - 1, 1, 6)
      d('#ffbd83', x, y - 1, 1, 2)
      if (x % 9 < 6) d('#944952', x, y + 2, 1, 3)
    }
  }
  subsoil(b, zone, start, end, earth)
}

// The enamel button follows the far shore's dot on the chart. Blue for
// somewhere she has been, with a lit centre if its signal is working.
export function waymark(b, x, y, dir, seen, lit) {
  const { d, disk, post } = b
  post(x, y, 55)
  const v = y - 48
  for (let j = -8; j <= 8; j++) {
    const w = 22 - Math.abs(j)
    const left = x - (dir < 0 ? w : 17)
    d(ink, left, v + j, w + 18)
    if (Math.abs(j) < 8) d(j === -7 ? peach : j > 4 ? '#643b50' : '#955256', left + 2, v + j, w + 14)
  }
  const u = x - dir * 9
  disk(ink, u, v, 7)
  disk(seen || lit ? '#95b6dc' : '#55527a', u, v, 5)
  disk(lit ? '#ff9f55' : '#23264a', u, v, 3)
  if (lit) d(cream, u - 1, v - 1, 2, 2)
  d(cream, x + (dir < 0 ? -12 : 0), v, 13, 2)
  for (let i = -4; i <= 4; i++) d(cream, x + dir * (12 - Math.abs(i)) - 1, v + i, 3, 2)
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
