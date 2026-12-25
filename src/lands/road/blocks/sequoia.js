import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { prompts } from '../../words.js'
import { block, blockOf, gap, ground, open } from './block.js'
import { places } from './places.js'

// The sequoia. It fell across the road, and two people have almost sawn it through. The handle on the side of
// the lake has nobody at its other end; on the far side a wedge has to come out, and then it is four pulls.
const { left, right } = places.sequoia
const R = Math.round
const S = Math.sin
const middle = (left + right) / 2
const [size, core] = [60, 107]
const foot = ground(middle)
const table = -2085
const plate = { half: 44, y: ground(table) - 20 }
const lasts = 2.6
/** After so much of it the slice stands where it tips over, and after so much more it lies. */
const [rolls, tips] = [1.5, 0.75]
const pulls = 4
const bark = ['#4a2635', '#6d3746', '#8f4d50', '#b06a5c']
const old = ['#8a5146', '#b97a59', '#cf9468', '#e3b080']
const fresh = ['#a4653f', '#dba06c', '#efbd84', '#ffd9a0']

// ---- the wood

// A cut end with all its rings, none of them quite round. Every row is laid in as few pieces as it has colors.
function rings({ d }, x, y, radius, tones, rind = 7) {
  const toneAt = (u, v) => {
    const turn = Math.atan2(v, u)
    const r = Math.hypot(u, v)
    if (r > radius + 0.5) return null
    if (r > radius - 1) return ink
    if (r > radius - rind)
      return bark[Math.min(3, Math.floor(speck(R(turn * 9), 5) * 2.4) + (u < 0 ? 1 : 0))]
    if (r > radius - rind - 1.4) return ink
    const wave = r + S(turn * 3 + 1) * 1.6 + S(turn * 7) * 0.7
    // One dry crack for every bad winter.
    for (const [n, at] of [-2.3, 0.4, 1.5].entries())
      if (Math.abs(turn - at - S(r * 0.3) * 0.05) < 0.5 / Math.max(3, r) && r > 8 + n * 6)
        return tones[0]
    if (r < 4) return tones[0]
    const ring = wave % 5.2
    if (ring < 1) return tones[0 + (speck(R(wave / 5.2), 2) > 0.5 ? 1 : 0)]
    return u + v < -radius * 0.55 ? tones[3] : u + v > radius * 0.5 ? tones[1] : tones[2]
  }
  for (let v = -radius; v <= radius; v++) {
    let from = -radius
    let tone = toneAt(from, v)
    for (let u = from + 1; u <= radius + 1; u++) {
      const next = u > radius ? null : toneAt(u, v)
      if (next === tone && u <= radius) continue
      if (tone) d(tone, x + from, y + v, u - from)
      from = u
      tone = next
    }
  }
}

// The rest of the tree goes on into the forest behind it.
function trunk({ d }, x, y, radius, deep) {
  for (let k = deep; k > 0; k--) {
    const [u, v] = [x + R(k * 0.5), y - R(k * 0.55)]
    for (let j = -radius; j <= radius; j++) {
      const half = R(Math.sqrt(Math.max(0, radius * radius - j * j)))
      const groove = speck(j >> 1, 3) > 0.6
      const edge = k === deep
      d(edge ? ink : bark[groove ? 0 : 1 + (j < 0 ? 1 : 0)], u + half - 2, v + j, 3)
      if (j < 0) d(edge ? ink : bark[groove ? 1 : 2], u - half, v + j, 2 * half, 1)
    }
  }
}

const room = 200
const lying = still(room, 190, (b) => {
  b.ctx.translate(room / 2 - R(middle), 190 - foot - 6)
  trunk(b, R(middle), core, size, 22)
  // A stub of a bough, and moss where the rain stays.
  b.d(ink, middle + 22, core - size - 24, 9, 18)
  b.d(bark[2], middle + 23, core - size - 23, 7, 16)
  b.d(old[2], middle + 23, core - size - 23, 7, 3)
  for (let n = 0; n < 26; n++) {
    const x = R(middle - 34 + n * 3.2)
    b.d(
      n % 3 ? '#478061' : '#86b06d',
      x,
      core - R(Math.sqrt(size * size - (x - middle) ** 2)) - 9 + (n % 4),
      4,
      3 + (n % 3),
    )
  }
  rings(b, R(middle), core, size, old)
  // What it rammed up when it came down.
  b.rock(left + 7, ground(left) + 3, 13, 24)
  b.rock(right - 6, ground(right) + 3, 14, 20)
  b.rock(left - 2, ground(left) + 4, 8, 11)
  b.rock(right + 4, ground(right) + 4, 7, 9)
  // Something small lives under it and goes in and out.
  for (let x = middle - 36; x < middle + 36; x++) {
    const high = gap + 1 - R(Math.max(0, Math.abs(x - middle) - 27) ** 1.2)
    if (high > 0) b.d('#1b1830', x, ground(x) - high, 1, high + 2)
    if (high > 0) b.d(ink, x, ground(x) - high - 1)
  }
})

// Without its first slice it ends behind the road.
const away = { size: 54, y: 101 }
const behind = still(room, 190, (b) => {
  b.ctx.translate(room / 2 - R(middle), 190 - foot - 6)
  trunk(b, R(middle), away.y, away.size, 22)
  b.d(ink, middle + 22, core - size - 20, 9, 18)
  b.d(bark[2], middle + 23, core - size - 19, 7, 16)
  rings(b, R(middle), away.y, away.size, fresh)
  for (let x = middle - 58; x < middle + 58; x++) {
    const h = 3 + R(speck(x >> 1, 9) * 5)
    b.d(x % 4 ? '#1d3b46' : '#2a5b55', x, foot - 10 - h, 1, h + 8)
  }
  for (const [x, w, h] of [
    [left + 12, 11, 17],
    [right - 12, 12, 15],
  ])
    b.rock(x, ground(x) - 2, w, h)
})

// ---- the slice, once it is loose

// Five drawings of it, from upright to lying. On the way it loses its bark.
const squash = [1, 0.78, 0.52, 0.3, 0.16]
const slices = []
function slice(n) {
  if (slices[n]) return slices[n]
  const radius = 54
  const whole = canvas(2 * radius + 1, 2 * radius + 1)
  rings(brush(whole.getContext('2d')), radius, radius, radius, fresh, 3)
  if (!n) return (slices[0] = whole)
  const rows = R((2 * radius + 1) * squash[n])
  const image = canvas(2 * radius + 1, rows + 7)
  const { ctx, d } = brush(image.getContext('2d'))
  // Its edge, now that one sees it from above.
  for (let v = 0; v < rows; v++) {
    const from = Math.min(2 * radius, R(v / squash[n]))
    const half = R(Math.sqrt(Math.max(0, radius * radius - (from - radius) ** 2)))
    d(ink, radius - half, v + 6, 2 * half + 1)
    d(bark[2], radius - half + 1, v + 1, Math.max(0, 2 * half - 1), 5)
  }
  for (let v = 0; v < rows; v++) {
    const from = Math.min(2 * radius, R(v / squash[n]))
    ctx.drawImage(whole, 0, from, whole.width, 1, 0, v, whole.width, 1)
  }
  return (slices[n] = image)
}

const legs = still(100, 60, (b) => {
  const { d } = b
  b.ctx.translate(50 - table, 60 - ground(table + 40) - 3)
  // The hill holds one side of it, and a piece of its own bark the other.
  for (const [x, w] of [
    [table + 14, 15],
    [table - 18, 11],
  ]) {
    const y = plate.y + 4
    d(ink, x - 1, y, w + 2, ground(x + w) - y + 2)
    for (let i = 0; i < w; i++)
      d(bark[i < 3 ? 3 : 1 + Math.floor(speck(i, 6) * 2)], x + i, y, 1, ground(x + i) - y + 1)
  }
})

function sliceAt(b, w, at) {
  if (at >= rolls + tips) {
    legs(b.ctx, table, ground(table + 40) + 3)
    const image = slice(4)
    b.ctx.drawImage(image, table - 54, plate.y - 8)
    return
  }
  const u = Math.min(1, at / rolls)
  const far = w.reduced ? Math.round(u * 3) / 3 : u * u * (3 - 2 * u)
  const x = R(middle + (table - middle) * far)
  if (at < rolls) {
    const y = R(ground(x) - 54)
    b.ctx.drawImage(slice(0), x - 54, y - 54)
    // It turns as it goes: a knot at its edge tells how far.
    for (const more of [0, 2.2, 4.1]) {
      const turn = ((x - middle) / 54) * (w.reduced ? 0 : 1) + more
      b.disk(fresh[0], x + R(Math.cos(turn) * 36), y + R(S(turn) * 36), 4)
      b.disk(bark[1], x + R(Math.cos(turn) * 36), y + R(S(turn) * 36), 2)
    }
    return
  }
  const n = 1 + Math.min(3, Math.floor(((at - rolls) / tips) * 4))
  const image = slice(n)
  const low = ground(table) + 6 + ((plate.y + 8 - ground(table) - 6) * (n - 1)) / 3
  b.ctx.drawImage(image, table - 54, R(low - image.height))
}

// ---- the saw

let blade = null
function saw({ ctx, d }, x, y, side) {
  blade ??= (() => {
    const image = canvas(160, 14)
    const b = brush(image.getContext('2d'))
    b.d(ink, 0, 0, 160, 10)
    b.d('#8a86a6', 0, 1, 160, 7)
    b.d('#cbc6de', 0, 1, 160)
    b.d('#625f80', 0, 6, 160, 2)
    for (let u = 0; u < 160; u += 6) {
      b.d(ink, u, 8, 5, 4)
      b.d('#cbc6de', u + 1, 8, 3, 2)
      b.d('#8a86a6', u + 2, 10, 1, 1)
    }
    return image
  })()
  // Only what sticks out on that side.
  const long = 17
  ctx.drawImage(blade, side < 0 ? 0 : 160 - long, 0, long, 14, side < 0 ? x - long : x, y, long, 14)
  const grip = side < 0 ? x - long - 3 : x + long - 2
  d(ink, grip - 1, y - 13, 7, 27)
  d('#a45658', grip, y - 12, 5, 25)
  d('#e98a70', grip, y - 12, 2, 25)
  d('#ffcc87', grip, y - 12, 5)
  d(ink, grip, y + 2, 5, 1)
}

function wedge({ d }, x, y) {
  for (let i = 0; i < 13; i++) d(ink, x - 6 + (i >> 2), y + i - 1, 13 - 2 * (i >> 2), 2)
  for (let i = 0; i < 11; i++) d('#e3b080', x - 5 + (i >> 2), y + i, 11 - 2 * (i >> 2), 1)
  d('#ffd9a0', x - 5, y, 11, 2)
  d('#c8434f', x - 1, y + 3, 3, 3)
}

// ---- together

const deepest = 12
export const sequoia = block({
  id: 'sequoia',
  tall: 116,
  lasts,
  start(it) {
    it.loose = false
    it.pulled = 0
    it.drawn = 0
    it.goes = 0
    it.rings = 0
  },
  after: () => [
    {
      left: table - plate.half,
      right: table + plate.half,
      top: plate.y,
      bottom: plate.y + 6,
      ledge: true,
    },
  ],
  step(it, w, dt) {
    it.rings = Math.max(0, it.rings - dt)
    // The blade follows her hand and comes back by itself.
    it.goes = Math.max(0, it.goes - dt)
  },
  opens(it, w) {
    const at = it.since
    if (at < rolls && w.ticks % 9 === 0) w.noise('wood', it.x, foot, { soft: true })
    if (at < rolls && w.ticks % 6 === 0) {
      const x = middle + (table - middle) * (at / rolls)
      w.puff({
        x,
        y: ground(x),
        count: 3,
        vy: -20,
        spread: 20,
        colors: ['#8f4d50', '#e3b080', '#86b06d'],
      })
    }
    if (at >= rolls + tips && !it.lay) {
      it.lay = true
      w.shake = 0.25
      w.call('thud', table, ground(table), it, 300)
      w.puff({
        x: table,
        y: ground(table),
        wide: 50,
        count: 16,
        vy: -40,
        spread: 40,
        colors: ['#efbd84', '#8f4d50'],
      })
    }
  },
  paint(it, b, w, t, u) {
    const x = R(middle)
    if (it.since !== null) {
      behind(b.ctx, x, foot + 6)
      sliceAt(b, w, u * lasts)
      // Its bark stays where it stood, and so does the saw.
      saw(b, right - 4, ground(right + 12) - 12, 1)
      return
    }
    lying(b.ctx, x, foot + 6)
    const y = ground(left) - 38 + R((it.pulled / pulls) * deepest)
    const tremble = it.rings > 0 && !w.reduced ? R(S(w.time * 70) * 3 * it.rings) : 0
    const slides = R(S(Math.min(1, it.goes / sawing) * Math.PI) * -11)
    saw(b, left + 3 + slides, y + tremble, -1)
    saw(b, right - 3 + slides, y + tremble, 1)
    if (!it.loose) wedge(b, left + 8, y - 34)
    // Sawdust under both ends of the cut.
    for (const side of [left - 6, right + 6]) {
      const many = 4 + it.pulled * 3
      for (let v = 0; v < 3 + it.pulled; v++)
        b.d(
          v % 2 ? '#efbd84' : '#dba06c',
          side - many + 2 * v,
          ground(side) - v,
          2 * (many - 2 * v) || 2,
        )
    }
  },
})

const sawing = 0.4
const handle = {
  layer: 1,
  prompt: (it, w) => (blockOf(w, 'sequoia').since === null ? prompts.pull : null),
}
const west = {
  ...handle,
  reach: 10,
  // Up to the mouth of the way down everything answers later than the saw, as long as there is one.
  first: () => 60,
  use(it, w) {
    const tree = blockOf(w, 'sequoia')
    if (tree.goes > 0) return
    if (!tree.loose) {
      tree.loose = true
      w.noise('pop', it.x, it.y - 60)
      w.puff({ x: left + 8, y: it.y - 70, count: 6, colors: ['#e3b080', '#efbd84'] })
      return 'operate'
    }
    tree.goes = sawing
    tree.pulled++
    w.noise('scrape', left, it.y - 26)
    w.puff({ x: left - 2, y: it.y - 24, count: 7, vy: -10, colors: ['#efbd84', '#ffd9a0'] })
    if (tree.pulled < pulls) return 'operate'
    w.call('crack', middle, core, it, 260)
    open(w, 'sequoia')
    return 'operate'
  },
}
const east = {
  ...handle,
  // Against the trunk she can tug the saw. One step back, the door into the pines.
  opens: true,
  reach: 5,
  sign: { y: -16 },
  // It takes two, or somebody on the other side.
  use(it, w) {
    blockOf(w, 'sequoia').rings = 0.9
    w.noise('twang', it.x, it.y - 30)
    return 'locked'
  },
}
export const handles = [
  { kind: west, id: 'sequoia-west', x: left - 20, y: ground(left - 20), w: 30, h: 34 },
  { kind: east, id: 'sequoia-east', x: right + 14, y: ground(right + 14), w: 14, h: 34 },
]
