import { emit } from '../../../lighting/lights.js'
import { ink, rose, peach, cream } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { odds } from '../../odds.js'
import { prints } from '../texts.js'
import { at, eased, near } from './watch.js'

// The arch behind the well. Its shade is not quite the shade of an arch, and one of its pillars is not quite a pillar.
const R = Math.round
const S = Math.sin

const flying = pose(
  ['K.........K', 'swK.....Kws', '.swwKKKwws.', '...KwwwwKo.', '....KsswKoo', '.....KKK...'],
  {
    foot: 6,
  },
)
const folded = pose(
  [
    '....KKKK.',
    '...KwwwwK',
    '...KwKwwoo',
    '..KswwwK.',
    '.KsswwwK.',
    'KKsssswK.',
    '..KKKKK..',
    '...o.o...',
  ].map((row) => row.padEnd(10, '.')),
)

// ---- 3, a square of sea

const wide = 46
const tall = 34
const sail = {
  layer: 2,
  hum: () => 'gull',
  start: (it) => (it.open = 0),
  step(it, w, dt) {
    const h = w.hero
    const under = h.low && !h.sit && near(h, it.x, it.y, 34, 12)
    it.open = eased(it.open, under, dt, under ? 0.7 : 2)
    if (it.open > 0.85) done(w, it, { y: it.y - 20 })
    if (!w.reduced && w.ticks % 560 === 0) w.noise('gull', it.x, it.y - 80, { soft: true })
  },
  paint(it, b, w, t) {
    const { d, ctx } = b
    const left = it.x - wide / 2
    const top = it.y - tall - 6
    // One gull after the other goes in under the arch, and none of them comes out.
    const u = w.reduced ? 0.5 : (t % 9) / 4
    if (u < 1 && !it.open) {
      const flap = R(S(t * 12))
      flying(b, it.x - 90 + 84 * u, it.y - 92 + 74 * u * u + flap, 1)
    }
    if (!it.open) return
    ctx.save()
    ctx.globalAlpha = Math.min(1, it.open * 1.2)
    ctx.beginPath()
    // It opens from its middle, and the edge of it is that of any square.
    const half = R((wide / 2) * Math.min(1, it.open * 1.3))
    ctx.rect(it.x - half, top, 2 * half, tall)
    ctx.clip()
    for (const [n, tone] of ['#5a5f8c', '#7a7196', '#a07a92', '#d08a80', '#f0a878'].entries())
      d(tone, left, top + n * 3, wide, 3)
    d('#fff3bb', left + 31, top + 8, 7, 7)
    d('#fff3bb', left + 30, top + 9, 9, 6)
    d('#2f6f84', left, top + 15, wide, tall - 15)
    for (let n = 0; n < 9; n++) {
      const x = left + ((n * 17 + (w.reduced ? 0 : t * 3 * (1 + (n % 3)))) % (wide + 8)) - 8
      d(n % 3 ? '#56a0a8' : '#c4fff3', x, top + 17 + n * 2, 6 - (n % 3), 1)
    }
    // Somebody out there has just hoisted an orange sail.
    const x = left + 12 + (w.reduced ? 0 : R(t * 0.7) % 14)
    const y = top + 21 + (w.reduced ? 0 : R(S(t * 1.4) * 0.7))
    for (let v = 0; v < 12; v++) d('#ed7d3f', x, y - 13 + v, 1 + (v >> 1))
    for (let v = 0; v < 9; v++) d('#ffb066', x - 1 - (v >> 1), y - 10 + v, (v >> 1) + 1)
    d(ink, x - 6, y, 14, 1)
    d('#603449', x - 5, y + 1, 11, 2)
    ctx.restore()
    d(ink, it.x - half - 1, top - 1, 2 * half + 2, 1)
    d(ink, it.x - half - 1, top + tall, 2 * half + 2, 1)
    d(ink, it.x - half - 1, top, 1, tall)
    d(ink, it.x + half, top, 1, tall)
    emit(ctx, it.x, top + 12, 50, '#ffb066', 0.5 * it.open)
  },
  atop(it, b, w) {
    // The ones that know the way sit on top and wait for the wind.
    if (w.kept(it)) for (const [n, u] of [-22, 14].entries()) folded(b, it.x + u, it.y - 116, n ? -1 : 1)
  },
}

// ---- 4, a pillar with nobody at home

const doorbell = {
  touchedBy:{bobbin:true,key:true},
  reach: 12,
  sign: { x: 0, y: -44 },
  start: (it) => Object.assign(it, { count: 0, at: -9 }),
  prompt: (it, w) => (w.kept(it) ? null : prints.knock),
  use(it, w, h) {
    if (w.time - it.at > 4) it.count = 0
    it.count++
    it.at = w.time
    w.noise(it.count === 3 ? 'knock-back' : 'hollow', it.x, it.y - 24)
    w.puff({ x: it.x + 6 * h.dir, y: it.y - 22, count: 2, vy: -6, colors: ['#8b8aa8', rose] })
    if (it.count >= 3) done(w, it, { y: it.y - 22 })
    return 'operate'
  },
  atop(it, b, w) {
    // A little square of it is newer than the rest. After three knocks there is a hole where it was.
    const [x, y] = [R(it.x) - 5, R(it.y) - 28]
    const { d } = b
    const age = w.time - it.at
    if(age<4 && !w.kept(it)) for(let i=0;i<3;i++) d(i<it.count?cream:rose,x+i*4,y-4,2,2)
    const sunk = age < 0.14 && !w.kept(it) ? 1 : 0
    if (w.kept(it)) {
      d(ink, x, y, 10, 9)
      d('#1b1836', x + 1, y + 1, 8, 7)
      d(rose, x + 1, y + 8, 8, 1)
      return
    }
    d(ink, x, y, 10, 9)
    d(sunk ? '#6b5f7e' : '#8a7c96', x + 1, y + 1, 8, 7)
    d(sunk ? '#7f7290' : '#b3a3b4', x + 1, y + 1, 8, 1)
    for (let n = 0; n < Math.min(it.count, 3) && age < 4; n++)
      d(n < it.count ? peach : cream, x + 2 + n * 3, y - 3)
  },
}

export const archFinds = [
  { kind: sail, id: 'sail', x: 626, y: at(626), w: 60, h: 60 },
  { kind: doorbell, id: 'doorbell', sets: 'bell-out', x: 671, y: at(671), w: 18, h: 40 },
  odd({ ...odds.road, when: 'bell-out', x: 700, y: at(700) }),
]
