import { cream, ink, peach, plum, rose } from '../../../brush.js'
import { dyes, pattern } from './pattern.js'

const boots = pattern(-5, -8, [
  'KPPPKKPVVK.',
  'KPVPKKPVVK.',
  'KBBBKKBBBK.',
  'KLRLK.KLLLK',
  'KBLBK.KBLBK',
  'KBBBLKKBBLLK',
  'KNNNNKKNNNNK',
  'KKKKKKKKKKKK',
])

// A is the cloth, D its folds, a the lit edge, X the lining.
const coat = [
  '...KKKKKKKKKK..',
  '..KaAAXXXCXADK.',
  '.KaAAADDXDDADK.',
  '.KaAAAKAAADAAK.',
  'KaAADAKAAADAAAK',
  'KaAADKDAAYDAADK',
  'KAAADKDAAADDDDK',
  'KXXDXKBBBBGGBBK',
  'KDDDKKLLBBGLBDK',
  '.KFFKDDAAADAADK',
  '.KffKDDAAYDAADK',
  '..KKKAAAAADAAAK',
  '...KKKKKKKKKKK.',
]
const apron = [
  '...KKKKKKKKKK..',
  '..KaaDXAAAAaDK.',
  '.KaAaKXAAAAXDK.',
  '.KAAAKXCXXXXDK.',
  'KaAAAKXXXXXXXAK',
  'KXXaDKXXXGXXGDK',
  'KAAADKDXDDDDDDK',
  'KaaADKDXDXXDXXK',
  'KDDDKKDXXDDXXDK',
  '.KFFKDXXXXXXXDK',
  '.KffKDXXXXXXXDK',
  '..KKDXXGXXXXGDK',
  '...KKKKKKKKKKK.',
]
const cloak = [
  '...KKKKKKKKKK..',
  '..KaaAXXCXXADK.',
  '.KaaAAXXXXAADK.',
  '.KaAAAKXXDAAAK.',
  '.KAAADKXAADAAK.',
  'KaAADKDXAADAADK',
  'KAAADKDXAADADDK',
  'KXAXXKDXAADADDK',
  'KDDDKKDXAADADDK',
  '.KFFKDDXAADADAK',
  '.KffKDDXAADADAK',
  '..KKDaDXAADAADAK',
  '..KDaADXAAAAADAK',
  '.KDaAXXXXXXXXXXDK',
  '.KDDDDDDDDDDDDDDK',
  '..KKKKKKKKKKKKKK',
]
const face = [
  '...KKKKKKKKKKKK..',
  '..KHHHHHHHHhhhHK.',
  '.KHHHHhhhhhFFFFK.',
  'KHHhhhhhFFffffffK',
  'KHhhhhhfffFFFFFFK',
  'KhhhhhhFFFFFFFFFK',
  'KhhffhhFFFFFFFFFK',
  'KhhFFhhFFFFFFFFFK',
  '.KhhffhFFrrFFFFFK',
  '.KhhhffFFFFFFFFK.',
  '..KhhhfffFFFFFK..',
  '...KKKKKKKKKKK...',
]
const pale = { F: '#ffda9e', f: '#e69468' }
const tan = { F: '#efa06b', f: '#b96050' }
const umber = { F: '#c77a56', f: '#904754', r: '#f69765' }
const copper = { H: '#dc7145', h: '#863d49' }
const raven = { H: '#52405e', h: '#29223e' }
const silver = { H: '#fce2bb', h: '#ac8a8a' }

const fist = pattern(7, -15, ['.KKKK.', 'KYYYGK', 'KGGYGK', '.KooK.', '..KK..'])

function local(cloth, skin, hair, clothes, hat, gear, portrait = face) {
  const [D, A, a, X] = cloth
  const body = pattern(-7, -18, clothes, { ...skin, D, A, a, X })
  const head = pattern(-8, -28, portrait, { ...skin, ...hair })
  return (b, t, restored) => {
    const { ctx, d } = b
    const lift = Math.sin(t * 2.7) > 0.42 ? -1 : 0
    boots(b)
    ctx.translate(0, lift)
    body(b)
    if (portrait.length) {
      head(b)
      const blink = t % 3.8 > 3.65
      for (const x of [0, 5]) d(ink, x, blink ? -21 : -23, 2, blink ? 1 : 3)
    }
    hat(b)
    gear(b, t, restored)
    // Enamel clasp catches the light once the local work is done.
    d(ink, -5, -16, 4, 4)
    d(restored ? dyes.M : dyes.R, -4, -15, 2, 2)
    if (restored) d(cream, -4, -15)
  }
}

const keeperCap = pattern(-9, -34, [
  '....KKKKKKKKKKK....',
  '..KKCCYYYYYYYYYKK..',
  '.KCYGGGGGGGGGGoooK.',
  '.KYGGGGGGGGGGGoooK.',
  '.KGGooGGGGGGGooooK.',
  '..KoooBBBBBBYBBBK..',
  '..KBBBGGGGGGCGGGKKK',
  '...KKKKKKNNNNNNNNNK',
  '.........KKKKKKKKK.',
])
const beard = pattern(
  -3,
  -20,
  [
    'sg........gK',
    'ss..sCCCs.sK',
    'ssssCCBCCCsK',
    'gssCcssCCsK.',
    '.gsCCCCssK..',
    '..ggsCssK...',
    '....KssK....',
    '.....KK.....',
  ],
  { c: peach },
)
const lamp = pattern(7, -15, [
  '...KKK...',
  '..KR.BK..',
  '.KKKKKKK.',
  'KBGGYGoBK',
  '.KooGoBK.',
  '.KGCYGoK.',
  '.KYCwYoK.',
  '.KGCYGoK.',
  '.KooooBK.',
  'KBYGGoLBK',
  '.KKKKKKK.',
])
function keeper(b, t, restored) {
  const y = Math.round(Math.sin(t * 2))
  beard(b)
  b.d(ink, 6, -15 + y, 5, 5)
  fist(b, -1, y)
  b.disk(restored ? '#ffd97330' : '#ff97511a', 11, -9 + y, 9)
  lamp(b, 0, y)
  if (restored) b.d(cream, 10, -10 + y, 3, 3)
}

const kerchief = pattern(-13, -33, [
  '.......KKKKKKKKKKK...',
  '.....KKRoooooooorrK..',
  '....KRooYooYooooorrK.',
  'KKK.KrooGoooooYooorrK',
  'KooKBroooYooooooooorK',
  '.KrrrBBBBBBBBBBBBBBBK',
  '..KBoRRRoooRRRRRRRRK.',
  '.KroKBBBBBBBBBBBBBBK.',
  'KroK.K...............',
  'KrK..................',
  'KK...................',
])
const mallet = pattern(7, -24, [
  '.KKKKKKKKKK.',
  'KssYGGGGoosK',
  'KgsGoLLLoogK',
  'KgsLBBBBBLgK',
  '.KKKKYoKKKK.',
  '....KRoK....',
  '....KRoK....',
  '....KRoK....',
  '....KRoK....',
  '...KYYYYK...',
  '...KooGGK...',
  '....KLBK....',
  '....KLBK....',
  '....KKKK....',
])
function shipwright(b, t) {
  const lift = Math.round(Math.sin(t * 3))
  b.line(ink, 5, -13, 10, -14 + lift, 4)
  b.line(dyes.T, 6, -13, 10, -14 + lift, 2)
  mallet(b, 0, lift)
  b.d(peach, -1, -15, 1, 4)
  b.d(dyes.o, 1, -14, 1, 3)
}

const helmet = pattern(-10, -35, [
  '.......KKKKKKKK......',
  '.....KKGGCGGGooKK....',
  '....KYGGGGGoGooooK...',
  '...KYGGGoBBBBBBoooK..',
  '..KYGoGBBGYYYYGBBoBK.',
  '..KGGGBGYttttttYGBBK.',
  '.KKooBGYtTMMttttYGK.K',
  'KGGGBBYtTMttNNNNtYBK.',
  'KYCGBGYtTtNNNNNNtGBK.',
  'KGoBBGoTtNNNNNNNtoBK.',
  'KLoGBGottNNNNNNNtoBK.',
  'KBBGBBoTtNNNNNNtToBK.',
  '.KKooBoGttNNNNttGoK..',
  '..KooLBoGGTTTTGGooK..',
  '...KBoLooooGGGooBK...',
  '...KBGooBBBBBBBBBK...',
  '..KKKKKKKKKKKKKKKKK..',
  '..KYGoGGBGGBGGBGooK..',
  '...KKKKKKKKKKKKKKK...',
])
function diver(b, t) {
  const { d, line } = b
  line(ink, -9, -25, -13, -21, 3)
  line(dyes.o, -8, -24, -12, -20)
  d(ink, -13, -20, 5, 14)
  d(dyes.t, -12, -19, 3, 11)
  d(dyes.M, -12, -18, 1, 9)
  for (const y of [-18, -10]) d(dyes.G, -12, y, 3, 2)
  for (const x of [0, 5]) d(dyes.M, x, -26, 2, t % 4 > 3.85 ? 1 : 3)
  for (let i = 0; i < 3; i++) {
    const p = (0.52 * t + i / 3) % 1
    const x = 11 + Math.round(Math.sin(p * 8) * 2),
      y = -21 - Math.round(p * 19)
    if (p > 0.8) d(dyes.M, x, y)
    else {
      d('#8de3e58a', x, y, 3, 3)
      d(cream, x, y, 2)
      d(dyes.t, x + 1, y + 1)
    }
  }
}

const straw = pattern(-13, -34, [
  '.........KKKKKKKK..........',
  '.......KKCYYYYYYYKK........',
  '......KYYGGGGGYGGGoK.......',
  '......KYGGoGGGGGoGoK.......',
  '.....KGGGGGGGGGGGGooK......',
  '.....KrrrrrrrBBrrrrrK......',
  '...KKGoooooooroooooooKK....',
  '.KKYGGYGGYGGYGGYGGYGGGoKK..',
  'KCCYYYYYYYYYYYYYYYYYYYYYGKK',
  '.KGoGGoGGoGGoGGoGGoGGoGGoK.',
  '..KKKKKKKKKKKKKKKKKKKKKKK..',
])
function farmer({ d, line }, t) {
  for (let j = 0; j < 3; j++) {
    const x = 10 + j * 3 + Math.round(Math.sin(t * 2 + j * 0.4)),
      y = j === 1 ? -26 : -23
    line(ink, 9, -7, x, y, 2)
    line(dyes.G, 10, -7, x, y)
    d(cream, x, y)
    for (let i = 0; i < 5; i++) {
      d(i % 2 ? peach : dyes.G, x - (i % 2), y + i, 2, 2)
    }
  }
  d(ink, 6, -13, 6, 5)
  d(dyes.o, 7, -12, 4, 3)
  d(peach, 8, -12, 3)
  for (let i = 0; i < 4; i++) {
    d(dyes.B, -7 - (i % 2), -19 + 2 * i, 4, 3)
    d(dyes.o, -6 - (i % 2), -19 + 2 * i, 2, 2)
  }
  d(dyes.M, -8, -12, 4, 2)
}

const felt = pattern(-11, -36, [
  '....KK..................',
  '...KGoK....KKKKKKK......',
  '...KrGoKKKKMMTTTTTK.....',
  '....KroKMTTTTTTTTttK....',
  '.....KroKTTTTTTTTttK....',
  '.....KTroKTTTTTTttttK...',
  '....KTTTooKtttttttttK...',
  '....KBBBBoGGGBBBBBBBK...',
  '..KKTTTTTTTTTTTTTTtttKK.',
  '.KMMTTTTTTTTTTTTTTTTTTtK',
  '..KKttttttttttttttttKKK.',
  '....KKKKKKKKKKKKKKKK....',
])
function forester(b, t) {
  const { d, disk, line } = b
  // A bundle of split pine and a fresh sprig.
  for (const x of [-14, -11]) {
    line(ink, x, -22, x + 3, -9, 5)
    line(dyes.L, x + 1, -21, x + 4, -9, 3)
    d(peach, x + 1, -21, 3, 2)
    d(rose, x + 2, -21)
  }
  d(dyes.G, -13, -14, 7, 2)
  const sway = Math.round(Math.sin(t * 2))
  line(ink, 9, -8, 11 + sway, -24, 2)
  line(peach, 10, -8, 12 + sway, -23)
  for (let i = 0; i < 3; i++) {
    disk(dyes.t, 11 + sway, -22 + i * 2, i + 1, 2)
    d(dyes.T, 10 - i + sway, -23 + i * 2, 3 + i)
  }
  d(dyes.M, 11 + sway, -24)
  d(ink, 6, -14, 4, 5)
  d(dyes.T, 6, -13, 3, 3)
  fist(b, 1, 0)
}
const morel = pattern(-12, -36, [
  '........KKKKKKKKK........',
  '......KKoooooYRrrKK......',
  '.....KoYYYoooCCYorrK.....',
  '....KoYCCYoooYYoorrBK....',
  '...KooYYoooooooooYorBK...',
  '..KoYoooooYYYoooYCYrBBK..',
  '.KoCCYoooYCCCooorYorrBBK.',
  '.KoYYoooooYYorrrrrrrrBBK.',
  'KrrroorrrrrrrBBBBBBBBBBBK',
  'KBBrrrrBBBBBBggggssssggBK',
  '.KsgsgsgsCsCsCsCsCsCgsgK.',
  '..KKKKKKKKKKKKKKKKKKKKK..',
])
function mycologist(b, t) {
  const { d, disk } = b
  d(dyes.B, -2, -24, 10)
  for (const x of [0, 6]) {
    disk(dyes.B, x, -22, 3)
    disk(dyes.M, x, -22, 2)
    d(ink, x, -23, 2, t % 3.8 > 3.65 ? 1 : 3)
    d(cream, x - 1, -23)
  }
  d(ink, 6, -13, 9, 8)
  d(dyes.t, 7, -12, 7, 6)
  d(dyes.M, 8, -10, 5, 4)
  d(cream, 7, -12, 1, 5)
  d(dyes.G, 6, -14, 9, 2)
  d(dyes.M, 10, -18, 1, 4)
  disk(dyes.T, 10, -18, 3, 2)
  d(cream, 9, -20, 3)
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.37 + i / 3) % 1
    d(dyes.M, 12 + Math.sin(f * 7) * 2, -21 - f * 10, 1, 2)
  }
}

const peaked = pattern(-9, -35, [
  '.....KKKKKKKKKKKKKK.',
  '...KKVVgggggggggggVK',
  '.KKVVVVVVPPPPPPPPPPK',
  'KVVPPPPPPPPPYYPPPNNK',
  'KPPPPPPPPPYCwwCYNNK.',
  '.KPPNNNNNNNNGGNNNNK.',
  '..KNNNNNNNNNNNNNNK..',
  '..KGYYYYYYYYYYYYGKKK',
  '..KBBBBBBNNNNNNNNNNK',
  '...KKKKKKKKKKKKKKKK.',
])
function conductor({ d, line }, t, restored) {
  const top = -26 + Math.round(2 * Math.sin(t * 2))
  d(ink, 9, top, 3, 19)
  d(peach, 10, top, 1, 17)
  for (let i = 0; i < 10; i++) {
    const y = top + Math.round(1.4 * Math.sin(t * 5 - i / 3)) + 1
    d(ink, 11 + i, y, 1, 8)
    d(restored ? dyes.T : '#d95148', 11 + i, y + 1, 1, 6)
    d(restored ? dyes.M : dyes.o, 11 + i, y + 1)
    if (i === 3 || i === 4) d(cream, 11 + i, y + 1, 1, 6)
  }
  line(ink, 5, -14, 9, -15, 4)
  d(cream, 8, -14, 4, 3)
  for (const x of [0, 4]) for (const y of [-14, -12, -8]) d(peach, x, y)
}

const hood = pattern(-10, -37, [
  '........KKKK.........',
  '.......KwwCsK........',
  '.......KCwssK........',
  '.....KKKCsssKKK......',
  '....KMMMTTTTTttKK....',
  '...KMTTTTTTTTTTttK...',
  '..KMTTMTTTMTTTMTttK..',
  '.KMTTMTMTMTMTMTMTttK.',
  '.KTTTTTTTTTTTTTTTTtK.',
  'KTTTTCCCCCCCCCCCCCtK.',
  'KTTCCwwwwCCwwwwCCwsKK',
  'KtCwwCsssssssssssCwsK',
  'KTCwCsKKKKKKKKKKKswCK',
  'KtCwsK...........KCsK',
  'KtCwCK...........KCsK',
  'KttCsK...........KCsK',
  '.KtCCsK.........KCsK.',
  '..KtCCsK.......KssK..',
  '...KtCCsKKKKKKKssK...',
  '....KKCCCCCCCCsKK....',
  '......KKKKKKKKK......',
])
function climber({ d, line }, t) {
  d(ink, -12, -21, 6, 15)
  d(dyes.L, -11, -20, 4, 12)
  d(dyes.G, -11, -20, 3, 2)
  d(dyes.o, -11, -15, 4, 2)
  d(ink, -8, -19, 16, 4)
  d('#cc4e4c', -7, -18, 14, 3)
  d(dyes.o, -6, -18, 12)
  for (let i = 0; i < 11; i++) {
    const y = -17 + Math.sin(t * 4 - i / 3) * 1.5
    d(ink, -7 - i, y, 1, 5)
    d(i === 8 ? cream : '#cf554a', -7 - i, y + 1, 1, 3)
  }
  line(ink, 11, -24, 9, -3, 3)
  line(peach, 12, -23, 10, -2)
  d(ink, 8, -4, 5, 2)
  d(dyes.M, 9, -4, 3)
  d(ink, 6, -14, 7, 5)
  d(dyes.T, 7, -13, 5, 3)
}
const goggles = pattern(-9, -34, [
  '......KKKKKKKKK....',
  '....KKRRRRRooLLKK..',
  '...KRoLLLLLLLLLLLK.',
  '..KRoLLLLLLLLLLBBBK',
  '.KRLLKKKKKKKKKKKKKK',
  '.KLLKYGGGGYKYGGGGYK',
  'KBBBYtCMTtGYGtCMttG',
  'KGGGYtMTttGYGtMTttG',
  'KBBBKoTtttGKGoTttGK',
  'KLLLBKGGGGKBKGGGGK.',
  'KLoLLBKKKKKBKKKKK..',
  'KLGGLK.............',
  'KLYGLK.............',
  'KLLLBK.............',
  '.KLBK..............',
  '..KK...............',
])
function pilot({ d, line }, t) {
  for (let i = 0; i < 15; i++) {
    const y = -17 - i * 0.35 + Math.sin(t * 5 - i * 0.5) * i * 0.14
    d(ink, -5 - i, y, 1, 5)
    d(i % 8 < 2 ? dyes.G : dyes.T, -5 - i, y + 1, 1, 3)
    d(dyes.M, -5 - i, y + 1)
  }
  d(dyes.M, -5, -17, 12, 2)
  for (const x of [-2, 5]) {
    line(dyes.B, x, -14, 1, -10, 2)
    line(peach, x, -14, 1, -10)
  }
  d(dyes.G, 0, -10, 4, 3)
  d(cream, 1, -10, 2)
}
const wrap = pattern(-10, -35, [
  '.......KKKKKKKK.....',
  '.....KKwwwwwwCsKK...',
  '...KKwwCCCCCCCsCsK..',
  '..KwwCwwwwwwssCCCsK.',
  '.KwwCCCCCssCCCTMCsK.',
  '.KCCCCssCCCCCMTtMssK',
  'KCwwssCCCCCwwTTtTssK',
  'KCwsCCCwwwwsssTsgssK',
  'KCsswwwsssgggsswwCsK',
  'KsCssggggssssCCCCsK.',
  'KssgggKKKKKKKKKKKK..',
  'KggsK...............',
  'KCsgK...............',
  'KssgK...............',
  'KCsgK...............',
  'KCssK...............',
  'KssgK...............',
  'KsggK...............',
  'KsCgK...............',
  'KsggK...............',
  'KsgK................',
  'KKK.................',
])
const prism = pattern(8, -24, [
  '....K....',
  '...KwK...',
  '..KwCMK..',
  '.KwCMMTK.',
  'KwwCMMTtK',
  '.KMsTTtK.',
  '..KsTtK..',
  '...KTK...',
  '....K....',
])
function maker(b, t) {
  const { d } = b
  d(ink, 6, -14, 9, 5)
  d(dyes.T, 6, -13, 4, 3)
  d(cream, 8, -13, 2, 3)
  d(dyes.o, 10, -13, 4, 3)
  d(peach, 10, -13, 5)
  const y = Math.round(Math.sin(t * 3))
  prism(b, 0, y)
  if (Math.sin(t * 4) > 0.65) {
    d(cream, 12, -23 + y, 5)
    d(cream, 14, -25 + y, 1, 5)
  }
  d(dyes.T, -2, -19, 10, 3)
  d(dyes.M, 0, -19, 8)
}

const topHat = pattern(-10, -37, [
  '....KKKKKKKKKKKKKK..',
  '...KVggggggggggggVK.',
  '...KPVVVVPPPPPPPPNK.',
  '....KPVVPPPPPPPPNK..',
  '....KPVVPPPPPPPPNK..',
  '....KPVVPPPPPPPPNK..',
  '....KPVVPPPPPPPPNK..',
  '....KBBBBBBBBBBBBK..',
  '....KYGGGGGGGGGGGK..',
  '..KKKBBBBBBBBBBBBKKK',
  '.KVVVVVVVVPPPPPPPPPK',
  '..KKKKKKKKKKKKKKKKK.',
])
function clockmaker(b, t) {
  const { d, disk, line } = b
  disk(dyes.G, 1, -22, 3)
  disk(dyes.t, 1, -22, 2)
  d(cream, 0, -23, 2)
  line(dyes.G, -2, -22, -4, -19)
  line(dyes.G, -4, -19, -6, -23)
  const x = 11 + Math.round(Math.sin(t * 4) * 2)
  line(peach, 10, -15, x, -9)
  d(ink, 6, -16, 6, 4)
  fist(b, 0, -1)
  disk(ink, x, -6, 4)
  disk(dyes.G, x, -6, 3)
  disk(cream, x, -6, 2)
  d(plum, x, -8, 1, 3)
  d(plum, x, -6, 2)
}
const nightcap = pattern(-13, -38, [
  '....KKKKKK................',
  '..KKggVVVVKKK.............',
  '.KVVVVPPPPVVVKK...........',
  '.KVVKKKPPPPPPVVKK.........',
  '..KK.KVPYPPPPPPVVK........',
  '..G.KVVYCYPPPPPPVVK.......',
  '.YCYKVPPYPPPPYPPPVK.......',
  '..GKVPPPPPPPPPPPPPVK......',
  '...KVPPPPYPPPPPPPPVVK.....',
  '...KPPPPPPPPPPPPPPPPPK....',
  '..KYGGGGGGGGGGGGGGGGGGK...',
  '.KVVVVVVVVVVVVVVVVVVVVVKK.',
  'KgggggggggggggggggggggggVK',
  '.KKKKKKKKKKKKKKKKKKKKKKKK.',
])
function astronomer(b, t) {
  const { d, line } = b
  const y = -23 + Math.round(2 * Math.sin(t * 1.8))
  line(ink, 5, -16, 16, y, 6)
  line(dyes.L, 6, -15, 17, y + 1, 4)
  line(peach, 6, -15, 17, y + 1)
  d(ink, 16, y - 1, 6, 8)
  d(dyes.G, 17, y, 4, 6)
  d(dyes.M, 20, y, 1, 5)
  d(cream, 20, y, 1, 2)
  d(ink, 7, -15, 6, 4)
  fist(b, 0, -1)
  for (const [x, y] of [
    [-2, -10],
    [4, -7],
    [-5, -6],
  ])
    d(cream, x, y)
}

export const residents = {
  coast: local(['#a34f44', '#e9973e', peach, dyes.t], tan, silver, coat, keeperCap, keeper),
  shore: local([dyes.t, dyes.T, dyes.M, dyes.L], umber, raven, apron, kerchief, shipwright),
  drowned: local([plum, dyes.t, dyes.T, dyes.G], pale, raven, coat, helmet, diver, []),
  amber: local([dyes.L, dyes.o, peach, dyes.t], tan, copper, apron, straw, farmer),
  ember: local([dyes.t, '#4c8570', '#a8ca83', dyes.o], umber, copper, coat, felt, forester),
  root: local(['#543751', '#ae5567', '#f39b72', dyes.M], pale, silver, cloak, morel, mycologist),
  rail: local([dyes.N, plum, dyes.g, dyes.G], tan, raven, coat, peaked, conductor),
  frost: local([dyes.t, dyes.T, dyes.M, cream], umber, raven, coat, hood, climber),
  cloud: local([dyes.L, '#ba6745', peach, dyes.M], tan, copper, coat, goggles, pilot),
  glass: local([dyes.t, dyes.T, dyes.M, cream], umber, raven, cloak, wrap, maker),
  silent: local([plum, dyes.V, dyes.s, dyes.L], pale, silver, apron, topHat, clockmaker),
  basin: local([plum, '#63548a', '#a285be', dyes.G], tan, silver, cloak, nightcap, astronomer),
}
