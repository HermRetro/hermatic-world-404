import { hollow } from './trail-art.js'
import { ink, peach, cream, rose } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { star, tent } from '../details.js'
import { beam, bloom, deck, flicker, lineBetween, post, stamp, steam } from './craft.js'
import { pot, trunk } from './joinery.js'

const S = Math.sin
function crown({ d, disk, rnd }, x, y, width) {
  for (let j = 0; j < 10; j++) {
    const a = x + (rnd() - 0.5) * width
    const v = y - 12 + rnd() * 21
    disk('#152839', a, v, 26, 15)
    disk('#23474c', a, v - 5, 24, 12)
    disk('#37655a', a, v - 11, 20, 7)
    for (let i = 0; i < 13; i++)
      d(
        i % 2 ? '#579167' : '#79a76c',
        a + rnd() * 33 - 18,
        v - 11 - rnd() * 7,
        2 + rnd() * 4,
        1 + rnd() * 2,
      )
  }
}

function cedar(b, x, height) {
  const { d, line, rnd, hanging } = b
  for (let j = 0; j < height; j++) {
    const w = 17 + Math.max(0, 29 - j * 0.76) + 3 * S(j * 0.036)
    d(ink, x - w, -j, w * 2 + 1)
    for (let i = -2; i <= 2; i++) {
      const a = x + i * w * 0.34 + 1.5 * S(j * 0.11 + i)
      d(i % 2 ? '#4a2f41' : '#5f3843', a - w * 0.17, -j, w * 0.32)
      d(rnd() > 0.36 ? '#9e5050' : '#743e45', a - w * 0.16, -j, 1 + rnd() * 2)
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const v = -85 - i * 4
      line(ink, x, v, x + side * 58, -145, 8)
      line(i % 2 ? '#552d3a' : '#834046', x, v, x + side * 58, -145, 4)
    }
    line(ink, x, -height + 55, x + side * 48, -height + 5, 9)
    line('#5f3843', x, -height + 55, x + side * 48, -height + 5, 5)
    hanging(x + side * 46, -height + 12, 30 + rnd() * 41)
  }
  crown(b, x, -height, 112)
}

function lookout(b, floor, night) {
  const { d, line, pine, hanging, rnd } = b
  const y = floor.y
  // The shelter occupies the left bay. The rest of the platform is open to the sky.
  d(ink, 248, y - 92, 128, 92)
  for (let x = 251; x < 371; x += 9) {
    d(x % 2 ? '#743844' : '#653043', x, y - 87, 8, 84)
    d('#9a4f49', x, y - 85, 2, 80)
  }
  d(ink, 268, y - 72, 86, 48)
  d(night ? '#333c69' : '#c56c68', 271, y - 69, 80, 42)
  d(night ? '#595882' : '#ffb86f', 271, y - 48, 80, 21)
  for (let i = 0; i < 9; i++) pine(275 + 9 * i, y - 27, 15 + rnd() * 24, '#263044')
  b.view?.(271, y - 69, 80, 42)
  for (let x of [287, 311, 335]) d(ink, x, y - 69, 3, 44)
  beam(b, 265, y - 28, 93)
  for (let x of [252, 371, 437, 497, 562]) post(b, x, y - 38, y)
  for (let x of [253, 371]) post(b, x, y - 88, y, 20)
  beam(b, 246, y - 42, 324)
  for (let j = 0; j < 49; j++) {
    const w = 4 + j * 1.67
    d(ink, 312 - w, y - 135 + j, 2 * w + 1, 7)
    d(j % 7 ? '#385e52' : '#192e3c', 312 - w, y - 135 + j, w * 2)
    d(j % 7 ? '#558153' : '#285044', 312 - w, y - 135 + j, w * 1.25)
    d('#c2be69', 312 - w, y - 135 + j, 4)
    if (j % 7 === 1) for (let i = 0; i < w * 2 - 3; i += 8) d('#98a766', 312 - w + i, y - 135 + j, 3)
  }
  beam(b, 231, y - 88, 163)
  for (let i = 0; i < 6; i++) hanging(236 + i * 28, y - 84, 7 + rnd() * 25)
  for (let i = 0; i < 5; i++) d('#e8a755', 307 + i * 2, y - 114 + (i % 2) * 4, 2, 5)
  for (let x of [260, 365]) pot(b, x, y)
  trunk(b, 312, y)
  // The beacon has a real socket and a peaked copper cap, visible even when unlit.
  post(b, 504, y - 48, y)
  beam(b, 484, y - 49, 41)
  d(ink, 489, y - 86, 31, 38)
  d('#643848', 491, y - 83, 27, 33)
  d('#29314b', 493, y - 80, 23, 28)
  for (let i = 0; i < 14; i++) {
    const w = 2 + i * 1.3
    d(ink, 504 - w, y - 98 + i, w * 2 + 1, 4)
    d('#bf6048', 505 - w, y - 98 + i, w * 1.4)
    d(peach, 505 - w, y - 98 + i, 2)
  }
  for (let side of [-1, 1]) line(rose, 504, y - 6, 504 + side * 19, y - 44, 2)
  star(b, 504, y - 64, 3)
  deck(b, floor)
  for (let x of [256, 321, 424, 478, 558]) hanging(x, y + 11, rnd() * 26 + 9)
}

const garland = stamp(35, 37, (b) => {
  const { d } = b
  d(ink, 12, 13, 11, 13)
  d('#db6739', 13, 14, 9, 10)
  d('#ffb642', 14, 15, 7, 8)
  d(cream, 15, 15, 5, 7)
  bloom(b, 17, 19, 17)
})
const beacon = stamp(145, 145, (b) => {
  b.d('#ff9943', 61, 58, 23, 28)
  b.d('#ffdc74', 63, 59, 19, 25)
  b.d(cream, 66, 62, 13, 19)
  bloom(b, 72, 72, 72)
})
const cords = [
  [81, -110, 290, 18],
  [290, -110, 473, 16],
  [473, -110, 583, 21],
]
function garlands(b, lights) {
  const { d } = b
  for (const [x, y, end, drop] of cords) {
    if (!lights) lineBetween(b, x, y, end, drop)
    for (let i = x + 22; i < end - 6; i += 38) {
      const top = Math.round(y + drop * S((Math.PI * (i - x)) / (end - x)))
      if (lights) garland(b, i - 17, top - 5)
      else {
        d(ink, i, top, 2, 10)
        d(ink, i - 5, top + 8, 11, 13)
        d('#813e48', i - 4, top + 9, 9, 10)
        d(rose, i - 2, top + 10, 2, 8)
      }
    }
  }
}

export function forest(b, place, night) {
  const { d, line, pine, rock, tuft, rnd, disk } = b
  const [base, upper] = place.floors
  for (let row = 0; row < 3; row++) {
    for (let x = -110; x < 780; x += 25 + row * 11) {
      const h = 96 + (2 - row) * 38 + rnd() * 95
      pine(x, 0, h, ['#393450', '#1c3041', '#132634'][row], row === 2 ? '#32534f' : null)
    }
  }
  for (let x = -104; x < 763; x += 17) {
    disk('#172e38', x, -12, 29, 13 + rnd() * 19)
    disk('#21443f', x, -3, 24, 6 + rnd() * 13)
  }
  for (const gate of place.doors) hollow(b, gate.x, base.y, 166)
  cedar(b, 290, 313)
  cedar(b, 473, 284)
  lookout(b, upper, night)
  garlands(b, false)
  tent(b, 154, 0)
  tent(b, 503, 0, '#518677')
  for (let x of [154, 503]) {
    line(peach, x + 34, -44, x + 74, -2)
    d(ink, x + 72, -7, 3, 7)
    for (let j = 0; j < 7; j++) d('#ffab5d', x + 34, -43 - j, 9 - j, 2)
  }
  for (let i = 0; i < 5; i++) rock(218 + i * 11, -1, 7, 5 + rnd() * 4)
  for (let side of [-1, 1]) {
    line(ink, 241, -61, 241 + side * 33, -2, 3)
    line(rose, 242, -60, 242 + side * 33, -2)
  }
  d(ink, 241, -59, 2, 28)
  disk(ink, 242, -27, 14, 10)
  disk('#47334c', 242, -27, 11, 8)
  d(ink, 227, -35, 31, 4)
  d('#ec824c', 230, -34, 25)
  d('#b5634b', 235, -24, 8, 2)
  bloom(b, 242, -10, 43)
  for (let i = 0; i < 5; i++) {
    const v = -7 - Math.floor(i / 3) * 10
    d('#462333', 310 + (i % 3) * 14, v - 6, 14, 13)
    disk('#9d5246', 317 + (i % 3) * 14, v, 6)
    disk('#d7905f', 317 + (i % 3) * 14, v, 4)
    d(ink, 316 + (i % 3) * 14, v, 3)
  }
  for (let x = -90; x < 760; x++) {
    const h = 22 + 11 * S(x * 0.04) + rnd() * 8
    d('#292038', x, 0, 1, h)
    d('#453041', x, 0, 1, h * 0.65)
    d('#22534d', x, 0, 1, 7 + rnd() * 7)
    d('#4a8861', x, 0, 1, 4 + rnd() * 4)
    d('#a1c875', x, 0, 1, 1 + rnd() * 3)
    if (rnd() < 0.11) tuft(x, -1, 4)
    if (rnd() < 0.05) line('#543443', x, 8, x + 6, h + 8)
  }
}

function owl({ d }, x, y, t, awake) {
  d(ink, x - 8, y - 19, 17, 19)
  d('#97594b', x - 7, y - 16, 15, 14)
  for (let side of [-1, 1]) {
    const u = x + side * 4
    d('#784452', u - 2, y - 20, 5, 6)
    d('#e5a566', u - 3, y - 15, 7, 7)
    d(ink, u - 1, y - 12, 3, awake && S(t * 2) < 0.93 ? 4 : 1)
    d(peach, u - 1, y - 2, 4, 2)
  }
  d(peach, x - 1, y - 10, 3, 4)
}

export function forestLife(b, g, t) {
  const { d } = b
  const lit = g.discoveries.has('beacon')
  const night = g.world.zones[g.region].night > 0.5
  owl(b, 433, -186, t, night)
  if (lit) {
    beacon(b, 432, -282)
    flicker(b, 504, -210, t, 105)
    garlands(b, true)
    for (const x of [187, 350, 516]) emit(b.ctx, x, -83, 70, undefined, 0.58)
  } else {
    const m = g.room.mechanism
    const follows = m?.glow >= 1 && g.room.floor?.id === 'treehouse'
    const x = follows ? g.hero.x - g.hero.dir * 20 : 312
    const y = follows ? g.hero.y - 37 : -177
    const radius = follows ? 5 : 21 - 16*(m?.glow ?? 0)
    for(const i of [-1,0,1]){
      const u = x + i*radius + 3*S(t+i)
      const v = y - 12 + S(t*3+i)*4
      b.disk(ink,u,v,4)
      star(b,u,v,3,'#d5ff72')
      d(cream,u-1,v-1,3,3)
    }
    if(g.world.ticks - m?.tug < 168) {
      for(let j=0;j<6;j++) star(b,354+j*25,-196-10*S(j*.55),1,'#d5ff72')
    }
  }
  for (let i = 0; i < (night ? 27 : 14); i++) {
    const x = 322 + S(i * 4 + t * 0.46) * 290,
      y = -43 + S(i * 7 + t * 0.86) * 28
    d('#d5ff7233', x - 2, y - 2, 6, 6)
    d(S(i + t * 3) > 0.4 ? cream : '#b4df73', x, y, 2, 2)
  }
  steam(b, 238, -36, t)
  for (let i = -12; i <= 12; i++) {
    const h = 4 + (1 - Math.abs(i) / 13) * (9 + 5 * S(t * 7 + i * 0.7))
    d('#f7622d', 242 + i, -7 - h, 1, h)
    d('#ffcf50', 242 + i, -7 - h * 0.65, 1, h * 0.65)
  }
  flicker(b, 242, -11, t)
}
