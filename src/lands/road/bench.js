import { cream, ink, peach } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { floorAt } from '../../trails/atlas.js'
import { sewn, sleeveOf } from '../kit/parts/folk/clothes.js'
import { hairs, head, pattern, skins } from '../kit/parts/folk/figure.js'
import { folk } from '../kit/parts/folk/folk.js'
import { seat } from '../kit/parts/places/seat.js'

// A yellow woolly hat. She is making something in the colours of the cord.
const hat = pattern(-10, -9, [
  '........KKKKK.......',
  '........KwwwK.......',
  '.....KKKKwwwKKK.....',
  '....KYYYYGGGGGoK....',
  '...KYGYGYGGGGGoK....',
  '..KYYYYYGGGGGGooK...',
  '..KYYGYGYGGGGGooK...',
  '.KYYYYYYYGGGGGGooK..',
  'KLLLLLLLLLLLLLLLLLK.',
  'KRRRRRRRRRRrrrLLLrK.',
  'KKKKKKKKKKKKKKKKKKK.',
])
const coat = ['#368185', '#8fd4b3', '#214558', peach, '#d58461']
const knitter = folk({
  parts: {
    body: sewn('coat', coat),
    sleeve: sleeveOf(coat),
    cuff: peach,
    face: head({ skin: skins.umber, hair: hairs.silver, hat: (b) => hat(b) }),
    skin: skins.umber,
    work: 'knits',
    lap: [coat[0], coat[2]],
  },
})

const high = 10

function wood({ d }, x, y) {
  for (const u of [-22, 19]) {
    const foot = Math.max(y - 5, floorAt(x + u))
    d(ink, x + u - 1, y - 24, 6, foot - y + 25)
    d('#86454a', x + u, y - 23, 4, foot - y + 23)
    d('#ca7956', x + u, y - 20, 1, foot - y + 18)
  }
  for (const v of [-23, -17, -10]) {
    d(ink, x - 28, y + v - 1, 57, 6)
    d('#9e5348', x - 27, y + v, 55, 4)
    d('#d47c53', x - 27, y + v, 55, 2)
    d(peach, x - 27, y + v, 55)
    for (const u of [-21, 21]) d('#563145', x + u, y + v + 1, 2, 2)
  }
  // The little knife marks on the back.
  d('#64354a', x - 16, y - 21, 14)
  d('#ffad6b', x - 14, y - 20, 9)
  d('#793c44', x + 6, y - 15, 9)
}

function waiting(b, x, y, w, t) {
  const { d, ctx } = b
  const n = w.reduced ? 2 : Math.floor(t * 4) % 8
  const together = w.hero.hold?.thing?.name === 'bench-' + x
  const pause = together && (w.reduced || Math.floor(t / 3) % 2 === 0)
  knitter.show(
    ctx,
    x + 13,
    y,
    {
      act: 'work',
      n: pause ? 3 : n,
      seat: high,
      gaze: 0,
      seen: pause,
      blink: !w.reduced && t % 4 < 0.13,
    },
    -1,
  )
  const u = x - 29
  const v = floorAt(u)
  d(ink, u - 4, v - 13, 9, 13)
  d('#b65949', u - 3, v - 12, 7, 11)
  d(peach, u - 2, v - 10, 5, 7)
  d(cream, u - 1, v - 9, 3, 5)
  d(ink, u - 2, v - 16, 5, 3)
  emit(ctx, u, v - 8, 42, '#ffaf60', 0.55)
}

// The sitter reaches the bench while it is out of sight. Sitting here as
// the hour changes never makes somebody appear or disappear beside her.
export function bench(x) {
  const y = floorAt(x)
  const place = seat({
    id: 'bench-' + x,
    x: x - 12,
    y,
    high,
    face: 1,
    w: 24,
    during(it, w, seconds) {
      if (it.waiting && seconds >= 1) w.found.add('road/shared-bench')
    },
  })
  return {
    ...place,
    kind: {
      ...place.kind,
      // A passing person and a load at her feet have first say.
      first: () => -32,
      step(it, w) {
        place.kind.step(it, w)
        if (it.waiting != null && Math.abs(x - w.hero.x) < 380 && Math.abs(y - w.hero.y) < 220) return
        it.waiting = w.hour() >= 18.5 && w.hour() < 23
      },
      paint: undefined,
      atop(it, b, w, t) {
        wood(b, x, y)
        if (it.waiting) waiting(b, x, y, w, t)
      },
    },
  }
}
