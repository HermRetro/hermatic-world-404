import { cream, ink, peach, rose } from '../../brush.js'
import { pattern, dyes } from '../art/actors/pattern.js'
import { mailbox } from './round.js'
import { keepsake } from './gifts.js'

const box = pattern(
  -12,
  -35,
  [
    '....KKKKKKKKKKKKKKKK....',
    '..KKYYYYYYYYYYYYGGooKK..',
    '.KYoCCCCCCCCCCCCYGooorK.',
    'KYoaaaaaaaaaaaaaaoorrrrK',
    'KoaKKKKKKKKKKKKKKarrrBrK',
    'KaakkkkkkkkkkkkkkaorBBBK',
    'KaarrrrrrrrrrrrrraorBBBK',
    'KaaaaaaaaaaaaaaaaaorBBBK',
    'KaaoCCCCCCCCCCCoaaorBBBK',
    'KaaCYGwwwwwwwGYCaaorBBBK',
    'KaaCwYGGwwwGGYwCaaorBBBK',
    'KaaCwwwYrarYwwwCaaorBBBK',
    'KaaCwwwwrrrwwwwCaaorBBBK',
    'KaaCwwwwwwwwwwwCaaorBBBK',
    'KaaoYYYYYYYYYYYoaaorBBBK',
    'KrorrrrrrrrrrrrrrrrBBBBK',
    'KrYrrrrrrrrrrrrrYrBBBBBK',
    '.KKKKKKKKKKKKKKKKKKKKKK.',
  ],
  { a: '#ec5344', k: '#30203c' },
)

const letter = pattern(
  -6,
  -8,
  [
    'KKKKKKKKKKKKK',
    'KCwwwwwwwwwCK',
    'KwGGwwwwwGGwK',
    'KCwwGGrGGwwCK',
    'KCwwwrarwwwCK',
    'KCwwwrrrwwwCK',
    'KYYYYYYYYYYYK',
    'KKKKKKKKKKKKK',
  ],
  { a: '#ff775a' },
)

const parcel = pattern(-6, -11, [
  '...KKK.KKK...',
  '..KMYMKMCMK..',
  'KKKKKMMKKKKKK',
  'KYYYCMwYYGGGK',
  'KoooGTMooLLLK',
  'KoooGTMooLLLK',
  'KMMMMwwMMTTTK',
  'KooGGTMoYLLLK',
  'KooGGTMooLLLK',
  'KLLLLTMLLLBBK',
  'KKKKKKKKKKKKK',
])

function postbox(b, post, zone, x, y, t) {
  const { d, disk } = b
  const incoming = post.destination() === zone
  const mail = post.outgoing(zone)
  b.post(x, y, 20)
  d(ink, x - 13, y - 17, 27, 4)
  d(rose, x - 12, y - 16, 25, 2)
  d(peach, x - 11, y - 16, 23)
  box(b, x, y)
  if (incoming || mail) {
    const flag = incoming ? dyes.M : peach
    d(ink, x + 7, y - 46, 3, 23)
    d(flag, x + 8, y - 44, 1, 19)
    d(ink, x + 8, y - 46, 10, 8)
    d(flag, x + 9, y - 45, 8, 6)
    d(cream, x + 10, y - 44, 6)
    if (incoming) {
      disk('#99e3ca36', x - 3, y - 43, 10)
      const stamp = post.cargo() === 'letter' ? letter : parcel
      stamp(b, x - 3, y - 37 + Math.round(1.5 * Math.sin(t * 4)))
    }
  } else {
    d(ink, x + 7, y - 26, 11, 3)
    d(rose, x + 8, y - 25, 9)
  }
  disk(ink, x + 8, y - 25, 2)
  disk(peach, x + 8, y - 25, 1)
  if (!incoming && post.wrapping(zone)) parcel(b, x - 2, y - 35)
  if (post.complete()) {
    // The final round earns a brass star on every door.
    disk(dyes.L, x - 3, y - 23, 5)
    d(cream, x - 6, y - 23, 7)
    d(cream, x - 3, y - 26, 1, 7)
    d(peach, x - 4, y - 24, 3, 3)
  }
}

export function paintPost(b, g, f) {
  const { hero, zone } = g.away
  const { post } = g.journey
  const x = mailbox.x - f.ox
  if (x >= -20 && x <= f.W + 20) postbox(b, post, zone, x, Math.round(f.ground(mailbox.x)), f.t)
  if (post.received(f.id)) keepsake(b, f)

  const cargo = post.cargo()
  if (!cargo) return
  // Pin a matching stamp to the waymark that leads to this address.
  const dir = post.direction(zone)
  if (dir) {
    const sign = dir > 0 ? 1410 : 32
    const sx = sign - f.ox
    if (sx >= -8 && sx <= f.W + 8) {
      const stamp = cargo === 'letter' ? letter : parcel
      stamp(b, sx, Math.round(f.ground(sign)) - 34)
    }
  }
  // The avatar is composited last, over the inside of the bag.
  const u = Math.round(hero.x) - f.ox - hero.dir * 11
  const v = Math.round(hero.y) - 14
  b.d(ink, u - 6, v - 3, 13, 10)
  b.d(dyes.L, u - 5, v - 2, 11, 8)
  if (cargo === 'letter') letter(b, u, v + 1)
  else parcel(b, u, v + 1)
  b.d(dyes.B, u - 6, v + 1, 13, 3)
  b.d(peach, u - 2, v + 2, 4, 2)
}
