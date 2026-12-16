import { ink, plum, violet, rose, peach, cream } from '../../brush.js'
import { timber, mint, sea, brass, S, R, lamp, notes, steam } from './craft.js'

// Hair, skin, coat, cuffs, headwear and the tool used on the day shift.
const folk = {
  sela: ['#4a2e46', '#d9845d', '#c15465', peach, 'wrap', 'skein'],
  vela: ['#e89b65', '#ffd598', sea, mint, 'bun', 'skein'],
  neri: ['#754151', '#ffc795', '#62629a', '#baa4d7', 'cap', 'letter'],
  pax: ['#e2c3a3', '#aa614d', '#b1654f', cream, 'cap', 'letter'],
  rill: ['#572f43', '#cc805e', sea, cream, 'puff', 'ladle'],
  cook: ['#a1534b', '#ffce98', '#c45455', peach, 'wrap', 'ladle'],
  toma: ['#563650', '#f7b071', '#93534f', peach, 'helm', 'pick'],
  mina: ['#dc8562', '#efb87f', '#385679', mint, 'helm', 'pick'],
  lumi: ['#ccb4d7', '#b46852', '#36747d', mint, 'bun', 'lens'],
  piri: ['#813d56', '#f5ac7a', '#795287', '#ffae90', 'cap', 'flute'],
  shepherd: ['#e6c8a0', '#c87858', '#386475', mint, 'wrap', 'crook'],
}

function hat({ d, disk, line }, x, y, style, c, trim, hair) {
  if (style === 'bun') {
    disk(ink, x - 5, y - 6, 5)
    disk(hair, x - 5, y - 6, 4)
    d(trim, x - 9, y - 5, 7, 2)
    d(cream, x - 8, y - 9, 3)
    line(brass, x - 10, y - 1, x - 1, y - 9)
    d(mint, x - 11, y - 2, 3, 3)
  } else if (style === 'puff') {
    for (let i = -1; i <= 1; i++) {
      disk(ink, x + i * 5, y - 5 + 2 * Math.abs(i), 5)
      disk(cream, x + i * 5, y - 5 + 2 * Math.abs(i), 4)
    }
    d(cream, x - 6, y - 6, 13, 7)
    d('#ce9080', x - 6, y, 13, 2)
    d('#fff5ce', x - 5, y - 1, 10, 2)
  } else {
    const helm = style === 'helm',
      band = helm ? brass : c
    disk(ink, x, y - 1, 9, 6)
    disk(band, x, y - 1, 8, 5)
    d(trim, x - 5, y - 5, 7)
    d(ink, x - 9, y - 1, 20, 4)
    d(trim, x - 8, y, 18, 2)
    if (helm) {
      d(ink, x + 1, y - 5, 7, 7)
      d(sea, x + 2, y - 4, 5, 5)
      d(cream, x + 3, y - 3, 3, 3)
    } else if (style === 'cap') {
      d(ink, x + 5, y + 2, 8, 2)
      d(c, x + 5, y + 1, 7, 2)
      line(ink, x - 5, y - 1, x - 10, y - 10, 3)
      line(trim, x - 4, y - 1, x - 9, y - 9, 2)
      d(cream, x - 9, y - 9, 2)
    } else {
      d(ink, x - 12, y + 1, 5, 10)
      d(c, x - 11, y + 2, 3, 7)
      d(trim, x - 11, y + 7, 3)
      d(c, x - 13, y, 6, 4)
    }
  }
}

function tool(b, x, y, job, t, trim) {
  const { d, line, disk } = b
  switch (job) {
    case 'lantern':
      lamp(b, x, y - 3)
      break
    case 'tea':
      d(ink, x - 3, y - 4, 8, 7)
      d(cream, x - 2, y - 3, 6, 5)
      d(timber, x - 1, y - 3, 4)
      steam(b, x, y - 4, t, '#ffd69a55')
      break
    case 'letter':
      d(ink, x - 5, y - 6, 12, 9)
      d(cream, x - 4, y - 5, 10, 7)
      line(rose, x - 4, y - 5, x + 1, y - 1)
      line(rose, x + 5, y - 5, x + 1, y - 1)
      d('#c23953', x, y - 2, 3, 3)
      break
    case 'pick': {
      const swing = R(S(t * 3) * 4)
      line(ink, x - 2, y + 6, x + 3 + swing, y - 9, 3)
      line(brass, x - 1, y + 7, x + 4 + swing, y - 8)
      d(ink, x - 2 + swing, y - 10, 13, 4)
      d('#b0c7c8', x - 1 + swing, y - 9, 11, 2)
      d(cream, x - 1 + swing, y - 9, 5)
      break
    }
    case 'ladle':
      line(ink, x - 2, y + 4, x + 4, y - 8, 2)
      line(peach, x - 2, y + 4, x + 4, y - 8)
      disk(ink, x - 2, y + 5, 4, 3)
      d(rose, x - 5, y + 4, 7, 3)
      d(cream, x - 5, y + 4, 5)
      break
    case 'lens':
      d(brass, x, y - 7, 2, 10)
      disk(ink, x + 1, y - 8, 6)
      disk(brass, x + 1, y - 8, 5)
      disk(sea, x + 1, y - 8, 4)
      d(mint, x - 2, y - 10, 5, 2)
      d(cream, x - 1, y - 11, 2, 3)
      break
    case 'flute':
      line(ink, x - 5, y - 6, x + 10, y - 1, 3)
      line(peach, x - 5, y - 5, x + 10, y, 2)
      for (let i = 0; i < 4; i++) d(timber, x + i * 3, y - 3 + i)
      notes(b, x + 12, y - 1, t)
      break
    case 'crook':
      d(ink, x - 1, y - 15, 4, 21)
      d(peach, x, y - 14, 2, 19)
      d(peach, x, y - 16, 6, 2)
      d(peach, x + 5, y - 15, 2, 5)
      break
    case 'skein':
      disk(ink, x, y - 2, 5, 8)
      disk('#d94360', x, y - 2, 4, 7)
      for (let i = -2; i <= 2; i += 2) line(trim, x + i, y - 7, x + i + 1, y + 3)
      d(brass, x - 4, y - 2, 9, 2)
  }
}

// Workers stay within earshot of their counters. Porters cover a longer
// beat, take tea before the shift and carry hand lamps after closing.
export function villager(b, f, who, home, walk = 0) {
  const { d, disk } = b
  const [hair, skin, c, trim, style, job] = folk[who]
  const t = f.t + home,
    morning = f.hour >= 5 && f.hour < 9,
    closed = f.hour < 5 || f.hour >= 19
  const stride = closed || morning ? 0 : walk
  const x = home + R(stride * S(t * 0.7)),
    y = f.ground(x)
  const bob = R(S(t * 2.7) * 0.7)
  for (const side of [-1, 1]) {
    const leg = x + side * (3 + (stride ? R(S(t * 8) * 1.5) : 0)),
      foot = f.ground(leg)
    d(ink, leg - 2, y - 10, 5, foot - y + 7)
    d(violet, leg - 1, y - 9, 3, 5)
    for (let u = leg - 2; u <= leg + 3; u++) d(ink, u, foot - 4, 1, f.ground(u) - foot + 4)
    d(rose, leg - 1, foot - 3, 3)
  }
  const v = y + bob
  d(ink, x - 7, v - 21, 14, 15)
  d(c, x - 6, v - 20, 12, 13)
  d(trim, x - 6, v - 10, 12, 2)
  d(plum, x - 5, v - 17, 3, 7)
  d(ink, x - 9, v - 18, 6, 9)
  d(c, x - 8, v - 17, 4, 6)
  d(trim, x - 8, v - 14, 4, 2)
  d(skin, x - 7, v - 12, 3, 3)
  d(timber, x - 2, v - 14, 8, 2)
  d(peach, x + 1, v - 15, 3, 3)
  disk(ink, x, v - 26, 9, 8)
  d(ink, x - 7, v - 29, 16, 10)
  disk(hair, x, v - 26, 8, 7)
  d(skin, x - 3, v - 29, 11, 9)
  d(skin, x - 5, v - 25, 2, 3)
  d(hair, x - 4, v - 30, 6, 3)
  d(hair, x - 4, v - 28, 2, 3)
  d(rose, x - 1, v - 22, 3, 1)
  for (const eye of [0, 5]) d(ink, x + eye, v - 25, 2, t % 4 < 0.14 ? 1 : 3)
  hat(b, x, v - 31, style, c, trim, hair)
  d(trim, x - 6, v - 20, 13, 2)
  d(trim, x - 5, v - 18, 3, 5)
  const hand = Math.min(v - 15 + R(S(t * 3) * 1.2), f.ground(x + 10) - 10)
  d(ink, x + 5, hand - 2, 7, 6)
  d(c, x + 5, hand - 1, 5, 4)
  tool(b, x + 10, hand, closed ? 'lantern' : morning ? 'tea' : job, t, trim)
  d(skin, x + 7, hand, 3, 3)
}

export function cat({ d, disk, line }, f, home) {
  const t = f.t + home,
    x = home + R(9 * S(t * 0.92)),
    y = Math.min(f.ground(x - 7), f.ground(x + 10), f.ground(x))
  if (f.hour < 6 || (f.hour > 12 && f.hour < 16)) {
    for (let a = x - 6; a <= x + 6; a++) d(ink, a, y - 4, 1, f.ground(a) - y + 4)
    disk(ink, x, y - 6, 9, 4)
    disk(brass, x, y - 6, 8, 3)
    d(peach, x - 5, y - 3, 10, 2)
    d(ink, x + 2, y - 5, 3)
    d(brass, x + 4, y - 10, 3, 5)
    return
  }
  const wag = R(S(t * 2) * 3)
  line(ink, x - 6, y - 5, x - 11 + wag, y - 15, 3)
  line(brass, x - 5, y - 5, x - 10 + wag, y - 14, 2)
  d(cream, x - 10 + wag, y - 15, 2, 3)
  for (const i of [-5, 4]) {
    const u = x + i + R(S(t * 7 + i) * 1.5)
    for (let a = u - 1; a <= u + 2; a++) d(ink, a, y - 8, 1, f.ground(a) - y + 8)
    d(peach, u, y - 5, 2, 3)
  }
  disk(ink, x, y - 7, 8, 5)
  disk(brass, x, y - 7, 7, 4)
  for (const i of [-4, 0]) d(timber, x + i, y - 11, 2, 4)
  d(ink, x + 2, y - 14, 10, 10)
  for (const i of [3, 10]) d(ink, x + i - 1, y - 17, 3, 4)
  d(peach, x + 3, y - 13, 8, 8)
  for (const i of [4, 9]) d(ink, x + i, y - 11, 1, 2)
  d(cream, x + 5, y - 8, 4, 3)
  d(rose, x + 6, y - 8, 2)
}
