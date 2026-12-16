import { cream, ink, peach, rose } from '../../brush.js'
import { pattern } from '../../frontier/art/actors/pattern.js'
import { gold, mint } from './timber.js'

const sin = Math.sin
const tunic = [
  '...KKKKKKKKK...',
  '..KaaAXCCXAAK..',
  '.KaAAXXXXCXADK.',
  'KaAAKXCCCXXKADK',
  'KaAAKXCXCXXKADK',
  'KAAAKXXCXXDKDDK',
  'KAAAKDDDDDGKKK.',
  'KDDDKBBBBYGK...',
  'KXXKAAAGAAADK..',
  '.KKKaAADAAADK..',
  '..KaAAXXXXADDK.',
  '..KAAAAXXAADDK.',
  '.KXXXXXGGXXXXK.',
  '.KKKKKKKKKKKKK.',
]
const portrait = [
  '...KKKKKKKKKKK...',
  '..KHHHHHHHHHhhK..',
  '.KHHHHHHHHHhhhHK.',
  'KHHHHhHhHhhfffhK.',
  'KHHhhhhhfFFFFFFK.',
  'KHhHhhhfFFFFFFFK.',
  'KHHhffhfFFFFFFFK.',
  'KhhfFfhFFFFFFFfK.',
  '.KhhffhFrrFFFFfK.',
  '.KhhhhhfFFFFFfK..',
  '..KhhhhhffFffK...',
  '...KKKKKKKKKK....',
]
const straw = pattern(-12, -38, [
  '........KKKKKKK.........',
  '......KKCCYYYGGKK.......',
  '.....KCYYYGGGGGGoK......',
  '....KCYGYGGYoGoGGoK.....',
  '....KYYYYYYYYYGGGoK.....',
  '...KRRRRRRRRRLLLLoK.....',
  '..KKYYYYYYYYYYYYGGKK....',
  '.KCCCYYYGGYYYGGYYGGGK...',
  'KYYGGGGGGGGGGGGGGGGGoKK.',
  '.KKKKKKKKKKKKKKKKKKKKKK.',
])
const kerchief = pattern(
  -11,
  -37,
  [
    '.........KKKKKKK.....',
    '.......KKaaAAAAAKK...',
    '..KK..KaACAAAACAADK..',
    '.KaaKKaACACAAACAAADK.',
    'KaaAAAAAACAAAAAAADDK.',
    '.KKADDAAAAAADDDDDDDK.',
    '..KADKDDDDDDKKKKKKK..',
    '.KADK.KKKKKK.........',
    'KADK.................',
    '.KK..................',
  ],
  { A: '#cb5059', a: '#ff8767', D: '#862e49' },
)
const cap = pattern(-9, -37, [
  '......KKKKKKKKK.....',
  '....KKTTTMMMTTTKK...',
  '...KMTTTTMCMTTTTtK..',
  '..KMTTTTTMMMTTTTttK.',
  '.KTTttttttttttttttK.',
  '.KYYYYYYYYYYYYYYYYK.',
  '..KKKKKKKKKKKKKKKKKK',
  '.........KttTTTTTTtK',
  '..........KKKKKKKKK.',
])
const toque = pattern(-10, -41, [
  '.......KKKKKKK.....',
  '..KKKKKwwwwwwwKKK..',
  '.KwwwwwwwwwwwwwwwK.',
  'KwwwwwwwwwwwwwwwwwK',
  'KwwwCwwwwwwwwCwwCCK',
  '.KCCwwCCwwCwwCCCsK.',
  '..KKCCCsCCsCCCsKK..',
  '...KwwwwwwwwwCsK...',
  '...KwwCwwCwwwCsK...',
  '...KCCCCCCCCCCsK...',
  '...KKKKKKKKKKKKK...',
])

function outfit(hat, A, a, D, X, H, h, F, f) {
  const coat = pattern(-7, -19, tunic, { A, a, D, X })
  const head = pattern(-8, -29, portrait, { H, h, F, f })
  return { coat, head, hat, F, f, X }
}
export const bee = outfit(
  straw,
  '#e7a256',
  peach,
  '#af5c46',
  '#499d87',
  '#685069',
  '#382739',
  '#b97656',
  '#904957',
)
export const jun = outfit(
  kerchief,
  '#46a089',
  '#88dac0',
  '#27576a',
  '#f4a05d',
  '#6b4248',
  '#37243e',
  '#f6b470',
  '#c76e55',
)
export const nell = outfit(
  cap,
  '#ba4e5d',
  '#ff9467',
  '#763853',
  '#73c6ae',
  '#f6dfae',
  '#9c7273',
  '#cc875e',
  '#8f4a54',
)
export const miller = outfit(
  cap,
  '#4978a0',
  '#67bbbf',
  '#36466a',
  gold,
  '#ee8952',
  '#843c47',
  '#ffce8c',
  '#db815f',
)
export const cook = outfit(
  toque,
  '#cc5960',
  '#ff9b77',
  '#973e53',
  '#f6dbad',
  '#54405b',
  '#302442',
  '#dd9163',
  '#a55550',
)

export function neighbor(b, f, person, x, dir, working, ready = false) {
  const { ctx, d, disk } = b
  const { t, ground } = f
  const y = ground(x)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir, 1)
  // The mirrored pixel at local zero lies just left of the origin. Step
  // each boot along the same contour as the walkable surface.
  for (const a of [-5, 1]) {
    for (let i = 0; i < 6; i++) {
      const u = a + i
      const foot = ground(x + dir * u + (dir < 0 ? -1 : 0)) - y
      if (i < 5) d(ink, u, -8, 1, foot + 8)
      if (i > 0 && i < 4) d('#70425c', u, -7, 1, foot + 5)
      d(ink, u, foot - 3, 1, 3)
      if (i > 0 && i < 5) d(rose, u, foot - 3)
    }
  }
  const lift = sin(2.5 * t + x) > 0.4 ? -1 : 0
  ctx.translate(0, lift)
  person.coat(b)
  if (person === jun || person === nell) {
    disk(ink, -7, -24, 5, 6)
    disk(person === jun ? '#714054' : peach, -7, -24, 4, 5)
    d(person.X, -9, -21, 5, 2)
  }
  person.head(b)
  person.hat(b)
  const blink = sin(t * 1.73 + x) > 0.995
  for (const i of [0, 5]) d(ink, i, blink ? -22 : -24, 2, blink ? 1 : 3)
  d(ink, 3, -20, ready ? 3 : 2)
  if (person === nell) {
    d(cream, -1, -24, 4)
    d(cream, 4, -24, 4)
    d(gold, 2, -23, 3)
  }
  d(ink, -6, -12, 5, 5)
  d(person.f, -5, -11, 3, 3)
  const grip = working ? -16 + Math.round(sin(3 * t + x) * 3) : -12
  d(ink, 6, grip, 6, 6)
  d(person.F, 7, grip + 1, 4, 3)
  if (person === nell) {
    d(ink, 7, grip - 4, 10, 7)
    d(cream, 8, grip - 3, 8, 5)
    d(rose, 11, grip - 2, 2, 2)
    d(ready ? mint : gold, -5, -16, 2, 2)
  } else if (working) {
    d(ink, 9, grip - 8, 3, 9)
    d(peach, 10, grip - 8, 1, 9)
    disk(person === cook ? gold : cream, 10, grip - 8, 2, 3)
  } else {
    d(ink, 7, grip - 3, 6, 6)
    d(person.X, 8, grip - 2, 4, 4)
    d(cream, 8, grip - 2, 4)
  }
  ctx.restore()
}

const cat = pattern(-9, -15, [
  '.........KK....KK.',
  '.........KoK..KoK.',
  '.........KoGKKGoK.',
  '........KoGGoGoGGK',
  '........KoGGGGGGGK',
  '...KKKKKKoYYYCYYYK',
  '..KGGGoGGoCCCKCCK.',
  '.KGGGoGoGGoCCCCK..',
  '.KGGGoGGGGooooK...',
  'KoGGGGGGoGGGGCK...',
  'KooGGGGooGGGGCK...',
  'KoooGooooGoGoCK...',
  'KoooooooKoGKoCK...',
  '.KoYYYoKKYYKCCK...',
  '..KKKKKKKKKKKKK...',
])

export function tabby(b, x, y, t, asleep) {
  const { d, line } = b
  const flick = Math.round(sin(t * 2) * 2)
  line(ink, x - 7, y - 5, x - 14, y - 9 + flick, 4)
  line(gold, x - 7, y - 4, x - 13, y - 8 + flick, 2)
  d(cream, x - 14, y - 9 + flick, 3, 3)
  cat(b, x, y)
  for (const i of [2, 6]) d(ink, x + i, y - 11, 2, asleep ? 1 : 2)
}

export function bird({ d, disk, line }, x, y, dir, flap) {
  const wing = '#436384'
  const body = '#f2a259'
  if (!flap) d(gold, x - 2, y - 2, 5, 2)
  line(wing, x - dir * 2, y - 5, x - dir * 8, y - 7, 2)
  disk(ink, x, y - 5, 6, 4)
  disk(body, x, y - 5, 5, 3)
  disk(body, x + dir * 3, y - 8, 3)
  d(ink, x + dir * 4, y - 9, 2, 2)
  d(peach, x + dir * 6 - 1, y - 7, 3)
  line(wing, x, y - 6, x - dir * 4, y - 6 + flap, 3)
  d(cream, x - dir * 2, y - 5, 2)
}
