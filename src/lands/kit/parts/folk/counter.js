import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, arm, skins, hairs, dyes } from './figure.js'

export const stool = pattern(-11, -10, [
  'KKKKKKKKKKKKKKKKK....',
  'KoooooooooooorrrK....',
  '.KKKKKKKKKKKKKKK.....',
  '..KoK.......KrK......',
  '..KoK.......KrK......',
  '.KoK.........KrK.....',
  '.KoKKKKKKKKKKKrK.....',
  'KoKLLLLLLLLLLLKrK....',
  'KoKKKKKKKKKKKKKrK....',
  'KKK...........KKK....',
])
export const shawl = pattern(
  -11,
  -21,
  [
    '.....KKKKKKKKKK.......',
    '...KKaaAAAAAADKK......',
    '..KaaAAYAAYAAADDK.....',
    '.KaAAYAAYAAYAADDDK....',
    '.KaAAAYAAYAAYADDDK....',
    'KaAAYAAYAAYAAADDDDK...',
    'KAAAAYAAYAAYADDDDDK...',
    'KAAYAAAAAAAAADDDDDK...',
    'KDYDYDYDYDYDYDYDYDKKK.',
    '.KtTTTTTTTTTTTTTTTTTtK',
    '.KtTTTTTTTTTTTTTTTTTtK',
    '.KttttttttttttTTTTTttK',
    '..KKKKKKKKKKKKKTTTTtK.',
    '.............KTTTTtK..',
    '.............KTTTTtK..',
    '.............KTTTttK..',
    '.............KTTTttK..',
    '.............KttttK...',
    '.............KLLLLK...',
    '.............KBBBBBK..',
    '.............KKKKKKK..',
  ],
  { a: '#ff9467', A: '#ba4e5d', D: '#763853', Y: '#e8955f' },
)
const bun = pattern(
  -7,
  -8,
  [
    '...KKKKKK....',
    '.KKHHHHhhKK..',
    '.KHHHhHHhhhK.',
    'KHHHHHHhHhhhK',
    'KHHhHHHHhhhhK',
    'KHHHHhhhHhhhK',
    '.KhhHHHHhhhK.',
    '.KKhhhhhhhKK.',
    '.HHHHhhhhhhh.',
    '.HHHHHHHHhhhh',
  ],
  hairs.silver,
)

export const face = head({
  skin: skins.tan,
  hair: hairs.silver,
  top: -31,
  hat(b, p) {
    // One pencil to write with, one for when she cannot find it.
    b.line(ink, -13, -8, 2, -3, 3)
    b.line(peach, -12, -7, 2, -2)
    bun(b)
    b.line(ink, 1, -12, 9, -4, 3)
    b.line(dyes.o, 2, -11, 9, -4)
    b.d(cream, 1, -12, 2, 2)
    for (const x of [-1, 5]) {
      b.d('#efa855', x, 3, 5)
      b.d('#efa855', x, 8, 5)
      b.d('#efa855', x - 1, 4, 1, 4)
      b.d('#efa855', x + 5, 4, 1, 4)
    }
    if (!p.blink) b.d(cream, 8, 4)
  },
})
export const sleeve = ['#ba4e5d', '#763853']

// The list goes over her knee, down to the floor and around the stool.
export function list(b, n) {
  const slip = n > 8 ? n - 8 : 0
  b.d(ink, 7, -14, 9, 13)
  b.d(cream, 8, -13, 7, 12)
  for (let y = 0; y < 5; y++) {
    const v = -12 + ((y * 3 + slip) % 13)
    if (v > -13 && v < -2) b.d('#8c7f97', 9, v, y % 2 ? 4 : 5)
  }
  for (const [x, y, w] of [
    [5, -3, 14],
    [9, -5, 12],
    [3, -1, 20],
  ]) {
    b.d(ink, x - 1, y - 2, w + 2, 4)
    b.d(cream, x, y - 1, w, 2)
    b.d(dyes.s, x, y, w)
  }
}

export function tallying(b, p) {
  const tick = p.act === 'work' && p.n < 9 ? p.n % 3 : 0
  arm(b, [-6, -17], [-3, -11], [6, -11], sleeve, skins.tan)
  const [x, y] = [10 + (tick === 1 ? 1 : 0), -14 + (tick === 2 ? 1 : 0)]
  arm(b, [2, -17], [6, -12], [x, y], sleeve, skins.tan)
  b.line(ink, x + 1, y - 5, x + 3, y + 1, 2)
  b.line(peach, x + 1, y - 5, x + 3, y)
}

export const counter = folk({
  size: [72, 64],
  steps: 12,
  pace: 5,
  tall: 38,
  voice: 4,
  sits: true,
  draw(b, p) {
    stool(b)
    shawl(b)
    list(b, p.act === 'work' ? p.n : 0)
    face(b, p.act === 'work' && !p.seen ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p)
    if (p.act === 'ask') return arm(b, [2, -17], [8, -13], [16, -17], sleeve, skins.tan)
    tallying(b, p)
  },
})
