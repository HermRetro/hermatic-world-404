import { ink, cream, peach } from '../../brush.js'
import { dyes, pattern } from '../art/actors/pattern.js'

// Bottom-centred miniatures on the window stands beside the residents.
function miniature(rows) {
  return pattern(-Math.floor(rows[0].length / 2), -rows.length, rows)
}

const gifts = {
  coast: miniature([
    '....KKKKKK.......',
    '.....KooGK.......',
    '.......KYK.......',
    '......KCYYK......',
    '.....KCwYCCK.....',
    '....KCwwYCrCK....',
    '...KCwwwYCrCCK...',
    '..KCooowYCCCCCK..',
    '..KYYYYGYGGGGGK..',
    'KKKKKKKKYKKKKKKKK',
    'KYYYYYYYYYYYYYYYK',
    '.KroooBoBoBoorBK.',
    '..KBBBBBBBBBBBK..',
    '...KKKKKKKKKKK...',
  ]),
  shore: miniature([
    'KKK.............K',
    'KYGKK.........KGK',
    '.KCYGKK..KKKKKYGK',
    '..KYYGGKKYCKGGGKK',
    '...KGGGGoYYYKKKK.',
    '.KKKGoGYGGoK.....',
    'KYYGGGGoooK......',
    'KKKKKKYKKK.......',
    '.....KYGK........',
    '....KGGGoK.......',
    '...KKKKKKKK......',
  ]),
  drowned: miniature([
    '..KKKKKKK..',
    '..KYoLoLK..',
    '..KMMMMMK..',
    '.KMtttMTTK.',
    'KMwttMTLtTK',
    'KMwttGGttTK',
    'KMwtCYGotTK',
    'KMtwYYGotTK',
    'KMwCYYGGotK',
    'KMtYYYGGotK',
    'KTtTGGootTK',
    '.KMMMMMTTK.',
    '..KKKKKKK..',
  ]),
  amber: miniature([
    '.......KKK.......',
    '.......KYK.......',
    '.....KKCCCKK.....',
    'KK..KMMMMMMTK.KK.',
    'KMKKKKKKKKKKKKMTK',
    '.KMKwCwwYGMMTK.KT',
    '..KwwCCwYMMMTK.KT',
    '...KwCCGCMMMTKKMK',
    '...KMTMYYMTTTKKT.',
    '....KTTTTTTtK....',
    '.....KKKKKKK.....',
  ]),
  ember: miniature([
    '.....KKKKK.....',
    '...KKMwwMMKK...',
    '..KwwMMCTTCTK..',
    '.KMMMMTTTTMTTK.',
    'KMTCTTTMTTTtttK',
    'KMMMMMMMMMMMMMK',
    '.KYCYCYCYCYCYK.',
    '..KKKKCCYKKKK..',
    '.....KCYYK.....',
    '.....KCYGK.....',
    '....KCCYYGK....',
    '...KKKKKKKKK...',
  ]),
  root: miniature([
    'KKKKKKKK.........',
    'KYYYYYYK....KKKK.',
    '.KooorK.....KGGK.',
    '.KoCCrK.....KBBK.',
    '.KoMTrKKKKKKKBBK.',
    '.KooorKTTMTTMtTK.',
    'KKYGGYrttTttTtYK.',
    'KLLLLLLLLLLLLLLKK',
    '.KGGGKKKKYYKKYYKK',
    '.KGKGK..KGGKKGGK.',
    '..KKK....KK..KK..',
  ]),
  rail: miniature([
    '.K.........K...',
    '.KYK.....KYK...',
    '..KYGK.KYGK....',
    '...KYGYGGK.....',
    '..KKKKGKKKKK...',
    '.KMMTooooTTMK..',
    '.KTTMGGGGMMTK..',
    '..KMMMMMMTTK...',
    '..KoooorrrBK...',
    '..KYYYGGGorK...',
    '..KMMMMMTTTK...',
    '.KTTTtTTTTtK...',
    '.KoGGGGoorrK...',
    'KGoKoKGoKoKK...',
  ]),
  frost: miniature([
    '......KKK......',
    '....KKCYoKK....',
    '..KKCCCYoooKK..',
    'KKCCCCCYoooooKK',
    'KYYYYYYYYYYYYYK',
    '.KoooooYCCCCCK.',
    '..KooooYCCCCK..',
    '...KoooYCCCK...',
    '....KooYCCK....',
    '.....KoYCK.....',
    '......KYK......',
    '.......K.......',
    '......KY.......',
    '.....KrKrr.....',
    '......KY.......',
    '.......YK......',
    '......rrKr.....',
    '.......KY......',
    '......KY.......',
  ]),
  cloud: miniature([
    '......KYK......',
    '....KKYYYKK....',
    '..KKGYGGGGGKK..',
    '.KKKKKKKKKKKKK.',
    '..Y....Y....Y..',
    '.KMK...Y...KMK.',
    '.KCK..KMK..KCK.',
    '.KMK..KCK..KMK.',
    '.KTK..KMK..KTK.',
    '.KMK..KTK..KMK.',
    '.KKK..KTK..KTK.',
    '......KTK..KKK.',
    '......KMK......',
    '......KKK......',
  ]),
  glass: miniature([
    '.......KKK...',
    '......KCYGK..',
    '......KCKGGKK',
    'K...KKYGGGCYK',
    'KYKKTTTTYYYK.',
    '.KMMMTGTYGK..',
    '..KTTTGGGK...',
    '...KKKKKK....',
    '....Y..Y.....',
    '...KYKKYK....',
  ]),
  silent: miniature([
    'KKKKKKKKKKKKKKK',
    'KYYGGGGGGGGGGoK',
    'KGNNNNNNNNNNNoK',
    'KGNCNNCCCNNNCoK',
    'KGNNNCCNNNNNNoK',
    'KGNNNCCNNNCNNoK',
    'KGNNNCCCNNNNNoK',
    'KGNNNNCCCCCNNoK',
    'KGNCNNNNNNNNNoK',
    'KGNsNssNsNssNoK',
    'KGGoooooooooooK',
    'KKKKKKKKKKKKKKK',
  ]),
  basin: miniature([
    '....KKK....',
    '...KYoLK...',
    '...KMMMK...',
    '...KMTTK...',
    '..KMTGTTK..',
    '.KMtoGottK.',
    'KMCtCCCttTK',
    'KMCtYYYttTK',
    'KMttCCYttTK',
    'KMtrooorTTK',
    'KMTwCCYYtTK',
    'KMTooorrtTK',
    'KTTCCCYYtTK',
    '.KMMMMMTTK.',
    '..KKKKKKK..',
  ]),
}

export function keepsake(b, { id, ox, W, ground, night, t }) {
  const x = 148 - ox
  if (x < -18 || x > W + 18) return
  const { d, disk } = b
  const y = Math.round(ground(148)) - 15
  b.post(x, y + 15, 13)
  d(ink, x - 12, y, 25, 5)
  d(dyes.L, x - 11, y + 1, 23, 3)
  d(peach, x - 11, y + 1, 23)
  for (const u of [-8, 8]) d(cream, x + u, y + 2)
  // Glow through the beacon glass in the same rhythm Bo teaches Pip.
  const phase = t % 5
  const beacon =
    id === 'basin' && (phase < 0.4 || (phase > 0.8 && phase < 1.2) || (phase > 1.6 && phase < 3))
  if (beacon || id === 'ember') disk(beacon ? '#ffcb7736' : '#95ffe240', x, y - 9, night ? 15 : 10)
  if (id === 'cloud') {
    d(ink, x - 10, y - 25, 3, 26)
    d(dyes.G, x - 9, y - 24, 1, 24)
    d(ink, x - 10, y - 26, 15, 3)
    d(peach, x - 9, y - 25, 13)
    gifts.cloud(b, x, y - 10)
  } else gifts[id](b, x, y)
  if (beacon) d(cream, x - 3, y - 9, 7, 2)
  if (id === 'ember' && night) {
    for (let i = 0; i < 3; i++) {
      const u = x + Math.round(11 * Math.sin(t + i * 2))
      const v = y - 13 + Math.round(3 * Math.cos(t * 3 + i))
      d(cream, u - 1, v, 3)
      d(peach, u, v + 1)
    }
  }
}
