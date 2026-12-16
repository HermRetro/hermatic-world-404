import { pattern } from '../../frontier/art/actors/pattern.js'
import { ink, cream, peach } from '../../brush.js'
import { ice, mint } from './buildings.js'

const coat = [
  '.......KKKKKKKK.......',
  '.....KKHHHHHhhhKK.....',
  '....KHHhhhhhhHHhhK....',
  '...KHHhhhHHHHHHHhK....',
  '...KHhhHHHHHFFFFfK....',
  '...KhhHHHHFFFFFFFK....',
  '...KhHHHffFFFFFFFK....',
  '...KHHHfffFFFFFFFK....',
  '...KHFfhhFFFFFFFfK....',
  '....KffhhFFrrFFFfK....',
  '....KhhhfffFFFFfK.....',
  '...KKhhKAAAKKKKKK.....',
  '..KAAAKaaaaAAAAAAK....',
  '...KKKaaAAAADDDDK.....',
  '...KaKKDDDKKKKKAK.....',
  '..KaAAKXXXAAXXDAK.....',
  '..KaAAKxxXAXXxDAK.....',
  '..KAAADKxxYxxDDDAK....',
  '..KDDDDAKxxxDDAAAK....',
  '...KaaAAKKKYBBBBBK....',
  '...KAAAADDKGBBYGKK....',
  '...KKFFFFKxxxDDDAK....',
  '...KDKffKDXXYDDDDK....',
  '..KDDKKKxxXXxDDDDDK...',
  '..KAAaaAAAADDDDaaaK...',
  '...KKKKKKKKKKKKKKK....',
]
const clothes = {
  pip: [
    '#6978ae',
    '#373965',
    '#acbce6',
    '#df665a',
    '#a8424f',
    '#ffdaa6',
    '#e08262',
    '#603044',
    '#a34d40',
  ],
  suri: ['#4ba690', '#2f5270', mint, '#fff1bd', '#ce8d64', '#f1a86d', '#bb5d54', '#542c47', '#331f3d'],
  gardener: ['#964e63', '#552c50', '#e58073', cream, '#aaa9b9', '#d49761', '#a45950', ice, '#c3999c'],
  bo: ['#ca5950', '#713758', peach, '#5c5281', '#3c3454', '#bd7155', '#934954', cream, '#c39288'],
  spinner: ['#487c91', '#263363', '#93e3de', cream, peach, '#f8ab80', '#a85b55', '#bf5d51', '#7d3e4d'],
  porter: ['#8e415b', '#482342', '#ed7e65', ice, '#9994b5', '#d18c5b', '#ad6161', cream, '#8d747e'],
  ada: ['#846ba6', '#47365b', '#d499c0', ice, '#839fc0', '#ffcf99', '#cf7257', '#854157', '#4c3154'],
}
const outfits = {}
for (const [name, [A, D, a, X, x, F, f, H, h]] of Object.entries(clothes)) {
  outfits[name] = pattern(-11, -31, coat, { A, D, a, X, x, F, f, H, h })
}
const boot = pattern(-2, -6, ['KPVVK.', 'KPPPK.', 'KYooK.', 'KBBBLK', 'KLLLLLK', 'KKKKKKK'])
const cap = pattern(-9, -36, [
  '......KKKKKKKK....',
  '...KKKCCYGGGGGKK..',
  '..KCCCCYYGGGGoGoK.',
  '..KYYYGGGoooooooK.',
  '...KNNNNNYGNNNNK..',
  '...KBBBBKCCKBBBLKKK',
  '....KKKKKKKKKKKKKKK',
])
const scarf = pattern(
  -10,
  -34,
  [
    '......KKKKKKK....',
    '...KKKXXaaaaXKK..',
    '.KKXXaaaaaaaAaAK.',
    '.KaaaaAaaAAAAAAAK',
    'KAAAAAAAGGGGGGGGKK',
    'KAAAGGGGKKKKKKKKK',
    '.KKKKKKKK........',
  ],
  { X: cream, a: peach, A: '#d86452' },
)

export function neighbor(b, f, name, x, dir, pleased, pace = 0) {
  const { ctx, d, disk } = b,
    t = f.t + x,
    step = pace * Math.sin(t * 0.82)
  const u = Math.round(x + step),
    y = f.ground(u)
  if (pace) dir = Math.cos(t * 0.82) < 0 ? -1 : 1
  ctx.save()
  ctx.translate(u, y)
  ctx.scale(dir, 1)
  const stride = pace ? Math.round(2 * Math.sin(t * 8)) : 0
  for (const side of [-1, 1]) {
    const foot = side * (3 + stride)
    const v = f.ground(u + foot * dir) - y - (side * stride > 0 ? 1 : 0)
    d(ink, foot - 2, -9, 5, 6 + v)
    boot(b, foot, v)
  }
  ctx.translate(0, Math.sin(t * 2.8) > 0.5 ? -1 : 0)
  outfits[name](b)
  for (const a of [-1, 5]) d(ink, a, t % 4 > 3.8 ? -23 : -25, 2, t % 4 > 3.8 ? 1 : 3)
  if (name === 'pip' || name === 'bo') cap(b)
  if (name === 'bo') {
    d(ink, -2, -21, 9, 5)
    d('#c39288', -1, -21, 7, 4)
    d(cream, -1, -21, 7)
  }
  if (name === 'suri' || name === 'spinner') {
    disk(ink, -8, -28, 5)
    disk('#4c2a46', -8, -28, 4)
    if (name === 'suri') scarf(b)
  }
  if (name === 'ada') {
    for (const a of [0, 6]) {
      disk(ink, a, -24, 3)
      disk(mint, a, -24, 2)
      d(cream, a - 1, -25, 2)
      d(ink, a, -24)
    }
    d(ink, -6, -25, 4)
    d('#844061', -9, -23, 3, 8)
    d(peach, -9, -16, 3, 2)
  }
  if (pleased) {
    const wave = Math.round(Math.sin(t * 4) * 2)
    d(ink, 7, -21 + wave, 6, 10 - wave)
    d(peach, 8, -20 + wave, 4, 6)
    d(cream, 8, -16 + wave, 4, 2)
  } else if (f.night) {
    d(ink, 8, -15, 2, 6)
    d(ink, 5, -11, 8, 9)
    d(peach, 6, -10, 6, 6)
    d(cream, 7, -10, 3, 5)
  }
  ctx.restore()
}

const pigeon = pattern(-9, -11, [
  '...........KKKK..',
  '..........KwwwsK.',
  '..........KwKwwK.',
  '.........KwssswKG',
  '.......KKMTTMTK..',
  'KKKKKKKwwTMMTwK..',
  '.KwwwwssggsswK...',
  '..KKgggggVgwK....',
  '....KKKKKKKK.....',
  '.......o..o......',
  '......ooo.oo.....',
])
export function bird(b, x, y, t, fly = false) {
  pigeon(b, Math.round(x), Math.round(y))
  if (fly) {
    const h = Math.sin(t * 13) * 9
    for (let i = 0; i < 9; i++) {
      b.d(ink, x - i, y - 7 + (h * i) / 9, 2, 6 - i * 0.34)
      b.d(ice, x - i, y - 6 + (h * i) / 9, 2, 4 - i * 0.34)
    }
  }
}

export function ewe(b, f, x, combed) {
  const { d, disk } = b,
    y = f.ground(x)
  for (const s of [-9, -5, 6, 10]) {
    const foot = f.ground(x + s)
    d(ink, x + s - 1, y - 14, 4, foot - y + 14)
    d('#755369', x + s, y - 12, 2, foot - y + 10)
  }
  for (const r of [7, 6]) {
    for (let j = 0; j < 8; j++) {
      const u = x + 10 * Math.cos(j * 0.785),
        v = y - 15 + 6 * Math.sin(j * 0.785)
      disk(r === 7 ? ink : j < 4 ? '#c59990' : cream, u, v, r)
    }
    disk(r === 7 ? ink : cream, x, y - 16, 9, 7)
  }
  const v = y - 16 + (f.hour < 7 || f.hour > 20 ? 4 : Math.round(2 * Math.sin(f.t * 2)))
  disk(ink, x - 13, v, 7, 8)
  disk('#644158', x - 13, v, 6, 7)
  d(ink, x - 23, v - 5, 20, 4)
  d('#b46a66', x - 22, v - 4, 18, 2)
  disk(cream, x - 13, v - 6, 6, 3)
  for (const side of [-1, 1]) d(cream, x - 14 + 3 * side, v - 2, 2, 3)
  d(ink, x - 15, v + 3, 4, 2)
  if (combed) {
    d('#dc5a59', x - 6, y - 24, 4, 17)
    disk(peach, x - 4, y - 9, 3)
    d(cream, x - 5, y - 10, 2, 2)
  }
}
