import { ink } from '../../../art/brush.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { alongOf, lift, sound } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { chair } from '../parts/arrival/hats.js'
import { quietly, seen } from './calm.js'

// On the first evening after both have had their letters forty chairs move out: each on a balloon of its own, one
// after the other, and on the last one a cat that has not been told.
const R = Math.round
const [many, apart, pace] = [40, 34, 41]
const silks = [
  ['#7a3344', '#b5533f', '#e17c50', '#ffcc87'],
  ['#8a5a4c', '#cfc6b4', '#ead9b4', '#fff3bb'],
  ['#1c3560', '#2f7f97', '#6fa9bd', '#b9d3cf'],
]
const [wide, tall, head] = [40, 70, 14]
const drawn = new Map()

/** One of them, its chair hanging from the balloon by two strings. */
function moving(kind, cat) {
  const key = kind + cat
  let image = drawn.get(key)
  if (image) return image
  image = canvas(wide, tall)
  const b = brush(image.getContext('2d'))
  const [dark, body, light, shine] = silks[kind]
  const m = 18
  for (let v = 0; v < 34; v++) {
    const half =
      v < 20 ? 12 * Math.sqrt(1 - ((v - 13) / 13.5) ** 2 * (v < 13 ? 1 : 0.6)) : 12 - (v - 13) * 0.55
    b.d(ink, R(m - half - 1), v, R(2 * half + 3), 1)
    if (v < 1 || v > 32) continue
    b.d(dark, R(m - half), v, R(2 * half + 1), 1)
    b.d(body, R(m - half), v, R(1.6 * half), 1)
    b.d(light, R(m - half * 0.75), v, R(0.7 * half), 1)
    if (v > 5 && v < 14) b.d(shine, R(m - half * 0.6), v, 2, 1)
  }
  b.d(ink, m - 2, 33, 5, 3)
  b.line('#d48a59', m, 36, m - 6, 53)
  b.line('#d48a59', m, 36, m + 5, 53)
  chair(b, m, 66)
  if (cat) {
    b.disk(ink, m, 55, 8, 4)
    b.disk('#d48a59', m, 55, 6, 3)
    b.disk(ink, m + 6, 53, 4, 4)
    b.disk('#d48a59', m + 6, 53, 3, 3)
    b.d(ink, m + 4, 48, 2, 3)
    b.d(ink, m + 8, 48, 2, 3)
    b.d('#ead9b4', m - 5, 54, 4, 1)
    b.d(ink, m + 6, 53, 3, 1)
    b.line(ink, m - 7, 56, m - 11, 62, 2)
  }
  drawn.set(key, image)
  return image
}

export const removal = (options) => ({
  act: {
    name: 'removal',
    large: true,
    fade: 2,
    lasts: 48,
    begin(it, w) {
      it.gone = 0
      it.group = -1
      it.wakes = 0
      it.middle = alongOf(it, w) * it.layer.rate
      it.height = (w.hero.y - lift) * it.layer.rate - 84
      sound(it, w, 'gust', { volume: 0.5 })
    },
    // Four pictures of ten, one after the other.
    hold(it, w) {
      seen(it.land, w)
      it.group = Math.min(3, Math.floor(it.age / 12))
      it.clear = Math.min(1, smooth((it.age % 12) / 1.5), smooth((12 - (it.age % 12)) / 1.5))
      it.wakes = w.quiet >= 1 ? 1 : 0
    },
    step(it, w, dt) {
      seen(it.land, w)
      it.clear = 1
      it.gone += pace * dt
      it.wakes = w.quiet >= 1 ? 1 : 0
      if (it.gone > (many - 1) * apart + 760) it.over = true
    },
    paint(it, b, s) {
      const { ctx } = b
      ctx.save()
      ctx.globalAlpha *= it.clear ?? 1
      for (let n = 0; n < many; n++) {
        const u =
          it.group < 0
            ? it.middle - 380 + it.gone - n * apart
            : it.middle + (4.5 - (n - it.group * 10)) * 1.7 * apart
        if (
          u < s.left - wide ||
          u > s.right + wide ||
          (it.group >= 0 && Math.floor(n / 10) !== it.group)
        )
          continue
        const t = s.w.reduced ? 0 : s.t
        const y = R(
          it.height + 9 * Math.sin(n * 1.7) + 4 * Math.sin(t * 0.8 + n) - (u - it.middle) * 0.06,
        )
        const cat = n === many - 1
        const x = R(u) - (wide >> 1)
        ctx.drawImage(moving(n % 5 === 2 ? 1 : n % 7 === 4 ? 2 : 0, cat), x, y - head)
        // One eye, for whoever sits and waves her off.
        if (cat && it.wakes) b.d('#fff3bb', x + 24, y - head + 52, 2, 2)
      }
      ctx.restore()
    },
  },
  comes: {
    once: true,
    after: 3,
    hour: [17.5, 23],
    when: quietly((w, land) => w.on(land, 'sent:ada') && w.on(land, 'sent:bram')),
  },
  ...options,
})
