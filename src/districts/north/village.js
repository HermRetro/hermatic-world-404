import { emit } from '../../lighting/lights.js'
import { ink, peach, rose, plum, cream } from '../../brush.js'
import {
  beam,
  brass,
  blue,
  ice,
  mint,
  eaves,
  lodge,
  flue,
  gable,
  plinth,
  sill,
  steam,
  windowPane,
} from './buildings.js'
import { neighbor, bird, ewe } from './residents.js'
import { sites } from '../north-sites.js'

function raceCard({ d }, x, y, sealed = false) {
  d(ink, x - 11, y - 7, 23, 15)
  d(peach, x - 10, y - 6, 21, 13)
  d(cream, x - 10, y - 6, 21, 10)
  for (const s of [-1, 1]) {
    d(rose, x + s * 8, y - 5, 1, 10)
    d(rose, x + s * 6, y - 4, 1, 8)
  }
  if (sealed) {
    d('#c23445', x - 2, y - 1, 5, 5)
    d(peach, x - 1, y, 2)
  }
}

export function raceOffice(b, f, x, y) {
  const { d, line } = b
  if (f.layer === 'land') {
    flue(b, x - 28, y - 122)
    lodge(b, f, x, y - 14, 39, 2, '#aa5351', '#b84c54')
    gable(b, x, y - 97, 29, 29, '#76384e')
    raceCard(b, x, y - 108, true)
    d(ink, x - 28, y - 49, 57, 28)
    for (let i = 0; i < 5; i++) {
      const u = x - 26 + i * 11
      d('#55314b', u, y - 47, 9, 24)
      d(rose, u, y - 37, 9, 2)
      d(i % 2 ? cream : peach, u + 1, y - 43 + (i % 3), 7, 4)
      d('#d48356', u + 2, y - 32, 5, 3)
    }
    sill(d, x, y - 21, 34)
    for (const s of [-1, 1]) {
      const u = x + s * 31
      line(ink, u, y - 62, u + s * 8, y - 42, 3)
      d(brass, u + s * 8, y - 44, 4, 13)
    }
    for (let j = -34; j < 35; j++) {
      const i = Math.floor((j + 34) / 8)
      d(i % 2 ? '#d75b54' : cream, x + j, y - 57, 1, 10 + Math.sin(((j + 34) % 8) * 0.43) * 4)
    }
    return
  }
  if (f.night) emit(b.ctx, x, y - 69, 76, undefined, 0.6)
  const entered = f.done('north-race')
  steam(b, x - 28, y - 124, f.t)
  neighbor(b, f, 'pip', x - 14, 1, entered)
  if (!entered) raceCard(b, x + 15, y - 29)
  else bird(b, x + 22, y - 23, f.t)
  if (f.hour >= 6 && f.hour < 14) bird(b, x + 8, y - 123, f.t)
}

export function seal(b, f, x, y) {
  const { d, disk } = b
  if (f.layer === 'land') {
    plinth(b, x, y - 18, 27)
    for (const s of [-1, 1]) beam(b, x + s * 23, y - 65, 51)
    eaves(b, x, y - 67, 34, 14)
    d(ink, x - 3, y - 62, 7, 22)
    d(brass, x - 1, y - 62, 3, 22)
    d(ink, x - 9, y - 43, 19, 6)
    d(peach, x - 8, y - 42, 17, 2)
    disk(ink, x, y - 68, 9)
    disk('#c44146', x, y - 68, 7)
    for (let j = -4; j <= 4; j++) {
      d(cream, x + j, y - 68 + j)
      d(cream, x + j, y - 68 - j)
      d(cream, x, y - 68 + j)
    }
    return
  }
  const sealed = f.done('north-press')
  if (!f.done('north-loft')) raceCard(b, x, y - 28, sealed)
  if (sealed) {
    d(ink, x - 25, y - 59, 3, 25)
    d('#eb534b', x - 22, y - 59, 12, 9)
    d(cream, x - 21, y - 58, 6, 2)
  }
}

export function loft(b, f, x, y) {
  const { d, disk } = b
  if (f.layer === 'land') {
    lodge(b, f, x, y - 43, 25, 1, '#854454', '#b04443')
    gable(b, x, y - 85, 28, 38, '#7b3d50')
    disk(ink, x, y - 98, 7)
    for (const i of [-1, 0, 1]) {
      const u = x + i * 15
      d(ink, u - 5, y - 68, 11, 24)
      disk(ink, u, y - 68, 5)
      d(rose, u - 6, y - 57, 13, 2)
    }
    sill(d, x, y - 43, 33)
    return
  }
  const sent = f.done('north-loft')
  for (let i = -1; i <= 1; i++) {
    const phase = (f.t * 0.34 + i * 0.18 + 1) % 1
    const flying = sent && phase < 0.85
    const a = (phase * 2 * Math.PI) / 0.85
    bird(
      b,
      x + i * 17 + (flying ? Math.sin(a) * 60 : 0),
      y - 45 - (flying ? Math.sin((phase * Math.PI) / 0.85) * 119 : 0),
      f.t + i,
      flying,
    )
  }
  if (sent) raceCard(b, x, y - 98, true)
}

const nursery = sites.find((s) => s.id === 'north-saffron').x
const springWater = '#37cadd'

// The same ripples travel down the flume and under the pots.
function current(d, t, x, y, width) {
  d(springWater, x, y, width, 3)
  d(mint, x, y, width)
  const shift = Math.floor(t * 27) % 14
  const first = Math.floor((x - shift) / 14) * 14 + shift
  for (let u = first; u < x + width; u += 14) {
    const left = Math.max(x, u)
    const right = Math.min(x + width, u + 4)
    if (right > left) d(ice, left, y + 1, right - left)
  }
}

// The spout sits above the planting bench even though the path dips between them.
function flume(b, f, x, y) {
  const { d } = b
  const end = nursery - 37
  const outlet = f.ground(nursery) - 21
  const level = (u) => Math.round(y + ((u - x) * (outlet - y)) / (end - x))
  if (f.layer === 'land') {
    const support = Math.round((x + end) / 2)
    const v = level(support)
    beam(b, support, v + 4, f.ground(support) - v)
    for (const side of [-1, 1]) {
      const a = support + side * 13
      b.line(ink, support - 1, v + 19, a - 1, level(a) + 5, 4)
      b.line(rose, support, v + 18, a, level(a) + 5, 2)
    }
    for (let u = x; u <= end; u++) {
      const top = level(u)
      d(ink, u, top - 2, 1, 10)
      d('#753f50', u, top + 3, 1, 4)
      d(brass, u, top + 3, 1, 2)
      d(peach, u, top - 1)
      d(blue, u, top, 1, 3)
      d(ice, u, top)
    }
    for (const u of [x, support, end - 2]) {
      d(ink, u - 2, level(u) + 3, 5, 6)
      d(blue, u - 1, level(u) + 3, 3, 4)
      d(ice, u, level(u) + 4)
    }
    return
  }
  if (!f.done('north-pump')) {
    for (const u of [x + 6, end - 11, end - 8]) d(ice, u, level(u) + 5, 2, (u % 7) + 3)
    return
  }
  for (let start = x; start <= end;) {
    const v = level(start)
    let next = start + 1
    while (next <= end && level(next) === v) next++
    current(d, f.t, start, v, next - start)
    start = next
  }
}

export function spring(b, f, x, y) {
  const { d, disk, line } = b
  if (f.layer === 'land') {
    plinth(b, x, y - 17, 33)
    for (const s of [-1, 1]) beam(b, x + s * 27, y - 79, 65)
    gable(b, x, y - 80, 38, 28, '#386070')
    d(ink, x - 22, y - 75, 13, 55)
    d(brass, x - 20, y - 75, 8, 55)
    d(peach, x - 19, y - 75, 2, 55)
    d(ink, x - 15, y - 67, 36, 10)
    d(brass, x - 15, y - 66, 35, 7)
    d(peach, x - 15, y - 65, 35, 2)
    d(ink, x + 9, y - 60, 13, 8)
    d(brass, x + 10, y - 61, 10, 7)
    for (let i = 0; i < 4; i++) {
      const u = x - 36 + i * 6
      d(blue, u, y - 80, 3, 10 + i * 2)
      d(ice, u, y - 80, 1, 13 + i * 2)
    }
  }
  flume(b, f, x + 6, y - 40)
  if (f.layer === 'land') return
  const active = f.done('north-pump')
  if (active) {
    d(springWater, x + 12, y - 52, 7, 13)
    for (let i = 0; i < 6; i++) d(ice, x + 12 + i, y - 52 + ((i * 11 + f.t * 31) % 10), 1, 3)
    steam(b, x + 15, y - 42, f.t, true)
    disk(mint, x + 15, y - 40, 8, 1)
  } else {
    for (let i = 0; i < 8; i++) d(i % 3 ? blue : ice, x + 11 + i, y - 52, 1, 5 + ((i * 7) % 9))
  }
  disk(ink, x - 15, y - 51, 12)
  disk(active ? mint : '#c35b52', x - 15, y - 51, 10)
  disk(plum, x - 15, y - 51, 8)
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + (active ? f.t : 0)
    line(peach, x - 15, y - 51, x - 15 + Math.sin(a) * 9, y - 51 + Math.cos(a) * 9, 2)
  }
}

export function glasshouse(b, f, x, y) {
  const { d, disk, line } = b
  if (f.layer === 'land') {
    plinth(b, x, y - 16, 36)
    for (let i = -37; i <= 37; i++) {
      const h = Math.round(59 + 36 * Math.sqrt(1 - (i / 37) ** 2))
      d(ink, x + i, y - h - 3, 1, h - 17)
      if (Math.abs(i) > 35) continue
      d(f.night ? '#244863' : '#477691', x + i, y - h, 1, h - 18)
      d(f.night ? '#2c6875' : '#68a89f', x + i, y - h, 1, 14)
      d(ice, x + i, y - h - 2, 1, 3)
      if (i % 15 === 0 || i % 15 === 1) d(plum, x + i, y - h, 1, h - 18)
    }
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 15
      line('#dcedff80', u + 2, y - 51, u + 6, y - 56, 2)
      line('#dcedff80', u + 2, y - 46, u + 6, y - 50)
      d(ink, u - 6, y - 31, 13, 11)
      d('#b35b51', u - 5, y - 30, 10, 9)
      d(peach, u - 6, y - 30, 12, 2)
    }
    for (const a of [19, 65]) sill(d, x, y - a, 37)
    return
  }
  const watered = f.done('north-pump'),
    picked = f.done('north-saffron')
  if (watered) current(d, f.t, x - 37, y - 21, 70)
  for (let j = -2; j <= 2; j++) {
    const u = x + j * 15,
      h = watered ? 17 + (j % 2) * 4 : 7
    d('#184a55', u, y - 31 - h, 2, h)
    for (let i = 0; i < 4; i++) {
      const v = y - 33 - (i * h) / 4
      disk(watered ? mint : '#729a8f', u + (i % 2 ? 3 : -3), v, 3, 2)
      d(ice, u + (i % 2 ? 2 : -4), v - 1, 2)
    }
    if (watered && !picked) {
      disk('#da85d6', u, y - 32 - h, 3)
      d(peach, u, y - 35 - h, 1, 4)
    }
  }
  if (f.hour < 10 || f.hour >= 16) neighbor(b, f, 'gardener', x - 24, 1, picked)
}

export function tea(b, f, x, y) {
  const { d, line, disk } = b
  if (f.layer === 'land') {
    flue(b, x - 25, y - 113)
    lodge(b, f, x, y - 12, 37, 2, '#467678', '#35566a')
    windowPane(b, x, y - 27, f.night, 16)
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 14
      d('#7ab7a6', u - 6, y - 54, 13, 14)
      d(mint, u - 6, y - 43, 13, 2)
      d(cream, u - 1, y - 50, 3, 4)
    }
    return
  }
  if (f.night) emit(b.ctx, x, y - 47, 67, undefined, 0.7)
  const brewed = f.done('north-tea')
  neighbor(b, f, 'suri', x + 13, -1, brewed)
  if (f.hour > 5 && f.hour < 21) steam(b, x - 25, y - 115, f.t)
  const v = y - 24
  sill(d, x - 15, v, 22)
  for (const a of [-33, 1]) d(ink, x + a, v + 4, 4, f.ground(x + a) - v - 4)
  disk(ink, x - 16, v - 8, 8)
  line(ink, x - 18, v - 7, x - 29, v - 13, 3)
  disk('#568ca2', x - 16, v - 9, 6)
  d(cream, x - 19, v - 12, 3, 3)
  if (brewed) {
    for (const a of [-34, -3]) {
      d(cream, x + a - 3, v - 8, 7, 6)
      d(rose, x + a - 3, v - 7, 7, 2)
      steam(b, x + a, v - 9, f.t + a + 34, true)
    }
    steam(b, x - 28, v - 14, f.t, true)
  }
}

export function fold(b, f, x, y) {
  if (f.layer === 'land') {
    const rack = x - 22
    for (const side of [-1, 1]) beam(b, rack + side * 26, y - 65, 72)
    eaves(b, rack, y - 65, 31, 19, '#a65c57')
    b.d('#482638', rack - 23, y - 61, 47, 23)
    for (let i = 0; i < 15; i++)
      b.d(i % 2 ? peach : brass, rack - 22 + i * 3, y - 54 + (i % 4), 3, 14 - (i % 4))
    sill(b.d, rack, y - 39, 28)
    return
  }
  const brushed = f.done('north-fleece')
  ewe(b, f, x - 19, brushed)
  if (f.hour < 9 || f.hour >= 17) ewe(b, f, x + 33, false)
}

export function wheel(b, f, x, y) {
  const { d, line, disk } = b
  if (f.layer === 'land') {
    lodge(b, f, x, y - 8, 35, 2, '#87546b', '#673759')
    gable(b, x, y - 90, 32, 38, '#ad5661')
    windowPane(b, x, y - 96, f.night, 5, 8)
    for (let i = 0; i < 5; i++) {
      d(ink, x + 16, y - 24 - i * 6, 16, 7)
      d(i % 2 ? cream : '#ce524e', x + 17, y - 23 - i * 6, 14, 4)
    }
    return
  }
  if (f.night) emit(b.ctx, x, y - 68, 58, undefined, 0.5)
  const spun = f.done('north-yarn')
  if (f.hour > 6 && f.hour < 19) neighbor(b, f, 'spinner', x - 32, 1, spun)
  const u = x - 3,
    v = y - 31
  for (const s of [-1, 1]) line(ink, u, v, u + 14 * s, f.ground(u + 14 * s) - 3, 4)
  disk(ink, u, v, 20)
  disk(rose, u, v, 18)
  disk(plum, u, v, 15)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + (spun ? f.t * 2 : 0)
    line(peach, u, v, u + Math.sin(a) * 17, v + Math.cos(a) * 17, 2)
  }
  disk(ink, u, v, 4)
  if (spun) {
    line('#ff6461', u, v, u + 24, v - 13, 2)
    disk('#ec5d60', u + 25, v - 13, 7)
    d(cream, u + 21, v - 17, 6)
  }
}
