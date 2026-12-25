import { ink, peach } from '../../art/brush.js'
import { pattern } from '../../frontier/art/actors/pattern.js'
import { got } from '../kit/text/gained.js'

// Six things that people of the lands have left on the old ring road round the sea.
// The brass badge, the chipped rim and the tag on the sparrow are small enough to miss in the grass.
const cap = pattern(-10, -11, [
  '....KKKKKKKKKKK.....',
  '..KKMTTTTTTTTTTKK...',
  '.KMTTTTTTTTttttttK..',
  '.KTTTTTtttttGGGttK..',
  '..KttttttttGYwYGK...',
  '...KttttttttGGGK....',
  '...KYYYYYYYYYYGK....',
  '...KBBBBBBBBBBBK....',
  '...KNNNNNNNggggPKKK.',
  '...KtttttKPPPPPPPPPK',
  '...KKKKKKKKKKKKKKKK.',
])

const bowls = pattern(-13, -9, [
  'KKKKKKKKKKKK.KKKKKKKKKKKK',
  'KMMMMMMMMMMK.KYYYYYYKKYYK',
  'KMTTTTTTTTtK.KYoooooKooLK',
  'KTTTTTTTTttK.KoooooooLLLK',
  '.KTTMMMTttK...KooYYYooLK.',
  '..KTtttttK.....KoLLLLLK..',
  '...KKKKKK.......KKKKKK...',
  '...KMMMTK.......KYYYoK...',
  '...KKKKKK.......KKKKKK...',
])

const nightcap = pattern(
  -10,
  -13,
  [
    '........KKKKKKK......',
    '......KKwwwwggPKK....',
    '.....KwwgggPPPVVKKK..',
    '....KgggPPVVVg.gwwgK.',
    '...KggPPVVVwwK.KwwwK.',
    '..KgPPVVVwwwgK.KgwgK.',
    '..KPVVVwwwwggK..KKK..',
    '.KPVVwwwwggVPK.......',
    '.KKKKKKKKKKKKKK......',
    'KwwwwwwwwwwwwggK.....',
    'KwwwwwwwwwwggggK.....',
    'KggggggggggggVPK.....',
    '.KKKKKKKKKKKKKK......',
  ],
  { V: '#a285be', g: '#dcd4ed' },
)

const coat = pattern(-12, -12, [
  '....KKKKK.....KKKKK.....',
  '..KKwwwwgKKKKKgwwwwKK...',
  '.KRRgwwwwgBBBgwwwggLRKK.',
  'KRRRLggwwwgBgwwwggLLLLLK',
  'KooRRLKgggwKwgggKLRRooLK',
  'KRRLLLBKKKgKgKKKBLLLLLBK',
  'KLLLLLBLLLKKKLGGLLLLLLBK',
  'KLLLLLLLLLBKBLGYLLLLLBBK',
  'KBBBBBBBBBBKBBBBBBBBBBBK',
  'KRRLLLLLLLBKBLLLGGLLLLLK',
  'KLLBBBBBBBKBBBBBBBBBBBBK',
  '.KKKKKKKKKKKKKKKKKKKKKK.',
])

const hat = pattern(-12, -12, [
  '......KKKKK.KKKKK.......',
  '.....KYYYRRKRRRLLK......',
  '.....KRRRLLLLLLBBK......',
  '.....KRLLLLLLLLBBK......',
  '....KRLLLLLLLLLBBBK.....',
  '....KMTTTTTTTTTTttK.....',
  '....KTTTttttttttttK...KK',
  'KKKKRRRRRRRLLLLLLLBKKKRY',
  'KYYRRRLLLLLLLLLLLLLLLRRK',
  '.KRRLLLLLLLLLLLLLLBBKKK.',
  '..KKKBBBBBBBBBBBBKKK....',
  '.....KKKKKKKKKKKK.......',
])

// A wind-up key behind the wing and a paper tag tied to one foot.
const sparrow = pattern(
  -13,
  -17,
  [
    '.......KK.KK..............',
    '......KYGKYGK.....KKKKK...',
    '......KGKKKGK....KwwwggK..',
    '.......KKGKK....KwggggggK.',
    '.........K.....KwggggKggK.',
    'KKK....KKKKKKKKwgggggKggK.',
    'KwgKKKKwwwwwwgwgggVggKKKKK',
    '.KgggggggVVVVgggVVgggKYGGK',
    '..KVgggVRRRRLVVVVggggKKKK.',
    '...KKKVVLLLBBVVVggggK.....',
    '.....KKVVVBVVVgggggK......',
    '.......KKVVggggggKK.......',
    '.........KKKKKKKK.........',
    '.......KKKKK...K..........',
    '......KwwwGK...K..........',
    '......KwwgKK...K..........',
    '.......KKKKK..KKKK........',
  ],
  { g: '#b8bdd4' },
)

// The luggage and the ledges stay put after she takes the things.
function luggage(b, x, y, id) {
  const { d } = b
  // The station case stands on the crown of a bank.
  if (id === 'rail') b.rock(x, y + 6, 20, 7)
  const top = y - 13
  d(ink, x - 14, top, 29, 14)
  d('#974e48', x - 13, top + 1, 27, 11)
  d('#603449', x - 13, top + 5, 27, 7)
  d('#c58363', x - 13, top + 1, 27)
  d(ink, x - 14, top + 4, 29)
  for (const u of [-10, 8]) {
    d(ink, x + u - 1, top + 1, 4, 12)
    d('#ac7457', x + u, top + 1, 2, 11)
    d(peach, x + u, top + 5, 2, 2)
  }
  d(ink, x - 3, top + 6, 7, 3)
  d('#c58363', x - 2, top + 7, 5)
  return top
}

function bedroll({ d, disk }, x, y) {
  d(ink, x - 14, y - 12, 26, 13)
  d('#564973', x - 13, y - 11, 25, 10)
  d('#8c79ae', x - 13, y - 11, 25, 3)
  for (const u of [-9, 2]) {
    d(ink, x + u, y - 11, 3, 11)
    d('#ab6856', x + u + 1, y - 11, 2, 10)
    d(peach, x + u + 1, y - 10, 2)
  }
  disk(ink, x + 11, y - 6, 5, 6)
  disk('#8c79ae', x + 11, y - 6, 4, 5)
  disk('#433960', x + 11, y - 6, 3)
  d('#8c79ae', x + 10, y - 7, 2, 2)
  return y - 12
}

function ledge(b, x, y, id) {
  const snowy = id === 'frost'
  b.rock(
    x,
    y + 2,
    21,
    16,
    snowy ? [ink, '#384069', '#6784a4', '#a1bdd9'] : [ink, '#683e51', '#b3624c', '#efb566'],
  )
  if (!snowy) return y - 14
  b.disk('#9bb4d2', x, y - 12, 18, 4)
  b.disk('#e4f6ff', x - 1, y - 14, 17, 3)
  b.d('#e4f6ff', x - 14, y - 17, 29)
  for (const u of [-8, 9, 12]) b.d('#b8d6f0', x + u, y - 11, 2, u === 9 ? 7 : 4)
  return y - 17
}

function stump({ d, disk }, x, y) {
  d(ink, x - 14, y - 14, 29, 15)
  d('#743b47', x - 13, y - 13, 26, 12)
  for (const u of [-11, -6, 1, 4, 10]) d('#442941', x + u, y - 11, 2, 11)
  disk(ink, x, y - 14, 15, 3)
  disk('#b46045', x, y - 14, 14, 2)
  d('#efaf6b', x - 12, y - 15, 24)
  d('#efaf6b', x - 7, y - 13, 12)
  for (const dir of [-1, 1]) for (let i = 0; i < 5; i++) d(ink, x + dir * (14 + i), y - 5 + i, 2, 6 - i)
  return y - 15
}

export const left = {
  rail: { item: 'item:cap', x: 181, draw: cap, rest: luggage },
  frost: { item: 'item:bowls', x: 1334, draw: bowls, rest: ledge },
  basin: { item: 'item:nightcap', x: 1288, draw: nightcap, rest: bedroll },
  cloud: { item: 'item:coat', x: 1328, draw: coat, rest: luggage },
  ember: { item: 'item:hat', x: 1328, draw: hat, rest: stump },
  glass: { item: 'item:sparrow', x: 1344, draw: sparrow, rest: ledge },
}

/** She takes what lies there by walking up to it. Says whether she did. */
export function pickUp(g) {
  const { hero, ride, zone } = g.away
  const one = left[zone.id]
  if (ride || !one || !g.wild || g.wild.found.has(one.item)) return false
  if (Math.abs(hero.x - one.x) > 11 || Math.abs(hero.y - zone.ground(one.x)) > 18) return false
  g.wild.found.add(one.item)
  got(g.wild, one.item)
  return true
}

export function paintLeft(b, g, { id, ox, W, t, ground }) {
  const one = left[id]
  if (!one || !g.wild) return
  const x = one.x - ox
  if (x < -22 || x > W + 22) return
  const y = one.rest(b, x, Math.round(ground(one.x)), id)
  if (g.wild.found.has(one.item)) return
  one.draw(b, x, y)
  // A glint now and then, as on everything that wants to be found.
  if (!g.world.reduced && t % 3.2 > 0.52) return
  b.d('#332d55aa', x - 10, y - 19, 3, 5)
  b.d('#332d55aa', x - 11, y - 18, 5, 3)
  b.d('#fff5d9', x - 9, y - 19, 1, 5)
  b.d('#fff5d9', x - 11, y - 17, 5)
}
