import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { hull, limb, once, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { projection, quay, rooftop } from '../living/negative.js'

const { cos, sin, floor, round, PI } = Math
const width = 1280,
  height = 544
const dark = '#100f23',
  metal = '#33274a',
  rim = '#795279'
const silver = '#95e0dd',
  gold = '#ffe09f'

// Both reels feed the splicing bench. A missed jump on either side
// drops to the inspection strip, with a way back up over the nearer drum.
// prettier-ignore
const ledges = [
  [24,1256,489],
  [215,323,439], [375,465,389], [518,637,339], [376,463,289],
  [510,875,239],
  [921,1011,189], [1065,1256,139],
  [1070,1160,439], [932,1017,389], [791,877,339], [917,995,289],
]
const bench = { id: 'splice', x: 715, floor: 5, name: 'Splice film' }

function ears(b, x, y, light, blink) {
  for (const side of [-1, 1]) {
    hull(b, light, [
      [x + side * 6, y - 6],
      [x + side * 5, y - 11],
      [x + side * 2, y - 7],
    ])
    b.d(light, x + 3 * side - 1, y - 5, 3, blink ? 1 : 2)
  }
}

// The old skyline continues behind a missing piece of the negative.
// There is just enough roof on either side of the water for a leap.
function skyline(night) {
  return once(392, 162, (b) => {
    const { d, disk, rnd } = b
    const dawn = night ? '#81b9cd' : '#f8a68c',
      dusk = night ? '#192856' : '#4a3866'
    const light = night ? '#c2fcff' : gold
    for (let y = 0; y < 130; y++) d(blend(dusk, dawn, y / 130), 0, y, 392)
    for (let i = 0; i < 90; i++) d(light + '78', 392 * rnd(), 85 * rnd())
    disk(light, 209, 65, 44)
    halo(b.ctx, 209, 65, 90, light)
    for (let n = 0; n < 2; n++) {
      const tone = n ? '#403765' : '#775579'
      for (let x = -14; x < 392;) {
        const roof = 93 + 18 * n + sin(x / 31) * 9 + rnd() * 21
        const w = 16 + rnd() * 15
        d(tone, x, roof, w, 43)
        if (rnd() > 0.5)
          hull(b, tone, [
            [x, roof + 1],
            [x + w / 2, roof - 17],
            [x + w, roof + 1],
          ])
        d(tone, x + 6, roof - 13, 4, 14)
        for (let j = 0; j < 3; j++) if (rnd() > 0.5) d(light + '85', x + 3 + j * 4, roof + 5, 2, 3)
        x += w - 1
      }
    }
    d('#463569', 0, 134, 392, 28)
    for (let i = 0; i < 67; i++) d(light + '40', 170 + rnd() * 60, 134 + rnd() * 28, 2 + rnd() * 10)
    for (const [x, w] of [
      [0, 169],
      [235, 157],
    ]) {
      d('#231e40', x, 138, w, 24)
      d('#32254b', x, 138, w, 4)
      for (let u = x + 6; u < x + w - 3; u += 10) d('#4a3258', u, 139, 6)
    }
  })
}
const sunset = skyline(false),
  moonlight = skyline(true)

// Keep the feet planted through the support half of each stride. During
// the jump the hind legs trail and the front paws reach for the next roof.
function cat(b, t, raised) {
  const black = '#18142c'
  const jump = Math.max(0, Math.min(1, (t - 5.6) / 1.6))
  const arc = 4 * jump * (1 - jump)
  const crouch = 11 * (smooth((t - 5) / 0.6) - smooth((t - 5.6) / 0.45))
  const stride = Math.min(194, t * 48) + Math.max(0, t - 7.2) * 48
  const x = -61 + stride + jump * 145
  const y = 137 - 59 * arc - (raised ? 41 * jump : 0)
  const back = y - 25 + crouch
  const reach = 33 * arc
  const tail = []
  for (let i = 0; i <= 14; i++) {
    const u = i / 14
    const curl = sin(u * PI * 0.8)
    tail.push([
      x - 20 - u * 39 + u ** 4 * 13 - 20 * u * arc,
      back - 4 - 34 * curl * (1 - arc * 0.89) + 6 * u * sin(t * 2.6 - u * 4) + arc * 4 * u,
      3.4 - 0.8 * u,
    ])
  }
  limb(b, black, tail)
  for (const side of [-1, 1]) {
    for (const offset of [0, 0.5]) {
      const phase = (stride / 42 + offset + side * 0.09) % 1
      const lift = phase < 0.5 ? 0 : sin(2 * PI * (phase - 0.5))
      const paw =
        x +
        side * (20 + reach) +
        (phase < 0.5 ? 0.25 - phase : smooth((phase - 0.5) * 2) + 0.25 - phase) * 42 * (1 - arc)
      const ankle = y - 2 - lift * 7 - arc * 17
      limb(b, offset ? black : '#30203d', [
        [x + side * 18, back, 6],
        [paw - side * 6, back + 10, 4],
        [paw, ankle, 2],
        [paw + 4, ankle, 2],
      ])
    }
  }
  b.disk(black, x, back, 26, 10)
  b.disk(black, x - 18, back, 11, 12)
  const head = x + 28 + 7 * arc,
    top = back - 11 + (4 * crouch) / 11
  b.disk(black, head - 6, top + 6, 10, 10)
  b.disk(black, head, top, 13, 11)
  for (const side of [-1, 1]) {
    hull(b, black, [
      [head + side * 11, top - 2],
      [head + side * 12, top - 20],
      [head + side * 2, top - 9],
    ])
    const blink = t > 4.5 && t < 4.8
    const eye = head + 2 + side * 5
    b.d(gold, eye, top - 2, 4, blink ? 1 : 3)
    if (!blink) b.d(black, eye + (jump === 1 ? 1 : 2), top - 2, 1, 3)
    b.line('#48324c', head + side * 9, top - 8, head + side * 10, top - 14, 2)
    b.line(black, head + side * 8, top + 3, head + side * 18, top + 1)
    b.line(black, head + side * 9, top + 4, head + side * 17, top + 6)
  }
}

let cell
function picture(ctx, g, age) {
  cell ??= canvas(392, 162)
  const screen = cell.getContext('2d')
  screen.drawImage(g.night ? moonlight() : sunset(), 0, 0)
  const b = brush(screen)
  // The cat is stuck on the last exposed frame before a gap. Repairing
  // the print draws the damaged strip back through the gate, then the
  // first thing the cat does is jump across the breach.
  const open = smooth(age / 0.83)
  if (open < 1) {
    screen.globalAlpha = 1 - open
    b.d('#221932ac', 0, 0, 392, 162)
    screen.globalAlpha = 1
    const rise = round(open * 162)
    b.d(dark, 176, -rise, 36, 162)
    for (let y = -rise; y < 162 - rise; y += 12) {
      b.d(rim, 180, y, 5, 6)
      b.d(rim, 203, y, 5, 6)
    }
  }
  const raised = g.finds.has('held-print')
  if (raised) {
    screen.save()
    screen.translate(-521, -43)
    quay(b)
    screen.restore()
  }
  // With the print upside down the far parapet keeps her silhouette
  // clear of the lens in reduced motion.
  const pose = g.reduced && raised ? 8.1 : floor(((Math.max(0, age) + 4) % 11.8) * 12) / 12
  cat(b, pose, raised)
  ctx.drawImage(cell, 521, 43)
}

function reel(b, x, y, r, t) {
  const { disk } = b
  disk(dark, x, y, r)
  disk('#61415c', x, y, r - 3)
  disk(metal, x, y, r - 6)
  for (let i = 0; i < 6; i++) {
    const a = t + (i * PI) / 3
    const u = x + cos(a) * r * 0.6,
      v = y + sin(a) * r * 0.6
    const w = round(r * 0.2)
    disk('#68405e', u, v + 2, w)
    disk(dark, u, v, w)
  }
  disk(dark, x, y, r / 4)
  disk('#934d5a', x, y, r / 6)
  disk('#ca7d6a', x, y, 2)
}

// The light edges are the walkable lips of the actual film guides.
function guide(b, ledge) {
  const [left, right, y] = ledge
  const w = right - left
  b.d(dark, left, y, w, 12)
  b.d('#4c466f', left + 1, y + 1, w - 2, 8)
  b.d('#375065', left + 1, y + 1, w - 2, 3)
  b.d(silver, left, y, w, 2)
  for (let i = left + 5; i < right - 5; i += 9) b.d(dark, i, y + 5, 5, 3)
}

// High windows admit just the last of the light through dusty glass.
function windowLight(b, x, y, r) {
  const { d, disk, line } = b
  const foot = y + 112
  function arch(color, radius) {
    disk(color, x, y, radius)
    d(color, x - radius, y, 2 * radius + 1, 112)
  }
  arch(dark, r + 8)
  arch('#674060', r + 5)
  arch(dark, r + 3)
  arch('#613753', r)
  for (let j = 0; j < 112; j++) {
    const u = j / 112
    d(blend('#623953', '#b05d64', u), x - r, y + j, r * 2 + 1)
  }
  for (let i = -2; i <= 2; i++) {
    const a = (i * PI) / 5
    line(metal, x, y, x + r * sin(a), y - r * cos(a), 3)
    d(metal, x + round(r * sin(a)) - 1, y, 3, 112)
  }
  d(metal, x - r, y, 2 * r, 4)
  d(metal, x - r, foot - 39, 2 * r, 2)
  d(dark, x - r - 7, foot, r * 2 + 15, 6)
  halo(b.ctx, x, foot - 18, 82, '#ffa667')
  hull(b, '#ffac7914', [
    [x - r, y],
    [x + r, y],
    [x + r - 107, 489],
    [x - r - 150, 489],
  ])
}

const booth = once(width, height, (b) => {
  const { d, line } = b
  d(dark, 0, 0, width, height)
  d('#251932', 24, 22, 1232, 467)
  for (let i = 0; i < 44; i++) d(blend('#221830', '#462744', i / 44), 24, 25 + 10 * i, 1232, 10)
  for (let x = 42; x < width; x += 98) {
    d('#231834', x, 24, 16, 460)
    d('#362042', x + 2, 24, 5, 460)
    if (x + 85 < 1256) line('#231834', x, 108, x + 80, 24, 5)
  }
  windowLight(b, 292, 174, 44)
  windowLight(b, 1146, 170, 50)
  for (const x of [42, 1175]) {
    d('#6b364e', x, 24, 63, 168)
    for (let i = 0; i < 6; i++) {
      d('#462343', x + i * 11, 24, 9, 169)
      b.disk('#462343', x + i * 11 + 4, 193, 4, 10)
    }
    d('#904f5d', x - 2, 31, 68, 5)
  }
  for (const [x, y] of [
    [192, 246],
    [389, 137],
    [1056, 274],
    [711, 329],
  ]) {
    d(dark, x - 1, 22, 3, y - 22)
    b.disk(dark, x, y, 11, 6)
    d('#d58d72', x - 6, y + 4, 13, 4)
    hull(b, '#ff916c0f', [
      [x - 8, y + 6],
      [x + 7, y + 6],
      [x + 67, 489],
      [x - 66, 489],
    ])
    halo(b.ctx, x, y + 7, 65, '#e66555')
  }
  for (const [left, right, y] of ledges.slice(1)) {
    for (const [x, side] of [
      [left + 14, 1],
      [right - 18, -1],
    ]) {
      line(dark, x, y + 38, x + side * 26, y + 7, 4)
      d(dark, x - 3, y + 7, 10, 489 - y - 7)
      d('#4a2a46', x - 1, y + 7, 3, 489 - y - 7)
    }
  }
  d(dark, 503, 28, 427, 193)
  d('#74425e', 510, 35, 410, 177)
  d('#181529', 513, 38, 404, 171)
  for (let i = 0; i < 6; i++) {
    const w = i * 4
    d('#592638', 489 + w, 25, 8, 190)
    d('#8b4055', 491 + w, 25, 4, 190)
    d('#592638', 915 + w, 25, 8, 190)
    d('#8b4055', 917 + w, 25, 4, 190)
  }
  d('#331b32', 485, 18, 466, 16)
  d('#a54c5b', 488, 29, 459, 3)
  for (const x of [272, 575, 830, 1112]) {
    d(dark, x - 8, 380, 17, 109)
    d('#61344b', x - 5, 380, 4, 109)
    d(dark, x - 16, 472, 33, 17)
    d('#61344b', x - 14, 473, 28, 2)
  }
  for (const x of [399, 960]) {
    d(metal, x, 22, 11, 467)
    for (let v = 22; v < 489; v += 11) d('#543253', x + 3, v, 5, 5)
  }
  // A stepped marquee over the screen. Both wings retreat into the
  // picture house above the open track, with daylight below the eaves.
  for (let x = 0; x < width; x++) {
    const edge = Math.min(x, width - x - 1)
    const y = edge < 26 ? 104 : edge < 66 ? 59 : edge < 97 ? 43 : edge < 139 ? 26 : edge < 266 ? 15 : 0
    b.ctx.clearRect(x, 0, 1, y)
    d(dark, x, y, 1, 15)
    d('#64344e', x, y + 2, 1, 4)
    d('#9a515d', x, y + 2)
    d('#40213b', x, y + 9, 1, 5)
    if (x % 14 < 3) d('#c57661', x, y + 10, 1, 2)
  }
  for (const x of [27, width - 44]) {
    d(dark, x - 3, 68, 23, 421)
    d('#663247', x, 75, 17, 394)
    d('#8e4253', x + 3, 77, 2, 390)
    d(metal, x + 11, 76, 3, 390)
    for (const y of [101, 305, 444]) {
      d(dark, x - 5, y, 27, 9)
      d('#824059', x - 3, y + 1, 23, 3)
    }
    b.disk(dark, x + 8, 306, 14)
    b.disk('#90465c', x + 8, 306, 10)
  }
  for (let y = 117; y < 489; y++) {
    const side = Math.min(24, Math.floor((y - 117) / 2), Math.floor((489 - y) / 3))
    b.ctx.clearRect(0, y, side, 1)
    b.ctx.clearRect(width - side, y, side, 1)
  }
})

function paint(ctx, g) {
  const b = brush(ctx)
  const t = g.reduced ? 0 : g.time
  const restored = g.finds.has(bench.id)
  const age = !restored ? -1 : g.reduced ? 2.4 : t - (g.foundAt[bench.id] ?? -11.8)
  const roll = restored ? age : 0
  ctx.drawImage(booth(), 0, 0)
  picture(ctx, g, age)
  projection(b, g, t)
  rooftop(b, g, t)
  // Feed the proof strip between the bottom reels, above the road.
  // Its tiny missing cat reappears when the film is spliced.
  b.d(dark, 266, 381, 845, 46)
  for (let x = 263 + ((roll * 26) % 72); x < 1050; x += 72) {
    b.d('#422744', x, 388, 64, 32)
    b.disk('#844860', x + 29, 403, 13)
    b.d(metal, x, 412, 64, 8)
    for (let j = 0; j < 6; j++) for (const y of [384, 422]) b.d('#674260', x + j * 12, y, 6, 3)
    if (restored) ears(b, x + 28, 413, '#e8ae7c', false)
    if (g.finds.has('rooftop-family')) {
      ears(b, x + 11, 417, '#e8ae7c', true)
      ears(b, x + 45, 417, '#e8ae7c', true)
    }
  }
  for (const [x, y, r] of [
    [272, 382, 51],
    [575, 404, 61],
    [830, 397, 56],
    [1112, 374, 60],
  ])
    reel(b, x, y, r, (roll * 26) / r)
  for (const ledge of ledges.slice(1)) guide(b, ledge)
  // A pair of small faces replaces the dark medallions on the way back.
  if (restored)
    for (const u of [35, width - 36]) {
      b.disk(dark, u, 306, 9)
      ears(b, u, 311, '#f6b364', sin(t * 2) > 0.97)
      halo(ctx, u, 306, 22, '#f17e6b')
    }
  const { x } = bench
  const y = ledges[bench.floor][2]
  b.d(dark, x - 22, y - 16, 45, 16)
  b.d('#7d4251', x - 21, y - 14, 43, 4)
  b.d('#864252', x - 22, y - 6, 45, 6)
  b.line(dark, x - 15, y - 17, x + 14, y - (restored ? 17 : 33), 4)
  b.line('#ce815f', x - 14, y - 17, x + 15, y - (restored ? 17 : 33), 2)
  b.disk(gold, x - 14, y - 16, 2)
  const knob = y - (restored ? 16 : 32)
  b.disk(dark, x + 16, knob, 6)
  b.disk(restored ? silver : gold, x + 16, knob, 4)
  if (!restored) halo(ctx, x + 16, knob, 24, gold)
  for (let i = 0; i < 55; i++)
    b.d('#ffc18b77', 70 + b.rnd() * 1140 + sin(i + t) * 4, 65 + ((b.rnd() * 390 + t * 4) % 390))
}

export default {
  id: 'cinema',
  site: 'frames',
  name: 'The Silver Screen',
  width,
  height,
  ledges,
  entries: ['ticket', 'booth'],
  finds: [bench],
  paint,
}
