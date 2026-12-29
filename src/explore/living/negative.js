// The empty stretch in the film is an inverted print of the Last
// Lighthouse. Hanging it from the sea puts its balcony above the cat.
import { hull, limb, once, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { exposures } from './celluloid.js'

const { round, sin, cos } = Math
const [roof, pier, gallery, leader, marquee] = exposures
const ink = '#18142c',
  deep = '#23203e',
  edge = '#95e0dd',
  brass = '#ec9c72'
const lamp = '#ffdf9d'

function lip(b, strip) {
  const { a, z, y } = strip
  b.d(ink, a, y, z - a + 1, 9)
  b.d('#4b4366', a, y + 2, z - a + 1, 5)
  for (let x = a + 4; x <= z - 5; x += 10) b.d(ink, x, y + 4, 5, 3)
  b.d(edge, a, y, z - a + 1, 2)
}

// Render behind the animated performer. Only the bright perforated
// film edge is solid, even where the same image repeats underwater.
export function quay(b) {
  const { d, line } = b
  for (const x of [753, 802, 851, 901]) {
    d(ink, x, pier.y + 4, 6, 205 - pier.y - 4)
    d('#493556', x + 1, pier.y + 4, 2, 205 - pier.y - 4)
  }
  for (const [x, dir] of [
    [753, 1],
    [901, -1],
  ]) {
    line(ink, x, pier.y + 35, x + dir * 26, pier.y + 4, 5)
    line('#583d5d', x + 2, pier.y + 33, x + dir * 26 + 2, pier.y + 5, 2)
  }
  lip(b, pier)
}

const print = once(392, 162, (b) => {
  const { d, disk, rnd } = b
  for (let y = 0; y < 18; y++) {
    d(blend('#261b3d', '#6c6993', y / 17), 0, y, 392)
    for (let i = 0; i < 9; i++) d('#afd3eb66', rnd() * 392, y, rnd() * 17 + 4)
  }
  // A dark shoreline interrupted by the gaps in a damaged negative.
  for (let x = 0; x < 392; x++) {
    const h = round(8 + 5 * sin(x / 13) + 2 * cos(x / 3) + 3 * rnd())
    d('#342946', x, 16, 1, h)
    if (x % 9 < 5) d('#6c4960', x, 15 + h)
  }
  for (let x = 0; x < 379; x += 16 + round(13 * rnd())) {
    if (x > 48 && x < 164) continue
    const y = 18 + round(8 + 24 * rnd())
    d('#342946', x, 15, 17, y - 15)
    hull(b, '#342946', [
      [x - 3, y - 1],
      [x + 20, y - 1],
      [x + 9, y + 10],
    ])
    for (let i = 0; i < 2; i++) d(brass + 'a6', x + 4 + i * 6, y - 11, 3, 6)
  }
  const cx = round((gallery.a + gallery.z) / 2) - 521
  for (let y = 11; y < 58; y++) {
    const r = round(19 + 17 * ((58 - y) / 47) ** 2)
    const red = y < 18 || (y > 33 && y < 45)
    d(ink, cx - r - 2, y, 2 * r + 5)
    d(red ? '#943e58' : '#c5a4a0', cx - r, y, 2 * r + 1)
    d(red ? '#63344c' : '#7e657c', cx - r, y, round(r * 0.8))
    if (y % 7 === 1) d('#22193854', cx - r, y, 2 * r + 1)
  }
  disk(ink, cx, 26, 7)
  disk(brass, cx, 26, 5)
  disk(deep, cx, 26, 4)
  d(ink, cx - 25, 61, 51, 23)
  d('#6c4c67', cx - 22, 62, 45, 21)
  d('#f59167', cx - 9, 63, 18, 20)
  for (let x = -15; x <= 15; x += 10) d(ink, cx + x, 60, 2, 23)
  disk(ink, cx, 85, 28, 12)
  disk('#993d5d', cx, 85, 25, 10)
  d(ink, cx - 30, 82, 61, 6)
  d(brass, cx - 26, 87, 52, 2)
  d(ink, cx - 1, 93, 3, 9)
  disk(brass, cx, 102, 3)
})

export function projection(b, g, t) {
  if (!g.finds.has('splice')) return
  lip(b, roof)
  if (!g.finds.has(gallery.secret)) return
  b.ctx.drawImage(print(), 521, 43)
  const { d, disk } = b
  const x = (gallery.a + gallery.z) / 2
  const glow = g.finds.has(gallery.opens)
  const y = 113
  if (glow) {
    const dy = 17 * sin(t * 1.2)
    hull(b, '#ffdb8c31', [
      [x, y - 3],
      [913, y - 24 + dy],
      [913, y + 24 + dy],
      [x, y + 3],
    ])
    halo(b.ctx, x, y, 41, lamp)
  }
  disk(glow ? lamp : brass, x, y, 4, 8)
  lip(b, gallery)
  if (!glow) return
  // A strip of film has escaped the frame and caught on the curtain.
  for (const x of [457, 529]) {
    d(ink, x, 10, 4, 42)
    d('#774563', x + 1, 10, 1, 42)
    disk(brass, x + 1, 50, 3)
  }
  lip(b, leader)
  lip(b, marquee)
}

// A different scale on the roof. The cat that took up the whole screen
// is large enough to rest her head on the marquee and shelter her litter.
function kitten(b, x, y, t, k) {
  const { d, disk } = b
  const u = sin(t + k)
  const col = k ? '#4b3c63' : '#352842'
  limb(b, ink, [
    [x - 4, y - 5, 2],
    [x - 11, y - 4, 2],
    [x - 13, y - 9, 1.6],
    [x - 13 + u * 4, y - 13, 1],
  ])
  disk(ink, x, y - 7, 7, 7)
  disk(col, x - 1, y - 7, 5, 5)
  const v = y - 14 + round(u)
  disk(ink, x + 2, v, 8, 6)
  for (const side of [-1, 1]) {
    hull(b, ink, [
      [x + 2 + side * 7, v],
      [x + 2 + side * 7, v - 10],
      [x + 2, v - 3],
    ])
    d(lamp, x + 1 + side * 3, v - 1, 2, cos(t * 1.6 + k) > 0.96 ? 1 : 2)
    d(ink, x + side * 3 - 2, y - 2, 4, 2)
  }
}

function still(night) {
  return once(414, 221, (b) => {
    const { disk, d, line } = b
    const light = night ? '#b7f4ff' : lamp
    halo(b.ctx, 209, 106, 104, night ? '#8ab2eb' : '#eb7d66')
    disk(light, 209, 106, 80)
    for (let i = 0; i < 4; i++) {
      const y = 100 + i * 14
      d(night ? '#334165' : '#aa6678', 127, y, 164, 1 + (i % 2))
    }
    // Two bent ears and cheek tufts repeat the silhouette on the print.
    for (const side of [-1, 1]) {
      hull(b, ink, [
        [209 + side * 65, 166],
        [209 + side * 78, 59],
        [209 + side * 70, 61],
        [209, 123],
      ])
      hull(b, '#51334f', [
        [209 + side * 61, 123],
        [209 + side * 73, 72],
        [209 + side * 25, 108],
      ])
      for (let i = 0; i < 3; i++)
        line('#805071', 209 + side * (66 - i * 5), 89 + i * 6, 209 + side * (61 - i * 6), 103 + i * 4)
      hull(b, ink, [
        [209 + side * 56, 127],
        [209 + side * 88, 162],
        [209 + side * 73, 156],
        [209 + side * 88, 180],
        [209 + side * 41, 179],
      ])
    }
    // The shoulders recede behind the chin. The toes, not the elbows,
    // are the bottom of the silhouette against the ledge.
    for (const side of [-1, 1]) {
      disk(ink, 209 + side * 68, 183, 36, 29)
      disk(ink, 209 + side * 64, 203, 35, 18)
      for (let j = 0; j < 3; j++) {
        const x = 209 + side * (45 + 17 * j)
        disk('#302343', x, 210, 10, 9)
        disk('#554061', x + 2, 206, 4, 2)
      }
    }
    disk(ink, 209, 146, 79, 54)
    disk('#282340', 208, 164, 64, 34)
    for (const side of [-1, 1]) {
      disk('#392a4a', 209 + side * 10, 168, 16, 8)
      for (let j = 0; j < 3; j++)
        line('#745d81', 209 + side * 26, 164 + j * 4, 209 + side * (102 - j * 8), 151 + j * 15)
    }
    hull(b, brass, [
      [202, 160],
      [216, 160],
      [209, 166],
    ])
  })
}
const day = still(false),
  night = still(true)

export function rooftop(b, g, t) {
  if (!g.finds.has(marquee.secret)) return
  const x = 791
  if (g.finds.has(marquee.opens)) {
    const age = g.time - (g.foundAt[marquee.opens] ?? -2)
    const rise = g.reduced ? 1 : smooth(age / 1.6)
    // On the first landing the ears come up beyond the parapet.
    // Keep the whole silhouette behind the roof throughout the lift.
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - 210, -222, 420, 222)
    b.ctx.clip()
    b.ctx.translate(0, round((1 - rise) * 215))
    b.ctx.drawImage(g.night ? night() : day(), x - 209, -221)
    const blink = cos(t * 1.4 + 2)
    const h = round(13 * (1 - Math.max(0, blink - 0.94) / 0.06))
    for (const side of [-1, 1]) {
      const eye = x + side * 32
      if (h > 1) {
        b.disk(lamp, eye, -82, 17, h)
        b.disk(ink, eye + 3 * sin(t * 0.65), -82, 4, h)
        if (h > 6) b.d('#fff9c6', eye - 6, -86, 3, 3)
      } else b.d(brass, eye - 13, -82, 26, 2)
    }
    b.ctx.restore()
  }
  for (let i = 0; i < 2; i++) kitten(b, x - 11 + i * 21, 0, t * 1.5, i)
}
