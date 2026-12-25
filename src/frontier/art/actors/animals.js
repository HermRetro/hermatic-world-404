import { cream, ink, peach, plum } from '../../../art/brush.js'
import { dyes, pattern } from './pattern.js'

const S = Math.sin,
  R = Math.round

const pup = pattern(-8, -13, [
  '.........KKKKKK...',
  '........KwwwwwsK..',
  '.......KwsssssssK.',
  '......KwsssKssKsK.',
  '......KsssCKCCKCKK',
  '....KKgssCCCwKKwwK',
  '...KssssssCCwwwwK.',
  '..KwsVssgssCCCCK..',
  '.KsssgssssssCwCK..',
  'KggssssVsssssCCK..',
  'KggggssKKKKsCCK...',
  '.KKggggKssgKKK....',
  '...KKKKKKgggK.....',
])
function seal(b, t) {
  const y = R(S(t * 4) * 2)
  b.line(ink, -8, -5, -14, -8 + y, 4)
  b.line(dyes.g, -8, -4, -13, -7 + y, 2)
  b.d(dyes.s, -13, -8 + y, 2, 2)
  b.d(ink, -14, -4 + y, 5, 2)
  pup(b)
  b.d(plum, 8, -6, 4)
  b.d(plum, 1, -6, 3)
}
const shell = pattern(-8, -12, [
  '......KKK...KKK.',
  '.....KwCKK.KwCK.',
  '.....KCwKK.KCwK.',
  '....KKYKKKKKYKK.',
  '...KYYGoooooooK.',
  '..KYoYYGoooYoooK',
  '.KoorroooBBoorrK',
  '.KrrroooooooooBK',
  'KroKrroGGGGGorK.',
  'KoKKrKKBBBBBKrK.',
  'KK.KoK......KoK.',
  '...KKK......KKK.',
])
const claw = pattern(-14, -13, [
  '.KK..KK.',
  'KYoK.KoK',
  'KYooKroK',
  'KoYooroK',
  '.KoorrrK',
  '..KrrrK.',
  '...KKK..',
])
function crab(b, t) {
  for (const side of [-1, 1]) {
    const lift = R(1.5 * S(t * 4 + side))
    b.ctx.save()
    b.ctx.scale(side, 1)
    b.line(ink, -11, -8 - lift, -7, -4, 4)
    b.line(dyes.o, -10, -7 - lift, -6, -4, 2)
    claw(b, 0, -lift)
    b.ctx.restore()
  }
  shell(b)
}
const newt = pattern(-10, -11, [
  '..........KKKKKKKK..',
  '.........KwwwwwwwwK.',
  '........KwYYYYYYYYYK',
  '........KYYKKYYYKKYK',
  '......KKKYoKKYYYKKYK',
  '...KKKYYYKRRRYBYYRRK',
  'KKKRRRYYYYKYYYYYYYK.',
  'KRRYYYYYYYCCCCCCKK..',
  '.KKRRRRYRRYYYRRK....',
  '...KKYRRKKKYYRK.....',
  '.....KKKK..KKKK.....',
])
function axolotl(b, t) {
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const x = 3 + 9 * side,
        y = -7 + 4 * i + R(S(t * 4 + i))
      b.line(ink, 2 + 4 * side, -8, x, y, 3)
      b.line('#e77885', 3 + 4 * side, -7, x + 1, y + 1, 2)
      b.d('#ffb495', x + 1, y + 1)
    }
  }
  newt(b)
  b.d('#abe9ff', 9, -13 - ((t * 6) % 9), 2, 2)
}
const squirrel = pattern(-6, -15, [
  '.......KKK..KK..',
  '.......KoKKKoK..',
  '......KYoYoooLK.',
  '......KoGoYYYooK',
  '......KLoCKKCCKK',
  '......KLoYKKYYKK',
  '.....KKLoCCCCCCK',
  '...KKYLoCCwwCCK.',
  '..KooRoLCwwCKK..',
  '.KYLBBLoCwCKoK..',
  'KYoYYooLCwCoK...',
  'KoLLLooLCCCK....',
  'KLoYooLLoCK.....',
  '.KLLLooKKooK....',
  '..KKKKKKKKKK....',
])
function chipmunk(b, t) {
  const x = R(1.5 * S(t * 3))
  for (const [i, color] of [ink, dyes.L, dyes.o].entries()) {
    const r = 5 - i
    b.disk(color, -9 + x, -10, r, r + 1)
    b.disk(color, -7, -6, r - 1)
  }
  b.d(peach, -11 + x, -14, 4)
  b.d(peach, -12 + x, -13, 2, 3)
  squirrel(b)
  if (S(t * 2) > 0) {
    b.disk('#553361', 9, -6, 2)
    b.d('#b69bd1', 8, -7, 2)
    b.d(dyes.M, 9, -9, 2)
  }
}
const molehill = pattern(-9, -12, [
  '......KKKKKK....',
  '....KKggVVVVKK..',
  '...KggVVPPPPPVK.',
  '..KgVVPPPPPPPPPK',
  '.KgVVPPPPPKKssKK',
  'KgVVVPPPPPKKCCCgK',
  'KVVVPPPPPPsCCCCCK',
  'KVVPPPPPPPPgsssK.',
  'KPPPPPPggPPPPPPK.',
  '.KPPPKKssgKKssgK.',
  '..KKKCYCYCKKCYCK.',
  '.....KKKKK.KKKK..',
])
function mole(b, t) {
  molehill(b)
  const y = R(S(t * 6))
  b.d(ink, 6, -7 + y, 5, 4)
  b.d('#f58786', 7, -6 + y, 3, 2)
  b.d(peach, 8, -6 + y)
  b.d(dyes.M, -5, -12, 1, 4)
  b.disk(dyes.T, -5, -13, 3, 2)
  b.d(cream, -6, -15, 3)
}
const jay = pattern(-10, -16, [
  '.......KKK.........',
  '.......KMTKKK......',
  '........KMTTTKKK...',
  '.......KMMTTTTTTK..',
  '.......KTTMTTKKTKK.',
  '.......KttMMCKKGGoK',
  '......KttttCCCCKKK.',
  '.....KMTTTtttttK...',
  '....KMTTtttCCCK....',
  'KKKKTTttttCCCCK....',
  'KMTTttMMttCCCK.....',
  '.KttttttssCCK......',
  '..KKKKKKKKKK.......',
  '.......KGKGK.......',
  '.......KoKooK......',
  '.......KKKKKK......',
])
function bluejay(b, t) {
  const hop = t % 3.1
  jay(b, 0, hop < 0.45 ? -R(Math.sin((hop * Math.PI) / 0.45) * 4) : 0)
}
const kit = pattern(-8, -18, [
  '.....KK.........KK.',
  '.....KYK.......KYK.',
  '.....KCGK.....KYGK.',
  '.....KYroKKKKKGrGK.',
  '.....KYrroYYYGrrGK.',
  '......KYoGYYYGooK..',
  '......KGGGYCYYGGK..',
  '......KGoKKCYKKYK..',
  '......KYYKKCwKKCK..',
  '....KKKCCCwKKwCCK..',
  '...KYGGoCCCwwCCK...',
  '..KYGGooorCCCCK....',
  '.KYGoGGooGCCCK.....',
  '.KoooGooGGCCCK.....',
  '.KooGGGGGYoCCK.....',
  '..KGGGoKKYoKoK.....',
  '..KoYYoKKYYKYYK....',
  '..KKKKKKKKKKKKK....',
])
function fennec(b, t) {
  const y = R(S(t * 3) * 2)
  b.line(ink, -8, -6, -15, -9 + y, 6)
  b.line(dyes.G, -7, -5, -14, -8 + y, 4)
  b.d(cream, -14, -8 + y, 3, 3)
  kit(b)
}
const owl = pattern(-7, -16, [
  '.KK..........KK.',
  '.KVKKKKKKKKKKVK.',
  '.KVVggPPPPggVVK.',
  '.KVYCCYPPYCCYVK.',
  'KVYCKKCYYCKKCYVK',
  'KVYCKKCYYCKKCYVK',
  'KPVYCCYGGoCCYVPK',
  '.KPVVVVoGVVVVPK.',
  '.KVggssosssggVK.',
  'KVVPgCsCsCsgPVVK',
  'KVPVgssssssgVPVK',
  'KPPKgCsCsCsgKPPK',
  '.KK.KgsssggK.KK.',
  '....KKKKKKKK....',
  '....KGoKKGoK....',
  '....KKKKKKKK....',
])
function owlet(b, t) {
  owl(b)
  const x = -10 + R(2 * S(t * 2)),
    y = -15 + R(3 * S(t * 3))
  b.d(peach, x - 1, y, 3)
  b.d(cream, x, y - 1, 1, 3)
}

export const animals = {
  coast: seal,
  shore: crab,
  drowned: axolotl,
  amber: chipmunk,
  root: mole,
  cloud: bluejay,
  glass: fennec,
  basin: owlet,
}
