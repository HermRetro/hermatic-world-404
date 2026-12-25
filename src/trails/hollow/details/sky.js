import { ink, peach, cream, rose } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { star } from '../../../interiors/details.js'
import { pier, tiles, rim } from './craft.js'

const S = Math.sin,
  C = Math.cos
function dais(b, { floors: [low, high] }, palette) {
  for (const x of [high.left + 45, high.right - 42]) pier(b, x, high.y, low.y, ...palette)
  for (const floor of [low, high]) tiles(b, floor, palette)
  for (let j = 0; j < 6; j++) {
    for (let x = low.left + 1; x < low.right - 20; x += 33) {
      const a = x + (j % 2) * 12
      b.d(palette[0], a, 16 + j * 13, 32, 12)
      b.d(j < 2 ? palette[1] : ink, a, 16 + j * 13, 32, 2)
      if (j < 2) b.d(palette[1], a + 1, 19 + j * 13, 3, 4)
    }
  }
}
export function dial(b, place) {
  const { d, disk, line, rnd } = b
  d('#261833', -180, -400, 1040, 850)
  for (let j = 0; j < 7; j++) {
    const c = ['#4c2443', '#733551', '#a54352', '#d96753', '#ed8b58', '#ffb96e', '#ffe295'][j]
    const y = -377 + j * 34
    d(c, -180, y, 1040, 36)
    for (let i = 0; i < 40; i++) d(c, rnd() * 1040 - 180, y - rnd() * 8, 53 * rnd(), 1 + rnd() * 3)
  }
  disk('#ffbc6599', 321, -223, 81)
  disk('#ffe78c', 321, -223, 58)
  disk('#fff4ba', 321, -223, 50)
  for (let i = 0; i < 3; i++) {
    for (let x = -180; x < 860; x++) {
      const h = 176 - 42 * i + 14 * S(x * 0.025 + i) + 6 * S(x * 0.062) + 2 * rnd()
      d(['#bc5652', '#75364c', '#482741'][i], x, -h, 1, h + 1)
    }
    for (let x = -180; x < 860; x += 76) {
      const y = -161 + i * 50 - rnd() * 52
      const c = ['#bc5652', '#75364c', '#482741'][i]
      d(c, x - 18, y, 36, 72)
      disk(c, x, y, 18, 19)
      d(c, x - 1, y - 32, 3, 24)
      for (let j = -1; j <= 1; j++) d('#ffb05c', x + j * 9 - 1, y + 10, 3, 11)
    }
  }
  for (const x of [78, 233, 423, 583]) {
    const y = x === 78 || x === 583 ? -312 : -259
    d(ink, x - 11, y, 23, -y)
    d('#783447', x - 10, y, 20, -y)
    for (let j = -1; j <= 1; j++) d('#bf614e', x + j * 6, y, 3, -y)
    for (let j = 0; j < 3; j++) {
      const w = 26 - j * 5
      d(ink, x - w, y + j * 8, 2 * w, 8)
      d(rose, x - w + 1, y + j * 8, 2 * w - 2, 6)
      d(peach, x - w + 2, y + j * 8, w + 5, 2)
    }
    for (let j = 0; j < 64; j++) {
      const w = 16 - Math.max(0, j - 46) * 0.82
      d('#8e3545', x - w, y + 27 + j, 2 * w, 1)
      d('#e78a51', x - w, y + 27 + j, 2)
      d('#e78a51', x + w - 2, y + 27 + j, 2)
    }
    for (const sign of [-1, 1]) line(peach, x, y + 39, x + sign * 8, y + 52, 2)
    for (const sign of [-1, 1]) line(peach, x, y + 65, x + sign * 8, y + 52, 2)
  }
  for (const [x, y] of [
    [128, 0],
    [151, 0],
    [480, 0],
    [356, -144],
    [385, -144],
  ]) {
    const h = 26 + Math.round(S(x) * 6)
    disk(ink, x, y - h / 2, 13, h / 2)
    disk('#974144', x, y - h / 2, 11, h / 2 - 1)
    d('#e48451', x - 8, y - h + 6, 4, h - 11)
    d('#f8bb68', x - 11, y - h / 2, 23, 2)
    d(ink, x - 9, y - h - 3, 19, 7)
    d(rose, x - 8, y - h - 2, 17, 3)
    for (let j = -1; j <= 1; j++) {
      line('#714146', x, y - h - 3, x + j * 7, y - h - 15, 2)
      disk('#eb8753', x + j * 7, y - h - 15, 4, 2)
      d(cream, x + j * 7, y - h - 16, 2)
    }
  }
  dais(b, place, ['#53283e', '#ad514a', peach])
  d(ink, 262, -16, 59, 16)
  d(rose, 264, -7, 55, 5)
  d(peach, 264, -8, 55, 2)
  disk(ink, 291, -65, 61)
  disk('#552b44', 291, -65, 58)
  for (const r of [57, 43, 36, 14]) rim(b, 291, -65, r, r === 57 ? peach : '#bb6051', 2)
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24,
      r = i % 4 ? 51 : 45
    line(i % 4 ? rose : peach, 291 + C(a) * r, -65 + S(a) * r, 291 + C(a) * 54, -65 + S(a) * 54, 2)
  }
  for (let i = -10; i <= 10; i++)
    d('#b96245', 291 + i, -65 - (10 - Math.abs(i)) * 3, 1, (10 - Math.abs(i)) * 3 + 1)
}
export function dialLife(b, t, lit, g) {
  const { d, disk, line, ctx } = b
  // A whole day around the rim. At noon the sun is at the top and
  // at midnight the moon is tucked underneath the spindle.
  const hour = g.world.zones[g.region].hour
  const a = lit ? ((hour + 6) * Math.PI) / 12 : Math.PI * 0.84
  line(ink, 289, -67, 289 + 51 * C(a), -67 + 51 * S(a), 5)
  line(lit ? cream : peach, 290, -66, 290 + 51 * C(a), -66 + 51 * S(a), 2)
  disk(ink, 291, -65, 9)
  star(b, 291, -65, 6)
  if (lit) {
    for (let j = 0; j < 12; j++) {
      const phase = (j * Math.PI) / 6
      star(b, 291 + 49 * C(phase), -65 + 49 * S(phase), 2)
      const r = 66 + 3 * S(t * 1.6 + j * 2)
      d(cream, 321 + r * C(phase), -223 + r * S(phase), 3, 3)
    }
    const u = 291 + 32 * C(a),
      v = -65 + 32 * S(a)
    disk(ink, u, v, 8)
    if (hour >= 6 && hour < 18) {
      star(b, u, v, 7, peach)
      disk(cream, u, v, 4)
    } else {
      disk('#bceaff', u, v, 6)
      disk(ink, u + 2, v - 2, 5)
    }
    emit(ctx, 291, -65, 105, 0xff983c)
    emit(ctx, 321, -223, 147, 0xffd878, 1.4)
  }
}

const spectrum = ['#ed899e', '#f4b579', '#ffe58c', '#8cf7b6', '#71dbfa', '#9999ff', '#df8af5']
function facet({ d }, x, y, h, lean, color, dir = 1) {
  for (let j = 0; j < h; j++) {
    const w = Math.round(Math.min(j * 0.57, h * 0.17))
    const u = x + lean * (1 - j / h),
      v = y + dir * (j - h)
    d(ink, u - w - 2, v, w * 2 + 5)
    d('#362854', u - w, v, w * 2 + 1)
    d('#6a4c9d', u - w, v, w + 2)
    d(color, u - w, v, j < h * 0.31 ? w : 2)
    if (j < h * 0.52) d('#c2c6fd', u + w, v, 1)
    if (j > h * 0.29 && j < h * 0.63) d('#9481c6', u - w + 3, v, Math.max(1, w * (0.63 - j / h) * 2))
  }
}
export function prism(b, place) {
  const { d, rnd, line } = b
  d('#15132f', -180, -400, 1040, 850)
  for (let x = -180; x < 860; x += 16) {
    const y = -190 + 65 * S(x * 0.01) - rnd() * 48
    d('#29234d', x, y, 15, -y)
    d('#463269', x, y, 5, -y)
    d('#845695', x, y, 15, 2)
  }
  for (let x = -169; x < 843; x += 27) {
    facet(b, x, -400, 75 + rnd() * 124, rnd() * 46 - 23, '#a280d1', -1)
    facet(b, x, 0, 16 + rnd() * 47, rnd() * 24 - 12, '#657ad1')
  }
  for (const x of [1, 114, 477, 568]) {
    for (let i = -1; i <= 1; i++) facet(b, x + i * 18, 0, 193 - 75 * Math.abs(i), 32 * i, '#8cd7fa')
  }
  for (const dir of [-1, 1]) {
    line('#554574', 319, -311, 319 + dir * 73, -226, 3)
    line('#554574', 319, -154, 319 + dir * 73, -226, 3)
  }
  for (let i = 0; i < 3; i++) {
    const x = 160 + i * 8
    d(ink, x, -400, 6, 161)
    d('#776198', x + 1, -400, 2, 154)
  }
  // The chime hangs from the roof through the head of its frame.
  d(ink, 316, -400, 7, 126)
  d('#776198', 318, -400, 2, 124)
  b.disk(ink, 170, -242, 15)
  b.disk('#7261a0', 170, -242, 12)
  star(b, 170, -242, 7)
  facet(b, 319, -168, 108, 0, '#76dfe8')
  facet(b, 319, -168, 18, 0, '#adcff9', -1)
  for (let i = 0; i < 7; i++) {
    const x = 181 + i * 39
    const h = 42 + Math.round(57 * S((i * Math.PI) / 6))
    facet(b, x, 0, h, 0, spectrum[i])
    d('#706190', x, -143, 1, 122 - h)
    d('#ae7c8e', x - 4, -21 - h, 9, 5)
  }
  dais(b, place, ['#342654', '#65539c', '#abcbff'])
}
export function prismLife(b, t, lit, g) {
  const { d, ctx } = b
  for (let i = 0; i < 7; i++) {
    const x = 181 + i * 39
    if (!lit && (Math.abs(g.hero.x - x) > 29 || g.hero.y < -80)) continue
    const y = -42 - Math.round(57 * S((i * Math.PI) / 6))
    const color = spectrum[i]
    star(b, x, y, 3, color)
    d(color, x - 2, y + 4, 5, -y - 5)
    emit(ctx, x, y, 49, parseInt(color.slice(1), 16))
    if (lit) {
      for (let j = 0; j < 28; j++) d(color, 319 + j * 4, -242 + j * (i - 3) * 0.45, 4, 2)
      star(b, 319 + (58 + 45 * S(t + i)), -242 + (58 + 45 * S(t + i)) * (i - 3) * 0.1125, 2)
    }
  }
  if (lit) {
    d(cream, 170, -242, 150, 2)
    star(b, 319, -242, 8)
    emit(ctx, 319, -242, 93, 0xbf98ff)
  }
}

export function orbit(b, place) {
  const { d, disk, line, rnd } = b
  d('#0e102b', -180, -400, 1040, 850)
  for (let i = 0; i < 122; i++) {
    const x = -164 + 1034 * rnd()
    disk('#583b801f', x, -235 + 78 * S(x * 0.009) + 88 * rnd(), 15 + rnd() * 41, 12 + rnd() * 20)
  }
  for (let i = 0; i < 770; i++) {
    const x = -180 + rnd() * 1040,
      y = -400 + rnd() * 510
    if (i % 27 === 0) star(b, x, y, 1, '#e8c2ef')
    else d(i % 4 ? '#896cab' : '#f3c9dd', x, y)
  }
  const x = 354,
    y = -252
  rim(b, x, y, 112, '#9262a3', 9, 25)
  disk('#d78ab1', x, y, 63)
  for (let j = -61; j <= 61; j++) {
    const w = Math.round(Math.sqrt(62 ** 2 - j * j))
    const stripe = Math.round(0.4 * j + 4 * S(j * 0.057))
    d(['#744481', '#a55c97', '#e38ba6', '#fcb59f'][Math.abs(stripe) % 4], x - w, y + j, w * 2)
    d('#4a2866', x + 0.55 * w, y + j, w * 0.45)
  }
  for (let j = 0; j <= 25; j++) {
    const w = Math.round(112 * Math.sqrt(1 - (j / 25) ** 2))
    const inner = j < 17 ? Math.round(102 * Math.sqrt(1 - (j / 17) ** 2)) : 0
    d('#fdb5a0', x - w, y + j, w - inner, 2)
    d('#fdb5a0', x + inner, y + j, w - inner, 2)
  }
  for (const s of [-1, 1]) {
    const u = 306 + s * 240
    line('#61385b', u, -18, 306 + s * 100, -141, 8)
  }
  for (let i = 0; i < 4; i++)
    rim(b, 306, -10, 238 + i * 8, i % 2 ? '#a15f70' : '#643754', 2, 326 + i * 8)
  // Brass observation instruments set into the dome's stone footings.
  for (const [x, y] of [
    [135, 0],
    [218, 0],
    [420, -144],
  ]) {
    for (const s of [-1, 1]) {
      line(ink, x - 2, y - 39, x + s * 17 - 2, y - 5, 5)
      line(rose, x, y - 39, x + s * 17, y - 2, 2)
    }
    disk(ink, x, y - 41, 16)
    rim(b, x, y - 41, 15, peach, 2)
    rim(b, x, y - 41, 13, rose, 1, 6)
    line(rose, x - 10, y - 58, x + 10, y - 25, 2)
    star(b, x, y - 41, 4)
  }
  dais(b, place, ['#412744', '#905067', '#ffb886'])
  d(ink, 285, -16, 55, 16)
  d(rose, 287, -7, 51, 5)
  d(peach, 287, -8, 51, 2)
  disk('#1a183b', 312, -64, 61)
  for (const r of [59, 43, 25]) rim(b, 312, -64, r, '#b66e73')
  for (let j = 0; j < 5; j++) rim(b, 312, -64, 58, '#653e62', 1, 8 + 9 * j)
  for (let j = 0; j < 28; j++) {
    const a = (Math.PI * j) / 14
    d(peach, 311 + 58 * C(a), -65 + 58 * S(a), 2, 2)
  }
}
export function orbitLife(b, t, lit) {
  const { disk, ctx } = b
  for (let i = 0; i < 3; i++) {
    const r = [25, 43, 59][i],
      a = i * 2 + (lit ? 1 : 0.16) * t * (i % 2 ? -0.7 : 0.45)
    const x = 312 + r * C(a),
      y = -64 + r * S(a)
    disk(ink, x, y, 7)
    disk(['#8dc6ed', '#ed8d76', '#dc97e3'][i], x, y, 5)
    disk(cream, x - 2, y - 2, 2)
    if (lit) emit(ctx, x, y, 38, 0xe794e4)
  }
  star(b, 312, -64, lit ? 11 : 6)
  emit(ctx, 312, -64, lit ? 102 : 54, 0xffb378)
  if (lit)
    for (let i = 0; i < 6; i++) {
      const a = t * 0.48 + (i * Math.PI) / 3
      star(b, 354 + 112 * C(a), -252 + 25 * S(a), 3)
    }
}
