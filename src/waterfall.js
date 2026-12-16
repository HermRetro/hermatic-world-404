import { passageKind } from './scene/entrances.js'
export { passageKind }
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink, peach } from './brush.js'
import { buildMouth, cleft, outcrop } from './passage-art.js'
import { poolLevel, runoff } from './scenery/runoff.js'

const banks = new WeakMap()
const lip = 139
const R = Math.round

// A long western shoulder continues the cavern roof. Successive beds of
// shale rise to the left of the spring and break into scree on the right.
function ridge(b) {
  const { layer, d, rnd, ground, pine, tuft, hanging, rock } = b
  const crest = [
    [-187, 85],
    [-181, 66],
    [-173, 63],
    [-172, 27],
    [-159, 11],
    [-158, -51],
    [-131, -61],
    [-116, -109],
    [-99, -117],
    [-91, -154],
    [-62, -166],
    [-56, -188],
    [-30, -193],
    [-6, -185],
    [5, -173],
    [39, -166],
    [51, -134],
    [77, -122],
    [83, -93],
    [117, -84],
    [141, -45],
    [169, -36],
    [187, -17],
  ]
  for (const [x, y, h] of [
    [-154, -32, 83],
    [-128, -56, 59],
    [-86, -141, 62],
    [-64, -144, 88],
    [-29, -183, 44],
    [51, -116, 68],
    [65, -110, 48],
    [107, -77, 59],
    [139, -35, 91],
    [156, -31, 50],
  ])
    pine(x, y, h, ink, '#393453')
  layer(crest, '#252740', '#44615b', '#8fa675')
  layer(
    [
      [-181, 71],
      [-148, -38],
      [-117, -50],
      [-107, -85],
      [-76, -94],
      [-71, -144],
      [-48, -162],
      [1, -170],
      [37, -157],
      [64, -98],
      [92, -71],
      [103, -52],
      [139, -21],
    ],
    '#151e39',
    '#343550',
  )

  // Shattered shelves have a sunlit cap, a shaded bevel and pockets of moss.
  for (const [x, y, w, h] of [
    [-128, -58, 35, 74],
    [-73, -152, 25, 58],
    [-43, -183, 31, 31],
    [-16, -166, 34, 29],
    [28, -157, 21, 40],
    [55, -122, 26, 58],
    [95, -86, 27, 41],
    [-84, -98, 41, 60],
    [-44, -129, 33, 78],
    [-21, -151, 22, 32],
    [40, -99, 28, 64],
    [82, -62, 38, 55],
    [137, -38, 30, 43],
    [-124, -19, 39, 93],
    [-77, -55, 36, 99],
    [-39, -68, 21, 87],
    [19, -89, 21, 24],
    [49, -52, 27, 49],
    [108, -34, 24, 30],
  ]) {
    const slope = rnd() * 0.49 - 0.36
    const fracture = 2 + Math.abs(x % 5)
    for (let i = -w; i < w; i++) {
      const v = R(
        y +
          i * slope +
          Math.max(0, Math.abs(i) - w * (0.5 + fracture * 0.05)) * (i < 0 ? 1.8 : 1.1) +
          Math.sin(i * 0.42),
      )
      const depth = R(h * (1 - Math.abs(i / w) ** fracture))
      if (depth < 4) continue
      const u = x + i
      d(ink, u, v, 1, depth)
      d('#242d4a', u, v, 1, depth * 0.86)
      d('#343e59', u, v, 1, depth * (0.47 - (i / w) * 0.28))
      d('#4e596b', u, v, 1, 3 + rnd() * 2)
      if (i < w * 0.44) d('#828084', u, v)
      for (let j = 10; j < depth * 0.73; j += 12) {
        const seam = R(y + i * slope + j + Math.sin(i * 0.16))
        if (seam > v + 4 && Math.sin(i * 0.21 + j) > 0.1) {
          d('#1b253f', u, seam, 1, 2)
          d('#44516b', u, seam + 2)
        }
      }
      if (Math.abs(i) < w * 0.58) {
        d('#335451', u, v - 1, 1, 3 + rnd() * 3 + Math.sin(i * 0.35) * 2)
        d('#627f5e', u, v - 2, 1, 3)
        d('#b3bb77', u, v - 2)
        if (rnd() < 0.06) tuft(u, v - 1, 3)
      }
    }
    if (h > 40 && x % 3) {
      const dx = R(w * 0.21 * (x % 3))
      hanging(x + dx, y + R(dx * slope), R(h * 0.39))
    }
  }
  for (let i = -163; i < 163; i += 9 + R(rnd() * 19)) {
    if (Math.abs(i) < 30) continue
    const w = R(8 + rnd() * 16)
    rock(i, ground(i) + 8, w, w + R(rnd() * 17))
  }
  cleft(b, '#477689')
  rock(-7, -77, 19, 18, [ink, '#243450', '#2d5164', '#477689'])
  for (let i = -23; i < 9; i++) {
    const y = -94 + R(Math.abs(i + 7) * 0.13)
    d('#35879a', i, y, 1, 4 + rnd() * 3)
    if (i % 4) d('#92dfda', i, y, 1, 2)
  }
  // The spring wells up through a sloping crack under the overhang.
  for (let i = -24; i <= 24; i++) {
    const y = -lip - 3 + R(Math.abs(i) * 0.15 - i * 0.21)
    const gap = R((1 - Math.abs(i) / 24) * (9 + 2 * Math.sin(i * 0.4)))
    d('#080e23', i, y - gap, 1, gap + 4)
    d('#4b767d', i, y + 3, 1, 2)
    if (gap > 3) {
      d('#28647e', i, y, 1, 5)
      d('#68c9cf', i, y + 1, 1, 2)
      if (i % 8 < 4) d('#c4fff3', i, y + 1)
    }
  }
}

export function buildCliff(site) {
  const depths = []
  const cliff = outcrop(site, 187, 238, (b) => {
    for (let x = -20; x < 20; x += 2) depths.push(lip + b.ground(x))
    ridge(b)
  })
  return { ...cliff, depths, height: lip + poolLevel(site) }
}

function cascade(ctx, d, site, x, y, t, near, { height }) {
  const start = y - lip
  const alpha = ctx.globalAlpha
  // Narrow as the water accelerates, then fan out over a projecting shelf.
  // Each streak and its travelling highlights follow the same arc.
  for (let i = 0; i < 20; i++) {
    const j = i - 9.5
    const edge = Math.abs(j) / 9.5
    const shift = Math.sign(j) * near * (1 - edge) * 15
    const path = (row) => {
      const spray = clamp((row - 44) / 38, 0, 1)
      const bend = clamp((row - height + 57) / 36, 0, 1)
      const spread = 1.46 - Math.min(1, row / 30) * 0.32 + spray * (2 - spray) * 1.13
      return (
        x +
        j * spread +
        shift * bend * (2 - bend) -
        Math.min(5, row * 0.11) +
        spray * 5 +
        Math.sin(row * 0.12 - t * 5 + i * 0.31) * (0.38 + edge ** 5 * 1.4)
      )
    }
    const color = i % 4 ? '#409aaf' : '#8de8e4'
    ctx.globalAlpha = alpha * (0.74 + 0.15 * Math.sin(i * 8) - edge ** 5 * 0.24)
    for (let row = 0; row < height; row += 5)
      d(color, path(row) - 1, start + row, edge > 0.88 ? 1 : row < 49 ? 2 : 3, Math.min(5, height - row))
    for (let k = 0; k < 4; k++) {
      const p = (t * 0.68 + 2 + Math.sin(19.4 * i + 7.8 * k) + k * 0.25) % 1
      const row = R(height * p * p)
      if (row < height) d('#c4fff3', path(row), start + row, 1, Math.min(2 + p * 7, height - row))
    }
  }
  ctx.globalAlpha = alpha
  for (let i = 0; i < 15; i++) {
    const p = (i * 0.61 + t * 1.9) % 1
    const u = x - 6 + (i % 2 ? 1 : -1) * (7 + p * 15)
    d('#99ece3', u, start + 45 + p * p * 24 - 6 * p, 1, 1 + p * 3)
    d(i % 3 ? '#85d9dc' : '#d2fff7', x + i * 2 - 21, start + 44 + Math.sin(i * 4 + t * 7), 3, 2)
  }
  runoff(ctx, d, site, x, y, t)
}

function door(d, x, y, open) {
  const width = Math.round(31 * Math.cos(open * 1.4))
  const left = x - 15
  for (let i = 0; i < width; i++) {
    const u = Math.round((30 * i) / width)
    const h = Math.round(32 + Math.sqrt(256 - (u - 15) ** 2))
    d(u % 6 === 0 ? '#41253a' : u % 6 === 1 ? '#ab5952' : '#743b49', left + i, y - h, 1, h - 2)
  }
  for (const v of [-31, -9]) {
    d(ink, left, y + v, width, 4)
    d('#925563', left + 1, y + v, width - 2)
    d(peach, left + 2, y + v + 1, 2, 2)
  }
  d(peach, left + width - 4, y - 20, 3, 4)
  d('#754055', x - 15, y - 3, 31, 2)
  d(peach, x - 15, y - 3, 19)
}

export function passage(ctx, d, site, x, y, t, hero, reach = 0) {
  const kind = passageKind(site)
  let bank = banks.get(site)
  if (!bank) {
    bank = kind === 'waterfall' ? buildCliff(site) : buildMouth(site, kind)
    banks.set(site, bank)
  }
  ctx.drawImage(bank.image, x + bank.left, y + bank.top)
  if (kind === 'waterfall') {
    const near = clamp((60 - Math.hypot(hero.x - site.x, hero.y - site.y)) / 36, 0, 1)
    cascade(ctx, d, site, x, y, t, near * 0.45 + reach * 0.55, bank)
  }
  if (kind === 'door') door(d, x, y, reach)
}
