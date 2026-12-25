import * as art from '../../kit/parts/rides/art.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { ink, peach, cream, rose, red } from '../../../art/brush.js'
import { gantry, lift, top, twinY } from './shaft.js'

// A plank on two ropes. What keeps it level is a sack of flour, and on the sack sleeps a hedgehog.
const { iron, wood } = art
const high = 70
const aside = 28
// After so many rides somebody has brought him a pillow.
const often = 10

const asleep = [
  '....KKKKKK....',
  '..KKRLYRLKK...',
  '.KLRBLRLBRLK..',
  'KYBLRYBLRLBRK.',
  'KLRLBLRBLRssKK',
  'KBLRLRLBLsKKsN',
  '.KBLBLBLsssKK.',
  '..KKKKKKKKK...',
]
const awake = [...asleep.slice(0, 5), 'KBLRLRLBLsCKsN', ...asleep.slice(6)]
const sleeper = pose(asleep, { foot: 7 })
const peeping = pose(awake, { foot: 7 })

const sack = art.sprite(24, 40, (b) => {
  b.line(ink, 11, 0, 11, 8, 3)
  b.line('#d48a59', 12, 0, 12, 8)
  b.disk(ink, 12, 28, 12, 12)
  b.disk('#a88778', 12, 28, 11, 11)
  b.disk('#c5b6b1', 10, 26, 8, 8)
  b.d(ink, 6, 14, 13, 5)
  b.d('#c5b6b1', 7, 15, 11, 3)
  b.d(red, 7, 16, 11, 1)
  b.d('#7d5b5e', 9, 30, 7, 1)
  b.d('#7d5b5e', 9, 33, 5, 1)
})
const ropes = art.sprite(34, 62, (b) => {
  for (const [u, far] of [
    [4, 0],
    [29, 1],
  ]) {
    b.line(ink, u, 57, 16 + far, 6, 3)
    b.line('#d48a59', u + 1, 57, 17, 6)
  }
  b.disk(ink, 17, 4, 4)
  b.disk(iron.light, 17, 4, 3)
  b.disk(ink, 17, 4, 1)
})
const plank = art.sprite(34, 62, (b) => {
  art.boards(b, 2, 56, 30, 4)
  for (const u of [4, 28]) b.d(cream, u, 57, 2, 2)
})

export const seat = lift({
  soil: 'red',
  bore: { w: 72, x: -12 },
  stance: 'sit',
  seat: { y: 5 },
  run: 'creak',
  stride: 60,
  arrive(it, w, h) {
    if (!h) return
    it.land.kept.seat += 1
    // By then the mole has dug as far as the shaft.
    if (it.land.kept.seat >= 3) w.set(it.land, 'dug', true, true)
  },
  live(it, b, w, t) {
    const { x } = it.ends[0]
    const y = top(it)
    const v = twinY(it)
    gantry(b, w, it.ends[0], high, 29, { ...wood, face: wood.dark, light: wood.face })
    art.cord(b, x, y - high + 6, x, it.y - 58)
    art.cord(b, x - aside, y - high + 6, x - aside, v - 38)
    for (const u of [0, -aside]) art.wheel(b, x + u, y - high + 5, 5, (it.y / 5) * (u ? -1 : 1), iron, 4)
    sack(b.ctx, x - aside, v)
    if (it.land.kept.seat >= often) {
      b.d(ink, x - aside - 9, v - 27, 19, 6)
      b.d(rose, x - aside - 8, v - 26, 17, 4)
      b.d(peach, x - aside - 8, v - 26, 17, 1)
    }
    // He opens one eye as they pass each other.
    const meets = it.trip && Math.abs(v - 24 - it.y) < 46
    const breath = w.reduced || meets ? 0 : Math.round(Math.sin(t * 1.6) * 0.6)
    ;(meets ? peeping : sleeper)(b, x - aside, v - 21 + breath, 1)
  },
  paint: (it, b) => ropes(b.ctx, it.x, it.y),
  near: (it, b) => plank(b.ctx, it.x, it.y),
})
