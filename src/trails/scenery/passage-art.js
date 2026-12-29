import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { sampleFooting, trimFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from '../atlas.js'
import { brush, ink, peach, plum } from '../../art/brush.js'

const R = Math.round
const dark = '#080e23'

// Cross sections are relative to the threshold. Extend each layer all the way
// through the bank, then cut the entire outcrop to the walking surface once.
export function outcrop(site, radius, height, paint) {
  const ground = (dx) => floorAt(site.x + dx, site.trail) - site.y
  const profile = sampleFooting(-radius, radius, ground)
  const top = Math.min(-height, profile.top)
  const image = canvas(radius * 2 + 1, profile.bottom - top + 1)
  const ctx = image.getContext('2d')
  ctx.save()
  ctx.translate(radius, -top)
  const art = brush(ctx, site.x + 5000)
  function layer(points, face, edge, cap = null) {
    for (let i = 1; i < points.length; i++) {
      const [a, y] = points[i - 1]
      const [z, end] = points[i]
      for (let x = a; x < z; x++) {
        const v = R(y + ((end - y) * (x - a)) / (z - a))
        if (v > profile.bottom) continue
        art.d(face, x, v, 1, profile.bottom - v + 1)
        art.d(edge, x, v, 1, 3 + (x % 7 === 0 ? 2 : 0))
        if (cap && x % 9) art.d(cap, x, v)
      }
    }
  }
  paint({ ...art, layer, ground })
  trimFooting(ctx, profile, profile.bottom + 1)
  ctx.restore()
  return { image, left: -radius, top }
}

export function cleft({ layer, d }, edge) {
  layer(
    [
      [-25, -4],
      [-23, -35],
      [-16, -51],
      [-3, -59],
      [11, -57],
      [21, -44],
      [26, -10],
    ],
    ink,
    edge,
  )
  layer(
    [
      [-20, -1],
      [-19, -31],
      [-12, -47],
      [3, -54],
      [15, -45],
      [20, -21],
      [21, -3],
    ],
    dark,
    '#141c37',
  )
  // Worn steps vanish into shadow at the back of the cut.
  for (let j = 0; j < 4; j++) {
    const w = 7 + j * 3
    d(j < 2 ? '#1b213e' : plum, -w, -13 + j * 3, w * 2, 2)
    d(j === 3 ? edge : plum, -w, -13 + j * 3, w)
  }
}

// A low root behind the bark sled. Its track, which continues below the
// path, is the way in. Save the tall stone cleft for the opposite end.
function sledBank({ layer, d, ground }) {
  layer([[-58, 8], [-41, -17], [-31, -42], [-14, -51], [5, -49], [16, -45], [22, -18], [23, 7]],
    '#1a1d36', '#292641', '#374057')
  layer([[-46, 7], [-27, -15], [-24, -33], [-12, -42], [8, -41], [17, -23], [19, 6]],
    '#10152b', '#21213b')
  for (let x=-34; x<=-12; x++) {
    const y = Math.round(ground(x) - 3 - (x + 34) * 0.37)
    d('#433041', x, y, 1, 4)
    d('#65404c', x, y)
  }
}

function pineBank(b) {
  const { layer, rock, line, hanging, tuft, ground } = b
  layer(
    [
      [-92, -29],
      [-80, -48],
      [-64, -52],
      [-53, -85],
      [-24, -97],
      [6, -91],
      [26, -75],
      [35, -46],
      [65, -28],
      [78, 7],
    ],
    '#242540',
    '#46625c',
    '#91ac76',
  )
  layer(
    [
      [-74, -21],
      [-53, -65],
      [-25, -84],
      [12, -73],
      [32, -53],
      [55, -12],
    ],
    '#34314b',
    '#57425a',
    '#91505b',
  )
  for (const [x, w, h] of [
    [-62, 23, 37],
    [-38, 22, 71],
    [34, 21, 49],
    [52, 18, 26],
  ]) {
    const y = ground(x)
    rock(x, y + 14, w, h + 14, [ink, '#28263d', '#46445f', '#739073'])
    for (let j = -7; j < 8; j++) {
      const moss = R(4 + Math.sin(x + j * 0.6) * 2)
      b.d('#395555', x + j, y - h, 1, moss)
      b.d('#6a8b64', x + j, y - h, 1, 2)
      if (j % 3) b.d('#c2c681', x + j, y - h)
    }
    tuft(x, y - h, 4)
  }
  cleft(b, '#585073')
  // Exposed roots wrap around the split in the sandstone.
  for (const path of [
    [
      [-38, -91],
      [-22, -83],
      [-19, -70],
      [-33, -54],
      [-39, -28],
    ],
    [
      [-22, -82],
      [-7, -72],
      [17, -68],
      [28, -45],
      [33, -41],
    ],
    [
      [-33, -55],
      [-49, -50],
      [-56, -38],
    ],
  ]) {
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [u, v] = path[i]
      line(ink, x, y, u, v, 5)
      line('#a8564f', x, y, u, v, 3)
      line('#ec9963', x, y, u, v)
    }
  }
  hanging(-12, -59, 16)
  hanging(25, -62, 24)
}

function grotto(b, deep, open) {
  const { layer, d, ground, rock } = b
  const face = deep ? '#302853' : '#193653'
  const ledge = deep ? '#64578f' : '#376889'
  const rim = deep ? '#c993f3' : '#8ee6da'
  const crest = deep
    ? [
        [-75, -6],
        [-56, -47],
        [-26, -63],
        [-16, -86],
        [5, -104],
        [38, -98],
        [49, -56],
        [76, -5],
      ]
    : [
        [-78, -6],
        [-63, -56],
        [-52, -69],
        [-17, -91],
        [14, -78],
        [45, -40],
        [65, -37],
        [78, -3],
      ]
  layer(crest, face, ledge)
  layer(
    [
      [-53, -17],
      [-33, -64],
      [1, -73],
      [30, -58],
      [46, -14],
    ],
    '#1f2544',
    ledge,
    rim,
  )
  if (open) cleft(b, ledge)
  for (const [x, y, length] of deep
    ? [
        [-27, -56, 6],
        [22, -77, 17],
        [28, -69, 11],
      ]
    : [
        [-42, -61, 17],
        [-39, -57, 14],
        [22, -48, 7],
      ]) {
    b.line(ledge, x, y, x + length, y - 4, 2)
    b.line(face, x, y + 2, x + length, y - 2)
  }
  if (deep) {
    for (const [x, h, lean] of [
      [-46, 36, -13],
      [-37, 56, 2],
      [38, 86, -8],
      [48, 60, 14],
      [29, 31, 6],
    ]) {
      for (let i = 0; i < h; i++) {
        const w = R(Math.min(i / 2, h / 7))
        const u = x + R(lean * (1 - i / h))
        d('#443878', u - w, i - h, 2 * w + 1)
        d(ledge, u - w, i - h, w + 1)
        d(i < h / 4 ? '#f2ddfc' : rim, u - w, i - h, 2)
        d('#9278c5', u, i - h)
        if (i < h / 3) d('#bca9ed', u - w, i - h, Math.max(1, w - (i * i) / (h * 0.7)))
        if (i === R(h * 0.48)) d('#a479d9', u - w, i - h, w)
      }
    }
  } else {
    // Water-polished ribs with short calcite points under their overhang.
    for (const [x, h] of [
      [-39, 28],
      [-31, 43],
      [-12, 13],
      [-5, 8],
      [22, 18],
      [30, 34],
    ]) {
      const y = -59 + R(Math.abs(x) * 0.42)
      for (let i = 0; i < h; i++) {
        const w = R((1 - i / h) * 5)
        d(face, x - w, y + i, 2 * w + 1)
        d(ledge, x - w, y + i, w + 1)
        if (i < h * 0.6) d(rim, x - w, y + i)
      }
    }
  }
  for (const [x, w, h] of [
    [-56, 15, 15],
    [-34, 15, 22],
    [35, 18, 12],
    [55, 13, 19],
  ])
    rock(x, ground(x) + 4, w, h + 4, [ink, face, ledge, rim])
}

// The disused line climbs from a stone-lined cut in the ruins to a snow shed
// above the hill. The same keystone and iron bands survive at both ends.
function portal(b, rail) {
  const { layer, d, disk, line, hanging } = b
  if (rail) {
    layer(
      [
        [-55, 0],
        [-42, -32],
        [-28, -47],
        [-17, -59],
        [11, -63],
        [32, -51],
        [43, -23],
        [55, 0],
      ],
      '#373758',
      '#7792b4',
      '#daeff3',
    )
  } else {
    layer(
      [
        [-52, -8],
        [-38, -61],
        [-16, -80],
        [24, -86],
        [45, -63],
        [64, -56],
        [87, 16],
      ],
      '#282944',
      '#505173',
      '#78718a',
    )
    layer(
      [
        [-39, -9],
        [-21, -62],
        [14, -72],
        [44, -38],
        [71, 9],
      ],
      '#39344e',
      '#62445c',
      '#a9676a',
    )
  }
  const radius = rail ? 30 : 25
  if (!rail) {
    // Broken courses of the retaining wall show through the scree.
    for (const [x, rows] of [
      [-32, 4],
      [31, 5],
      [44, 3],
      [57, 2],
    ]) {
      for (let i = 0; i < rows; i++) {
        const u = x - 7 + (i % 2) * 3,
          v = -10 * (i + 1)
        d(ink, u, v, 16, 11)
        d('#664359', u + 1, v + 1, 14, 9)
        d('#a35958', u + 1, v + 1, 13, 2)
        d('#d3896a', u + 1, v + 1, 7)
      }
      b.rock(x, b.ground(x) + 9, 13, 17, [ink, '#2a2b4b', '#4c445f', '#976169'])
    }
  }
  function arch(r, c) {
    disk(c, 0, -32, r)
    d(c, -r, -32, 2 * r + 1, 38)
  }
  arch(radius, ink)
  arch(radius - 2, rail ? '#807898' : '#a56766')
  arch(radius - 5, plum)
  arch(radius - 9, dark)
  for (let j = 0; j <= 10; j++) {
    const angle = (j * Math.PI) / 10
    const dx = Math.cos(angle),
      dy = -Math.sin(angle)
    line(ink, (radius - 9) * dx, -32 + (radius - 9) * dy, radius * dx, -32 + radius * dy, 2)
  }
  for (const side of [-1, 1]) {
    const x = side * (radius - 4)
    for (const y of [-32, -21, -10]) {
      d(ink, x - 5, y, 11, 2)
      d(rail ? '#b6aec9' : '#df906c', x - 4, y + 2, 7)
    }
  }
  d(ink, -5, -34 - radius, 11, 14)
  d('#a8564f', -4, -33 - radius, 9, 11)
  d(peach, -2, -31 - radius, 5, 6)
  if (rail) {
    for (const side of [-1, 1]) {
      const u = side * 34
      for (let j = 0; j < 4; j++) {
        const y = -8 * (j + 1)
        d(ink, u - 4, y, 9, 8)
        d('#564e72', u - 3, y + 1, 7, 7)
        d('#9a89a4', u - 3, y + 1, 3, 6)
        d('#c6c6cd', u, y + 3, 2, 2)
      }
      disk('#92aac5', u, -34, 7, 4)
      disk('#d6e9ed', u, -36, 7, 3)
      d('#7d5870', side * 16 - 2, -32, 5, 8)
      d(peach, side * 16 - 1, -31, 3, 5)
    }
    for (const j of [3, 7, 12, 18]) d('#6c4c60', -j, -20 + j, 2 * j + 1, 2)
    for (const side of [-1, 1]) {
      line('#635674', side * 2, -20, side * 16, -2, 2)
      line('#cdc2c7', side * 2, -20, side * 16, -2)
    }
  } else {
    hanging(36, -44, 27)
    hanging(-26, -54, 22)
  }
}

// Without an authored mouth, the passage opens in the local rock. A mouth
// that leads into a room stays sealed until it has been opened from inside.
export function buildMouth(site, open = true) {
  if (site.mouth === 'gate') return outcrop(site, 88, 90, (b) => portal(b, false))
  if (site.mouth === 'snowshed' || site.style === 'star-rail')
    return outcrop(site, 56, 67, (b) => portal(b, true))
  if (site.key === 'main:-19') return outcrop(site, 58, 56, sledBank)
  if (!site.trail || site.style === 'root-hollow') return outcrop(site, 94, 102, pineBank)
  return outcrop(site, 79, 108, (b) => grotto(b, site.style === 'crystal-deep', open))
}
