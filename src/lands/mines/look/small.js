import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { brass, chain, iron, wood } from '../../kit/parts/rides/art.js'
import { swing } from '../parts/trifle.js'

// What lies about in the mine and answers to E. Each is drawn with the middle of its foot at x, y; `now` says how
// long ago it was touched, see parts/trifle.js.
const R = Math.round
const cold = ['#262a4c', '#3a3656', '#605878']
const lit = [...cold].reverse()

const block = ({ d }, x, y, w, h, tones) => {
  const [light, face, dark] = tones
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(dark, x, y, w, h)
  d(face, x, y, w, h - 1)
  d(light, x, y, w, 1)
}
const woods = [wood.light, wood.face, wood.dark]
const irons = [iron.light, iron.face, iron.dark]
const brasses = [brass.light, brass.face, brass.dark]

/** Steam: three grains that rise and go. */
export function steam(b, x, y, time, still = false) {
  for (let n = 0; n < 3; n++) {
    const u = still ? 0.4 : (time * 0.5 + n / 3) % 1
    b.ctx.globalAlpha = 0.7 * (1 - u)
    b.d('#d6c6d2', x + R(2 * Math.sin(u * 6 + n * 2)), y - R(u * 12), 1, 2)
  }
  b.ctx.globalAlpha = 1
}

export function kettle(b, x, y, now) {
  const lid = now.left > 0 && !now.still ? R(Math.abs(Math.sin(now.past * 22)) * 3 * now.left) : 0
  block(b, x - 6, y - 10, 12, 9, lit)
  b.line(ink, x + 6, y - 6, x + 10, y - 10, 3)
  b.line(iron.face, x + 6, y - 6, x + 10, y - 10, 1)
  b.d(ink, x - 5, y - 13 - lid, 10, 3)
  b.d(iron.face, x - 4, y - 12 - lid, 8, 1)
  b.d(brass.light, x - 1, y - 14 - lid, 2, 2)
  for (const u of [-6, 5]) b.d(ink, x + u, y - 17, 1, 8)
  b.d(ink, x - 6, y - 18, 12, 1)
  if (now.left > 0) steam(b, x + 11, y - 12, now.w.time * 3, now.still)
}

/** A boot, and what lives in it looks out when it is shaken. */
export function boot(b, x, y, now) {
  const lean = swing(now, 1, 24)
  if (now.left > 0.3) {
    // Two ears, two eyes.
    const up = R(Math.min(1, (now.past || 0) * 5) * 6)
    b.d(ink, x - 6, y - 12 - up, 9, 8)
    b.d('#a9a2c0', x - 5, y - 11 - up, 7, 7)
    for (const u of [-6, 1]) b.d('#e29a90', x + u, y - 13 - up, 2, 3)
    for (const u of [-4, 0]) b.d(ink, x + u, y - 9 - up, 1, 2)
  }
  b.d(ink, x - 7 + lean, y - 13, 10, 13)
  b.d('#6d3945', x - 6 + lean, y - 12, 8, 11)
  b.d('#9f514b', x - 6 + lean, y - 12, 3, 9)
  b.d(ink, x + 2, y - 6, 8, 6)
  b.d('#6d3945', x + 2, y - 5, 7, 4)
  b.d('#c57351', x + 3, y - 5, 4, 1)
  b.d('#a9a2c0', x - 6, y - 2, 15, 1)
  for (const v of [-10, -7]) b.d(peach, x - 2 + lean, y + v, 3, 1)
}

/** A tin bowl under a drip. `it.full` 0 to 1. */
export function bowl(b, x, y, now) {
  const { it, w } = now
  const tip = now.left > 0.5 ? 2 : 0
  b.d(ink, x - 9, y - 7 + tip, 18, 3)
  b.d(iron.light, x - 8, y - 6 + tip, 16, 1)
  for (let n = 0; n < 4; n++) b.d(n === 3 ? ink : iron.dark, x - 7 + n, y - 4 + n, 14 - 2 * n, 1)
  b.d(iron.face, x - 6, y - 4, 4, 2)
  if (it.full > 0.3) b.d('#4fb8c9', x - 7, y - 6 + tip, R(14 * it.full), 1)
  // The next drop on its way.
  const u = (w.time - it.fell) / it.every
  if (u > 0.86 && !now.still) b.d('#b6f2f5', x, y - 6 - R(110 * (1 - (u - 0.86) / 0.14) ** 0.6), 1, 3)
}

/** Straw that knees have worn. */
export function straw(b, x, y, now) {
  for (let n = 0; n < 34; n++) {
    const u = -46 + ((n * 37) % 92)
    const stir = now.left > 0 && !now.still ? R(2 * Math.sin(now.past * 14 + n) * now.left) : 0
    const long = 4 + (n % 5)
    b.d(n % 3 ? '#a8743a' : '#d9a24e', x + u, y - 1 - (n % 2) - Math.max(0, stir), long, 1)
  }
  for (const u of [-14, 10]) b.d('#5c344a', x + u, y - 1, 9, 1)
}

export function mug(b, x, y, tone = cream, lean = 0) {
  b.d(ink, x - 4 + lean, y - 8, 8, 8)
  b.d(tone, x - 3 + lean, y - 7, 6, 6)
  b.d('#ffffff', x - 3 + lean, y - 7, 1, 5)
  b.d(ink, x + 4 + lean, y - 6, 3, 1)
  b.d(ink, x + 6 + lean, y - 6, 1, 4)
  b.d(ink, x + 4 + lean, y - 3, 3, 1)
}

/** Handles without heads, leaning in a row. */
export function handles(b, x, y, now) {
  for (let n = 0; n < 5; n++) {
    const late = { ...now, past: now.past - n * 0.12 }
    const aside = late.past > 0 ? swing(late, 2, 12) : 0
    const u = x - 18 + n * 9
    b.line(ink, u - 1, y - 2, u + 2 + aside, y - 30 - (n % 3) * 2, 4)
    b.line(wood.face, u, y - 2, u + 3 + aside, y - 30 - (n % 3) * 2, 2)
    b.d(wood.light, u + 3 + aside, y - 30 - (n % 3) * 2, 1, 6)
  }
  block(b, x - 23, y - 14, 48, 3, woods)
}

export function rail(b, x, y, now) {
  block(b, x - 24, y - 4, 48, 3, woods)
  for (let n = 0; n < 4; n++) {
    const u = x - 18 + n * 12
    b.d(iron.light, u, y - 1, 1, 4)
    if (n === 2) continue
    const aside = swing({ ...now, past: Math.max(0, now.past - n * 0.15) }, 2)
    const [dark, face, light] = [
      ['#2f5550', '#4b776a', '#6f9a86'],
      ['#54304a', '#7a3a4c', '#a45658'],
      [],
      ['#262a4c', '#3a3656', '#605878'],
    ][n]
    for (let v = 0; v < 24; v++) {
      const half = v < 3 ? 2 : 4 + (v >> 4)
      const s = R((aside * v) / 24)
      b.d(ink, u - half - 1 + s, y + 1 + v, 2 * half + 2)
      b.d(face, u - half + s, y + 1 + v, 2 * half)
      b.d(v < 4 ? light : dark, u + 1 + s, y + 1 + v, half - 1)
    }
    b.d(ink, u - 5 + aside, y + 25, 11, 1)
  }
}

/** A mug with a pencil in it. The pencil is chewed at both ends. */
export function pencils(b, x, y, now) {
  const aside = swing(now, 2, 16)
  b.line(ink, x - 1, y - 6, x - 2 + aside, y - 16, 3)
  b.line('#ed965b', x, y - 6, x - 1 + aside, y - 15, 1)
  b.d('#5c344a', x - 1 + aside, y - 16, 1, 2)
  mug(b, x, y, '#4fb8c9')
}

/** Snow that has come a long way down, and lies here without melting. */
export function snow(b, x, y, now) {
  for (let n = 0; n < 7; n++) {
    const dent = now.left > 0 && Math.abs(n) < 5 ? 1 : 0
    const half = R(30 * Math.sqrt(1 - ((6 - n + dent) / 8) ** 2))
    b.d(n < 2 ? '#f5faff' : n < 5 ? '#c9d8f0' : '#8d9cc8', x - half, y - 7 + n + dent, 2 * half + 1, 1)
  }
  b.d('#8d9cc8', x - 9, y - 4, 5, 1)
  b.d('#8d9cc8', x + 6, y - 3, 7, 1)
}

/** A pick that somebody left in the rock, up to its eye. */
export function pick(b, x, y, now) {
  const aside = swing(now, 3, 18)
  b.line(ink, x - 9, y - 21, x + 10, y - 17, 5)
  b.line(iron.face, x - 8, y - 20, x + 10, y - 16, 2)
  b.d(iron.light, x - 8, y - 20, 9, 1)
  b.line(ink, x - 1, y - 19, x + 6 + aside, y - 1, 4)
  b.line(wood.face, x, y - 18, x + 7 + aside, y - 1, 2)
}

export function oilcan(b, x, y, now) {
  const tip = now.left > 0.4 ? 2 : 0
  block(b, x - 5, y - 8, 9, 8, brasses)
  b.d(ink, x - 3, y - 11, 5, 3)
  b.line(ink, x + 2, y - 9, x + 11, y - 13 + tip, 3)
  b.line(brass.face, x + 2, y - 8, x + 11, y - 12 + tip, 1)
  if (now.left > 0.2 && now.left < 0.8) b.d('#241a33', x + 12, y - 10 + R((0.8 - now.left) * 16), 2, 2)
}

/** A hook on a chain over a hole. `long` pixels of it hang from the roof. */
export function hook(b, x, y, now) {
  const aside = swing(now, 5, 5)
  const { h } = now.it
  chain(b, x, y - h, y - 14, 0)
  b.line(ink, x, y - 16, x + aside, y - 10, 4)
  b.d(ink, x - 3 + aside, y - 12, 7, 5)
  b.d(iron.face, x - 2 + aside, y - 11, 5, 3)
  b.line(ink, x + aside, y - 8, x + aside, y - 4, 3)
  b.line(ink, x + aside, y - 3, x - 5 + aside, y - 2, 3)
  b.line(iron.light, x + aside, y - 7, x + aside, y - 4, 1)
  b.d(iron.light, x - 5 + aside, y - 5, 1, 3)
}

/** A horseshoe on a nail, small enough for a pony. */
export function shoe(b, x, y, now) {
  const aside = swing(now, 3, 8)
  b.d(iron.light, x, y - 14, 2, 2)
  for (const s of [-1, 1]) {
    b.line(ink, x + s * 2, y - 12, x + s * 5 + aside, y - 6, 4)
    b.line(ink, x + s * 5 + aside, y - 6, x + s * 3 + aside, y - 1, 4)
    b.line(iron.face, x + s * 2, y - 12, x + s * 5 + aside, y - 6, 2)
    b.line(iron.face, x + s * 5 + aside, y - 6, x + s * 3 + aside, y - 1, 2)
  }
  b.d(iron.light, x - 4, y - 9, 1, 3)
}

/** A lamp on a table or a shelf. It burns low for a while after somebody has turned its wick. */
export function wick(b, x, y, now) {
  const low = now.it.times % 2
  block(b, x - 4, y - 4, 8, 4, brasses)
  b.d(ink, x - 4, y - 13, 9, 9)
  b.d(low ? '#a85c50' : '#ffb45e', x - 3, y - 12, 7, 8)
  b.d(low ? '#ed965b' : '#fff3bb', x - 1, y - (low ? 7 : 10), 3, low ? 3 : 6)
  block(b, x - 3, y - 15, 7, 2, brasses)
  b.d(ink, x, y - 18, 1, 3)
  emit(b.ctx, x, y - 8, low ? 34 : 70, 0xffcc87, low ? 0.5 : 1)
}

/** A handprint in felt, that fills again. Without `left` there is only the felt. */
export function print(b, x, y, { left }) {
  if (left <= 0) return
  b.ctx.globalAlpha = Math.min(1, left * 2)
  b.d('#1f3a3a', x - 4, y - 8, 8, 7)
  for (const [u, v, h] of [
    [-4, -13, 6],
    [-1, -15, 8],
    [2, -14, 7],
  ])
    b.d('#1f3a3a', x + u, y + v, 2, h)
  b.d('#1f3a3a', x + 4, y - 7, 3, 2)
  b.d('#6f9a86', x - 4, y - 1, 8, 1)
  b.ctx.globalAlpha = 1
}

/** Letters three pixels high, by somebody who did not want to wake anybody. */
export function ssh(b, x, y) {
  const chalk = '#a9b8a8'
  for (const u of [0, 4]) {
    b.d(chalk, x + u, y - 3, 2, 1)
    b.d(chalk, x + u, y - 2, 1, 1)
    b.d(chalk, x + u + 1, y - 1, 1, 1)
    b.d(chalk, x + u - 1, y, 2, 1)
  }
  b.d(chalk, x + 8, y - 4, 1, 5)
  b.d(chalk, x + 9, y - 2, 1, 1)
  b.d(chalk, x + 10, y - 1, 1, 2)
}

const cap = (b, x, y) => {
  b.d(ink, x - 6, y - 5, 12, 5)
  b.d('#9f514b', x - 5, y - 4, 9, 3)
  b.d('#c57351', x - 5, y - 4, 5, 1)
  b.d('#6d3945', x + 3, y - 1, 5, 1)
  b.d(brass.light, x - 1, y - 3, 2, 1)
}
const seat = [
  [ink, 4],
  [wood.dark, 2],
]
/**
 * A chair that folds, with a cap on its back. For a moment it bears her, then it lies there like a pair of
 * scissors, thinks it over and stands up again. To the tune of an errand the cap rises by one pixel.
 */
export function folding(b, x, y, now) {
  const flat = now.left > 0.12
  const lifts = now.w.time < (now.it.tips ?? -1) ? 1 : 0
  const [high, wide] = flat ? [5, 15] : [17, 8]
  for (const [tone, thick] of seat) {
    b.line(tone, x - wide, y - high, x + wide - 2, y - 3, thick)
    b.line(tone, x - wide, y - 3, x + wide - 2, y - high, thick)
    if (!flat) b.line(tone, x - 8, y - 17, x - 10, y - 31, thick)
  }
  if (!flat) {
    block(b, x - 9, y - 18, 18, 2, woods)
    block(b, x - 12, y - 31, 4, 6, woods)
  }
  cap(b, x - (flat ? 2 : 9), y - (flat ? 6 : 30) - lifts)
}

/** Toma's tin. First it is warm, then it is open, with a sandwich somebody has bitten into. */
export function tin(b, x, y, now) {
  const { it } = now
  const open = it.times > 1
  if (open) {
    block(b, x - 9, y - 17, 17, 8, irons)
    // Bread, and what is between it.
    b.d(ink, x - 6, y - 12, 12, 5)
    b.d('#f3e0bb', x - 5, y - 11, 9, 4)
    b.d('#f3cf5e', x - 5, y - 9, 8, 1)
    b.d(ink, x + 3, y - 12, 3, 2)
  } else block(b, x - 9, y - 11, 17, 3, irons)
  block(b, x - 9, y - 8, 17, 8, lit)
  b.d(iron.light, x - 7, y - 6, 1, 4)
  b.d(brass.light, x - 1, y - 9, 3, 2)
  if (now.left > 0) steam(b, x, y - (open ? 17 : 12), now.w.time, now.still)
}

/** Five mugs on a board, and each of them still steams. */
export function mugs(b, x, y, now) {
  for (const u of [-25,20]) {
    block(b,x+u,y+3,4,5,woods)
    b.d(ink,x+u+1,y+5,2,1)
  }
  block(b, x - 31, y, 62, 3, woods)
  for (let n = 0; n < 5; n++) {
    const mine = now.it.last === n
    const lean = mine ? swing(now, 1, 20) : 0
    mug(b, x - 25 + n * 12, y, ['#4fb8c9', '#c57aa8', '#fff3bb', '#8f62b8', '#ed965b'][n], lean)
    steam(b, x - 25 + n * 12, y - 9, now.w.time + n * 0.37, now.still)
  }
}

/** Strokes in fives on the wall, more than anybody would count. The newest is hers. */
export function strokes(b, x, y, now) {
  const { it } = now
  // Once both lines are filled the miners wipe the lower row.
  for (let n = 0; n < 31 + it.times % 20; n++) {
    const u = x - 26 + (n % 25) * 2 + Math.floor((n % 25) / 5) * 2
    const v = y - 22 + Math.floor(n / 25) * 9
    const tone = n > 30 ? '#ffe2a0' : '#a9a2c0'
    if (n % 5 === 4) b.line(tone, u - 9, v + 5, u, v + 1)
    else b.d(tone, u, v, 1, 6)
  }
}

/** A bench on which the warmth of five people still shows. */
export function warmBench(b, x, y, now) {
  block(b, x - 32, y - 11, 64, 4, woods)
  for (const u of [-28, 24]) block(b, x + u, y - 6, 4, 6, woods)
  const beat = now.still ? 1 : 0.8 + 0.2 * Math.sin(now.w.time * 1.4)
  for (let n = 0; n < 5; n++) {
    const u = x - 26 + n * 13
    b.d('#ed965b', u - 4, y - 11, 8, 2)
    b.d('#ffcc87', u - 2, y - 11, 4, 1)
    emit(b.ctx, u, y - 12, 12, 0xed965b, 0.7 * beat)
  }
}

/** What has been baked at ten and left to cool for one. It is as hard as it looks. */
export function baked(b, x, y, now) {
  const aside = swing(now, 1, 30)
  b.d(ink, x - 7 + aside, y - 7, 14, 7)
  b.d('#9f514b', x - 6 + aside, y - 6, 12, 5)
  b.d('#c57351', x - 6 + aside, y - 6, 12, 2)
  for (const u of [-3, 1, 5]) b.d('#ffcc87', x + u - 1 + aside, y - 6, 1, 2)
  if (now.left > 0) emit(b.ctx, x, y - 4, 26, 0xffcc87, now.left)
}

/** Five coats on five hooks, the last of them small. */
export function fiveCoats(b, x, y, now) {
  block(b, x - 27, y - 42, 54, 3, woods)
  const cloths = [
    ['#2f5550', '#4b776a'],
    ['#54304a', '#7a3a4c'],
    ['#262a4c', '#3a3656'],
    ['#6d3945', '#9f514b'],
    ['#11172f', '#efe4e0'],
  ]
  for (const [n, [dark, face]] of cloths.entries()) {
    const u = x - 21 + n * 10
    const aside = swing({ ...now, past: Math.max(0, now.past - n * 0.14) }, 2)
    const long = n === 4 ? 17 : 28
    b.d(iron.light, u, y - 39, 1, 3)
    for (let v = 0; v < long; v++) {
      const half = v < 3 ? 2 : 4 + (v > 18 ? 1 : 0)
      const s = R((aside * v) / long)
      b.d(ink, u - half - 1 + s, y - 37 + v, 2 * half + 2)
      b.d(face, u - half + s, y - 37 + v, 2 * half)
      b.d(dark, u + s, y - 37 + v, half)
    }
    b.d(ink, u - 5 + aside, y - 37 + long, 11, 1)
  }
}

/** A bench with four pairs of boots under it, and room for one more. */
export function boots(b, x, y, now) {
  const hops = now.left > 0 && !now.still ? R(Math.abs(Math.sin(now.past * 12)) * 3 * now.left) : 0
  for (let n = 0; n < 4; n++) {
    const u = x - 19 + n * 9
    const up = n === now.it.times % 4 ? hops : 0
    b.d(ink, u - 1, y - 7 - up, 7, 7)
    b.d('#6d3945', u, y - 6 - up, 4, 5)
    b.d('#9f514b', u, y - 6 - up, 2, 3)
    b.d('#6d3945', u + 3, y - 3 - up, 2, 2)
  }
  block(b, x - 23, y - 14, 46, 4, woods)
  for (const u of [-22, 19]) block(b, x + u, y - 9, 3, 9, woods)
}

/** A lamp on a post, to be swung for somebody far away. */
export function signal(b, x, y, now) {
  const aside = swing(now, 6, 5)
  block(b, x - 9, y - 38, 3, 38, woods)
  block(b, x - 9, y - 38, 13, 3, woods)
  b.line(iron.light, x + 2, y - 35, x + 2 + aside, y - 28)
  const u = x + 2 + aside
  b.d(ink, u - 5, y - 28, 10, 13)
  b.d(brass.face, u - 4, y - 27, 8, 2)
  b.d('#ffb45e', u - 3, y - 25, 6, 7)
  b.d('#fff3bb', u - 1, y - 23, 3, 4)
  b.d(brass.dark, u - 4, y - 17, 8, 1)
  emit(b.ctx, u, y - 21, 62, 0xffcc87, 0.9)
}

/** Small stones in a heap, one of which is always the next. */
export function pebbles(b, x, y) {
  for (const [u, v, r] of [
    [-6, -2, 2],
    [0, -2, 3],
    [6, -2, 2],
    [3, -6, 2],
  ]) {
    b.disk(ink, x + u, y + v, r + 1)
    b.disk('#3a3656', x + u, y + v, r)
    b.d('#605878', x + u - 1, y + v - r + 1, 2, 1)
  }
}

/** A board with one nail left. */
export function board(b, x, y, now) {
  const up = now.left > 0 && !now.still ? R(Math.abs(Math.sin(now.past * 7)) * 5 * now.left) : 0
  b.line(ink, x - 14, y - 4 - up, x + 13, y - 3, 5)
  b.line(wood.dark, x - 13, y - 3 - up, x + 13, y - 2, 3)
  b.line(wood.light, x - 13, y - 3 - up, x + 13, y - 2, 1)
  b.d(iron.light, x + 10, y - 4, 2, 1)
}

/** A bit of rail on two sleepers. */
export function rails(b, x, y, now) {
  for (const u of [-10, 5]) block(b, x + u, y - 2, 6, 2, woods)
  b.d(ink, x - 15, y - 6, 30, 4)
  b.d(iron.face, x - 14, y - 5, 28, 2)
  b.d(iron.light, x - 14, y - 5, 28, 1)
  if (now.left <= 0) return
  // The blow, running along it.
  const u = now.still ? 0 : R(((now.past * 90) % 28) - 14)
  b.d(cream, x + u, y - 6, 3, 2)
}

/** A lamp that has not burned for years, and tries. */
export function deadLamp(b, x, y, now) {
  const aside = swing(now, 1, 26)
  // The haulage way is in silhouette. A metal foot picks out the sill.
  b.d(iron.dark,x-7,y-1,15,2)
  b.d(iron.face,x-6,y-1,3,1)
  const u = x + aside
  b.d(ink, u - 5, y - 15, 11, 15)
  b.d(iron.face, u - 4, y - 14, 9, 2)
  b.d('#241c38', u - 3, y - 11, 7, 8)
  b.d('#3a3056', u - 3, y - 11, 2, 7)
  b.d(iron.dark, u - 4, y - 2, 9, 1)
  b.d(ink, u, y - 19, 1, 4)
  const spark = now.left > 0.35 && now.left < 0.6
  if (!spark) return
  b.d('#ffcc87', u, y - 7, 2, 3)
  emit(b.ctx, u, y - 6, 30, 0xffcc87, 0.7)
}

/** A cake of wax for the strip over the door, with thumbs in it. */
export function wax(b, x, y, { left }) {
  b.d(ink, x - 8, y - 6, 16, 6)
  b.d('#cfa766', x - 7, y - 5, 14, 4)
  b.d('#ffcc87', x - 7, y - 5, 14, 1)
  b.d('#a8743a', x - 5, y - 4, 3, 2)
  if (left > 0) b.d('#a8743a', x + 1, y - 4, 4, left > 0.3 ? 2 : 1)
}

export function chest(b, x, y) {
  block(b, x - 11, y - 18, 22, 18, woods)
  for (const v of [-12, -6]) b.d(wood.dark, x - 10, y + v, 20, 1)
  b.d(ink, x - 6, y - 15, 12, 8)
  b.d('#efe4e0', x - 5, y - 14, 10, 6)
  b.d('#4fb8c9', x - 2, y - 13, 4, 3)
  b.d('#4fb8c9', x + 2, y - 12, 2, 1)
}
