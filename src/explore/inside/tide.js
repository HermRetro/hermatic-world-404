import { columns } from '../scenery/paths.js'
import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

const { sin, cos, round, sqrt, PI, abs } = Math
const width = 1240,
  height = 848
const ink = '#100f23',
  stone = '#203147',
  patina = '#3d6370'
const rail = '#99e6cf',
  brass = '#b67f55',
  gold = '#ffc979'

// The gallery rises 590 pixels through the dark nave. Climb west
// for the high window and east for the bell that lights it.
const ledges = [
  [24, 1216, 786],
  [125, 195, 736],
  [230, 306, 686],
  [342, 414, 639],
  [455, 555, 588],
  [353, 425, 537],
  [238, 308, 488],
  [24, 189, 437],
  [237, 323, 388],
  [366, 440, 342],
  [491, 559, 295],
  [600, 699, 245],
  [752, 939, 196],
  [790, 883, 738],
  [928, 1005, 689],
  [1040, 1216, 639],
]
const bell = { id: 'carillon', x: 1110, floor: 15, name: 'Ring the bell' }

// The clapper hangs at the end of the longest bronze cable.
function bronze(b, x, y, r, bright) {
  const { d, disk } = b
  const edge = bright ? rail : gold
  disk(ink, x, y - r * 0.91, r * 0.21)
  disk(bright ? patina : brass, x, y - r * 0.91, r * 0.14)
  disk(ink, x, y + r * 0.69, r * 0.24)
  disk(edge, x, y + r * 0.69, r * 0.17)
  for (let i = 0; i <= 1.45 * r; i++) {
    const v = i / r
    const w = round(r * (0.49 * sqrt(1 - Math.max(0, 1 - v * 2) ** 2) + 0.36 * (v / 1.45) ** 5))
    const row = round(y - 0.8 * r + i)
    d(ink, x - w - 1, row, w * 2 + 3)
    d(bright ? patina : '#774549', x - w, row, 2 * w)
    d(bright ? '#75bea9' : brass, x - w, row, round(w * 1.12))
    if (w > 2) d(edge, x - w + 1, row, r * 0.1)
    if ((v > 0.9 && v < 0.96) || (v > 0.5 && v < 0.55)) d(ink, x - w, row, 2 * w)
  }
  d(ink, x - r * 0.86, y + r * 0.55, r * 1.72, r * 0.16)
  d(edge, x - r * 0.8, y + r * 0.59, r * 1.6, Math.max(1, r * 0.06))
}

// Daylight never reaches the street below. The lit windows are the
// answer to the bell, spreading east to west and up the drowned houses.
const towers = [
  [73, 256, 31],
  [204, 379, 48],
  [331, 318, 33],
  [456, 499, 45],
  [602, 376, 40],
  [727, 554, 28],
  [885, 607, 46],
  [1003, 336, 32],
  [1189, 220, 53],
]
function seafloor(night) {
  const cut = woodcut(width, height, 309)
  const b = cut.b
  const { d, rnd, disk, line } = b
  for (let y = 0; y < height; y++) {
    const c = blend(night ? '#235275' : '#5db6ae', '#101b3a', 1 - (1 - y / height) ** 2)
    d(c, 0, y, width)
  }
  for (let i = 0; i < 31; i++) {
    const x = i * 42
    const y = 210 + rnd() * 341
    d('#14335344', x, y, 38, height - y)
    d('#14335344', x - 2, y - 6, 42, 5)
    if (i % 3 === 2) disk('#14335344', x + 19, y - 6, 19)
  }
  for (const [x, y, w] of towers) {
    d('#10254487', x - w, y, w * 2, height - y)
    d('#08193866', x + w / 3, y, w * 0.67, height - y)
    for (const dir of [-1, 1]) {
      const u = x + dir * (w - 3)
      d('#122442', u - 3, y - 13, 6, height - y)
      d('#1d3e57', u - 4, y - 14, 8, 5)
    }
    disk('#173453', x, y - 8, w - 4, w * 1.1)
    d('#132544', x - 2, y - w - 37, 4, 32)
    disk(patina, x, y - w - 36, 3)
    for (let i = -2; i <= 2; i++) {
      const dx = w * 0.32 * i
      line('#0d2442', x, y - w - 7, x + dx, y - 8, 2)
      for (let v = y + 10; v < height; v += 30) {
        disk('#0e1e39', x + dx, v, 3)
        d('#0e1e39', x + dx - 3, v, 7, 11)
      }
    }
    d('#10233f', x - w - 6, y - 9, 2 * w + 12, 9)
    d('#34617a', x - w - 6, y - 9, 2 * w + 12, 1)
  }
  for (let i = 0; i < 15; i++) {
    const x = i * 98
    hull(b, '#a9ffec0a', [
      [x, 0],
      [x + 24, 0],
      [x - 172, height],
      [x - 302, height],
    ])
    hull(b, '#a9ffec0c', [
      [x + 13, 0],
      [x + 16, 0],
      [x - 231, height],
      [x - 260, height],
    ])
  }
  for (let i = 0; i < width; i++) {
    const top = round(746 + 25 * cos(0.03 * i) + 21 * sin(0.012 * i) + rnd() * 6)
    d('#101b32', i, top, 1, height - top)
    if (rnd() > 0.07) continue
    const h = round(rnd() * 34) + 9
    for (let j = 0; j < h; j++) {
      const u = i + 3 * sin(0.15 * j)
      d('#123149', u, top - j, 1)
      if (j % 6 === 3) d('#16405a', u - 1, top - j, 3, 4)
    }
  }
  return cut.finish()
}

function windows(b, age, t) {
  for (const [x, y, w] of towers) {
    for (let v = y + 10; v < 678; v += 30) {
      if (age < Math.hypot(x - bell.x, v - 580) / 270) continue
      for (let j = -2; j <= 2; j++) {
        if (sin(x + v + 4 * j) < 0.57) continue
        const u = x + w * 0.32 * j
        const c = sin(v + x + t * 0.7) > 0 ? '#b1b492' : '#7b968d'
        b.d(c, u - 1, v, 3, 6)
        b.d(c, u - 2, v + 4, 5)
        if (!j) halo(b.ctx, u, v + 4, 18, gold)
      }
    }
  }
}

// A medusa's bell contracts from the rim. The pulse then travels down
// the frilled arms while their far ends trail the sideways drift.
function medusa(b, x, y, r, t) {
  const { d, ctx, disk } = b
  const pulse = sin(t * 2.3)
  const w = round(r * (0.92 + 0.1 * pulse))
  const h = round(r * (0.73 - 0.11 * pulse))
  halo(ctx, x, y, 112, '#6ad7d4')
  for (let i = -4; i <= 4; i++) {
    for (let j = 0; j < r * (1.55 + cos(3 * i) * 0.48); j++) {
      const u =
        x +
        i * w * 0.19 * (1 - 0.004 * j) +
        (0.1 + j * 0.15) * sin(2 * t - j * 0.052 + i) +
        8 * sin(j * 0.04)
      const k = sin(j * 0.21 - t * 3 + i)
      if (abs(i) === 1) d('#51a7ac', u - 2 - k * 2, y + j, 6 + 4 * k)
      d(i % 2 ? '#abede394' : '#83baca90', u, y + j)
    }
  }
  disk('#3e7d9c', x, y, w, h * 0.29)
  disk('#275275', x, y + 2, w * 0.87, h * 0.21)
  disk('#aff8d8', x, y, w * 0.39, h * 0.14)
  for (let i = -w; i <= w; i++) {
    const k = i / w
    const top = y - round(h * sqrt(1 - k * k))
    const bottom = y + round(r * 0.09 * cos(PI * k * 5))
    d('#58d1c79a', x + i, top, 1, bottom - top)
    d('#9ef7db', x + i, top, 1, 2)
    d('#b4ffe2', x + i, bottom, 1, 1 + (i % 9 === 0 ? 3 : 0))
    if (abs(k) < 0.9) d('#93ffdb43', x + i, top + 3, 1, h * 0.12)
  }
  for (const n of [-0.8, -0.4, 0, 0.4, 0.8]) {
    for (let j = 0; j < h; j++) {
      const k = j / h
      const u = x + w * n * sqrt(1 - k * k)
      d(j % 7 ? '#cdfeca5f' : '#f5fcd9', u, y - j, j % 7 ? 1 : 2)
    }
  }
  halo(ctx, x, y - 6, 45, '#e6ffe0')
  disk('#fffde1', x, y - 8, 4)
}

function water(b, t, age) {
  if (age > 0) {
    windows(b, age, t)
    // A procession climbs past the same two windows on every visit.
    for (let i = 0; i < 2; i++) {
      const u = (age + i * 18) % 36
      const y = 805 + 54 * Math.exp(-u) - u * 30 - 5 * sin(2.3 * t + i)
      if (age < i * 18 || y < -140) continue
      medusa(b, 785 + 46 * sin(t * 0.4 + i), y, 65, t + i)
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = ((t * 19 + 1270 - 16 * i) % 1380) - 65
    const y = 107 + 24 * sin(x * 0.014 + t * 0.55) + 13 * cos(8 * i) + sin(4 * t + i)
    b.disk('#17334a', x, y, 5, 2)
    const tail = x - 9 + cos(t * 5 + i)
    hull(b, '#17334a', [
      [tail, y - 2],
      [x - 2, y],
      [tail, y + 3],
    ])
    b.d('#80cab1', x + 3, y - 1)
  }
  for (let i = 0; i < 24; i++) {
    const y = 780 - ((i * 38 + t * 21) % 760)
    const x = (i % 2 ? 584 : 1049) + 9 * cos(i * 7) + 3 * sin(t + y * 0.07)
    b.disk('#91dddba1', x, y, 2)
    b.disk('#173453', x, y, 1)
  }
  for (let i = 0; i < 117; i++) {
    const x = ((i * 593) % width) + 5 * cos(i + t)
    const y = height - ((i * 97 + t * (9 + (i % 6))) % height)
    b.d('#beffef7d', x, y, i % 9 === 1 ? 2 : 1, 1)
  }
}

// The first and last panes curve into copper shoes at the waterline.
// Reflected light follows the bow of the glass behind the supports.
function glazing(b, side) {
  const { d, disk, line } = b
  const x = (u) => (side < 0 ? u : width - u)
  for (let y = 118; y < 786; y++) {
    const u = Math.max(0, (y - 642) / 144)
    const reach = round(24 + 30 * u ** 3)
    d(ink, x(side < 0 ? 0 : reach), y, reach)
    d(stone, x(side < 0 ? 4 : reach - 4), y, reach - 8)
    d('#293e50', x(side < 0 ? 6 : 12), y, 6)
    d(patina, x(reach - 5), y, 2)
    const light = x(reach + 5 + round(sin(y / 34)))
    d('#b0ffee20', light, y, 2)
    if (y % 171 < 128) d('#9fffe71f', light - side * 5, y, 4)
  }
  for (const y of [144, 365, 606, 755]) {
    const u = y > 700 ? 22 : 12
    d(ink, x(u) - u, y - 7, 2 * u, 14)
    d(patina, x(u) - u, y - 5, 2 * u, 3)
    d('#704950', x(u) - u, y + 3, 2 * u, 2)
    disk(ink, x(u), y, 11)
    disk('#714755', x(u), y, 8)
    disk(brass, x(u), y - 1, 6)
    disk(ink, x(u), y, 4)
    disk(patina, x(u), y, 2)
  }
  for (let j = 0; j < 5; j++) {
    const u = x(12 + j * 9)
    const tip = 768 - (16 + j * 8) * (1 + 0.62 * sin(j))
    line(ink, u, 786, u, tip, 2)
    for (let v = 782; v > tip; v -= 7) {
      const dir = v % 2 ? -1 : 1
      line('#28535b', u, v, u + dir * 5, v - 6, 2)
    }
  }
}

// Stone ribs visible through the glass hold the gallery. Only the warm
// brass and mint strips on the gallery fronts carry the traveller.
function masonry() {
  const cut = woodcut(width, height, 37)
  const { d, line, rnd } = cut.b
  const piers = [160, 271, 393, 520, 650, 919, 966, 1138]
  for (const x of piers) {
    const y = Math.min(
      ...ledges
        .slice(1)
        .filter(([a, z]) => a <= x && x <= z)
        .map((l) => l[2]),
    )
    d(ink, x - 8, y, 17, height - y)
    d(stone, x - 6, y, 13, height - y)
    d(patina, x - 6, y, 1, height - y)
    d('#182039', x + 2, y, 4, height - y)
    for (let j = y + 36; j < height; j += 42) d(ink, x - 7, j, 16, 2)
    d(ink, x - 10, y + 36, 21, 8)
    d(patina, x - 8, y + 37, 17, 2)
    d('#674b40', x - 8, y + 39, 17, 2)
  }
  // Buttress at the far edge of the lookout, leaving the deep window clear.
  d(ink, 827, 738, 19, 48)
  d(stone, 829, 738, 15, 48)
  for (let i = 0; i < 80; i++) {
    const h = round(70 * (1 - sqrt(1 - (i / 80) ** 2)))
    d(ink, 839 + i, 196, 1, h + 14)
    d(stone, 839 + i, 196, 1, h + 11)
  }
  for (const [a, z, y] of ledges) {
    if (y === 786) d(ink, 0, y, width, height - y)
    else if (y !== 196) {
      const center = piers.find((x) => a <= x && x <= z) ?? round((a + z) / 2)
      for (const dir of [-1, 1]) {
        const span = dir < 0 ? center - a : z - center
        for (let i = 0; i < span; i++) {
          const k = round((1 - sqrt(1 - (i / span) ** 2)) * 39)
          const x = center + (span - i) * dir
          d(ink, x, y, 1, 10 + k)
          d(stone, x, y + 7, 1, k)
        }
      }
    }
    d(ink, a, y, z - a + 1, 9)
    d(rail, a, y, z - a + 1, 2)
    d(patina, a, y + 2, z - a + 1, 4)
    for (let i = a + 7; i < z - 3; i += 14) {
      d(ink, i, y + 2, 1, 4)
      d(brass, i - 3, y + 3, 2, 1)
      d('#426172', i + 1, y + 2, 3, 4)
    }
    for (let j = 0; j < (z - a) / 31; j++) {
      const x = round(a + 6 + rnd() * (z - a - 12))
      line('#2b4b56', x, y + 7, x - 2, y + 7 + rnd() * 16)
    }
  }
  // Vertical lead cames hold the small stained-glass panel in the west window.
  for (const x of [70, 128]) {
    d(ink, x - 2, 0, 5, 437)
    d(patina, x - 1, 0, 1, 437)
  }
  glazing(cut.b, -1)
  glazing(cut.b, 1)
  for (const x of [310, 620, 930]) {
    d(ink, x - 3, 96, 7, 44)
    d(patina, x - 2, 116, 5, 24)
    d(ink, x - 6, 124, 13, 6)
    d(brass, x - 6, 125, 13)
    d(ink, x - 2, 42, 5, 82)
    cut.b.disk(ink, x, 51, 6)
    cut.b.disk(brass, x, 51, 3)
  }
  // Four copper vaults enclose the drowned skyline. The bell cable
  // and the stained-glass rods remain attached to their vaults.
  d(ink, 1108, 0, 5, 508)
  d(brass, 1110, 0, 1, 508)
  for (const x of [812, 878]) {
    d(ink, x - 1, 0, 3, 96)
    d(patina, x, 0, 1, 95)
  }
  for (let x = 0; x < width; x++) {
    const u = (x % 310) / 155 - 1
    const h = round(21 + 107 * (1 - sqrt(1 - u * u)))
    const y = Math.min(h - 18, 63)
    cut.b.ctx.clearRect(x, 0, 1, y)
    d(ink, x, y, 1, h - y + 6)
    d(stone, x, y + 2, 1, h - y - 4)
    d(x % 23 ? patina : stone, x, y + 3, 1, 2)
    d(patina, x, h - 1, 1, 3)
    d(stone, x, h + 2, 1, 4)
    d(patina, x, h + 6)
  }
  return cut.finish()
}

// A stained-glass medusa at the west turn preserves the old signal.
function roundel(b, x, y, lit) {
  const { disk, d, line } = b
  const face = lit ? rail : '#739d9f'
  for (const [r, c] of [
    [42, ink],
    [39, stone],
    [33, patina],
    [31, ink],
    [28, '#21445c'],
  ])
    disk(c, x, y, r)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    disk(brass, x + 36 * cos(a), y + 36 * sin(a), 1)
  }
  for (const n of [-1, 0, 1]) {
    line(face, x + n * 7, y - 1, x + n * 9, y + 7)
    line(face, x + n * 9, y + 7, x + n * 6, y + 16 - abs(n) * 3)
  }
  for (let i = -17; i <= 17; i++) {
    const h = round(14 * sqrt(1 - (i / 17) ** 2))
    d(face, x + i, y - 1 - h, 1, h + 1)
    d(stone, x + i, y + round(2 * cos(i * 0.52)) - 2, 1, 2)
  }
  if (lit) halo(b.ctx, x, y, 51, rail)
}

let day, night, wall
function paint(ctx, g) {
  const b = brush(ctx)
  const t = g.reduced ? 0 : g.time
  const rung = g.finds.has(bell.id)
  const age = rung ? (g.reduced ? 8 : g.time - (g.foundAt[bell.id] ?? -100)) : -1
  // Only the water behind the glass moves. Keep the fish and bubbles
  // inside the openwork, including when the whole roof is in view.
  ctx.save()
  ctx.beginPath()
  if (typeof document === 'undefined') {
    const arch = (x) => 128 - 107 * Math.sqrt(1 - ((x % 310) / 155 - 1) ** 2)
    columns(ctx, 15, width - 15, arch, 786)
    for (let i = 0; i < 15; i++) {
      const y = Math.round(arch(i))
      const h = 128 + Math.round(((786 - 128) * (i + 0.5)) / 15) - y
      ctx.rect(i, y, 1, h)
      ctx.rect(width - 1 - i, y, 1, h)
    }
  } else {
    ctx.moveTo(15, 786)
    for (let x = 155; x < width; x += 310) ctx.ellipse(x, 128, 155, 107, 0, PI, 2 * PI)
    ctx.lineTo(width - 15, 786)
  }
  ctx.clip()
  ctx.drawImage(g.night ? (night ??= seafloor(true)) : (day ??= seafloor(false)), 0, 0)
  water(b, t, age)
  // Fry released under the street swim up the east side of the nave.
  if (g.finds.has('lamp-nursery')) {
    for (let i = 0; i < 3; i++) {
      const y = 846 - ((t * 21 + 211 * i + 112) % 989) - 5 * sin(t * 2 + i)
      medusa(b, 683 + 30 * sin(t * 0.28 + i), y, 18 + i * 2, t + i)
    }
  }
  if (rung && age < 2.2) {
    // A pulse passes through the water. The glass settles as the lights reach the quay.
    for (let i = 0; i < 3; i++) {
      const u = (age - i * 0.32) / 1.45
      if (u <= 0 || u >= 1) continue
      ctx.globalAlpha = (1 - u) * 0.59
      for (let j = 0; j < 460; j++) {
        const angle = (j * PI) / 230
        const r = u * 236
        b.d(rail, bell.x + r * cos(angle), 557 + r * sin(angle))
      }
    }
    ctx.globalAlpha = 1
  }
  ctx.restore()
  ctx.drawImage((wall ??= masonry()), 0, 0)
  roundel(b, 99, 343, age > 3.9)
  roundel(b, 845, 101, age > 2.4)
  if (age > 2.4) {
    // The constellation around the second jelly only appears after
    // the pulse has climbed the glass. It stays on the return walk.
    for (let i = 0; i < 11; i++) {
      const a = (i * PI) / 7 - 2.28
      const r = 54 + 5 * sin(7 * i)
      const x = round(845 + r * sin(a))
      const y = round(101 - r * cos(a))
      const w = 1 + round(0.5 + 0.5 * sin(i + t))
      halo(ctx, x, y, 11, rail)
      b.d(rail, x - w, y, 2 * w + 1)
      b.d(rail, x, y - w, 1, 2 * w + 1)
    }
  }
  const swing = age > 0 && age < 5 ? sin(8 * age) * Math.exp(-age) * 23 : 0
  b.line(ink, bell.x - 2, 506, bell.x + swing - 2, 526, 5)
  b.line(brass, bell.x, 506, bell.x + swing, 526)
  bronze(b, bell.x + swing, 557, 34, rung)
  if (!rung) halo(ctx, bell.x, 575, 52, gold)
}

export default {
  id: 'tide',
  site: 'drowned',
  name: 'The Bell House',
  width,
  height,
  ledges,
  entries: ['tide-arch', 'tide-lock'],
  finds: [bell],
  paint,
}
