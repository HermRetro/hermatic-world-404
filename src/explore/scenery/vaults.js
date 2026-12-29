import { advance, imageCache } from './cache.js'
import { excavation } from '../journeys/vault.js'
import { undercity } from '../towns/undercity.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { limb, hull } from '../../lands/kit/behind/marks.js'
import { exposure } from './exposure.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { cable, rotor, spire, waterfall } from './craft.js'

const { sin, round, min } = Math
const stone = '#101327'

// The roof of a lower passage is the deck of the walkway above it.
export const roofOf = (w, x) => round(w.support.surface(x))

function pool(b, p, w, y, move) {
  const { d, rnd } = b
  const { left, right } = w
  const h = round(w.bottom - y + (w.chasm ? 250 : 30))
  d(p.mid, left, y, right - left + 1, h)
  d(p.rim, left, y, right - left + 1)
  for (let i = 0; i < h; i += 6) d(p.near + '23', left, y + i, right - left + 1, h - i)
  for (let i = 0; i < (right - left) * 0.4; i++) {
    d(p.far + '72', left + rnd() * (right - left - 16), y + rnd() * h, 2 + rnd() * 13)
  }
  move((b, t) => {
    for (let j = 0; j < 49; j++) {
      const v = (j * 43) % 61
      const x = left + 22 + ((j * 271) % (right - left - 60)) + sin(j + t) * 6
      if (y + v < w.surface(x)) b.d(p.light + '74', x, y + v, 3 + ((j * 13) % 19))
    }
  })
}

// Work lights still hang over the flooded cavern. Their light follows
// the plumb line on the water when a lamp swings.
function lanterns(b, p, w, move) {
  const { left, right } = w
  const y = round(w.top - 12)
  for (let x = left + 83; x < right; x += 128) {
    const v = roofOf(w, x)
    const h = 34 + round(b.rnd() * 31)
    const bar = blend(p.mid, p.near, 0.6)
    b.d(bar, x - 18, v, 35, 52)
    hull(b, bar, [
      [x - 17, v + 44],
      [x + 16, v + 44],
      [x + 7, y],
      [x - 6, y],
    ])
    for (const dir of [-1, 1]) b.line(p.mid, x, v + 71, x + dir * 37, v + 22, 4)
    for (let n = 0; n < 4; n++) b.d(p.near, x - 14 + n * 8, v, 3, 31)
    move((b, t) => {
      const a = x + round(sin(t * 0.97 + x) * 6)
      const z = v + h + 4
      b.line(stone, x, v + 3, a, z, 2)
      b.d(stone, a - 6, z - 3, 13, 17)
      b.d(p.rim, a - 5, z, 11, 11)
      b.d(p.light, a - 3, z + 1, 7, 9)
      b.d(stone, a - 7, z + 10, 15, 2)
      halo(b.ctx, a, z + 5, 39, p.light)
      for (let i = 0; i < 15; i++)
        b.d(p.light + '6c', a + sin(t * 2 + i) * 6 - 4, y + 1 + i * 2, 9 + (i % 6))
    })
  }
  pool(b, p, w, y, move)
}

function* fossil(b, p, w, move) {
  const { d, rnd } = b
  const { left, right } = w
  for (let i = left + 41; i < right; i += 62 + round(74 * rnd())) {
    yield
    const h = roofOf(w, i)
    const z = w.surface(i)
    const shift = round((rnd() - 0.46) * 103)
    const wood = []
    if (w.trail !== 'Taproot') {
      wood.push(
        [i, h, 10 + rnd() * 8],
        [i - shift * 0.46, h + 23 + rnd() * 21, 11],
        [i - shift, z - 52, 7],
        [i - shift + 6, z - 23, 5],
        [i - shift - 16, z + 2, 2],
      )
    } else {
      // A second twist follows the first as the tree seeks the water.
      // The lower fork continues down into the bed on either side.
      const span = w.surface(i - shift) + 8 - h
      for (let j = 0; j <= 18; j++) {
        const u = j / 18
        const x = i - shift * u + sin(u * Math.PI) * (sin(u * 7 + i) * 17 + sin(u * 13 + i) * 3)
        wood.push([x, h + span * u, (1 - u) * 11 + 4 + 1.8 * sin(i + u * 17)])
      }
      const [knot, foot] = wood[15]
      for (const side of [-1, 1]) {
        const x = knot + side * 39
        limb(b, p.near, [
          [knot, foot, 8],
          [knot + side * 21, foot + 17, 6],
          [x, w.surface(x) + 4, 2],
        ])
      }
      // The veins rejoin at a knot. A pulse travels up the actual
      // root segments, rather than straight through the spaces between.
      move((b, t) => {
        const age = (t * 0.13 + (i - left) * 0.0019) % 1
        if (age >= 0.62) return
        const u = (1 - age / 0.62) * (wood.length - 2)
        const n = Math.floor(u)
        const [x, y] = wood[n]
        const [a, v] = wood[n + 1]
        const px = x + (a - x) * (u - n),
          py = y + (v - y) * (u - n)
        b.ctx.globalAlpha = 0.73 * sin((Math.PI * age) / 0.62)
        b.disk(p.rim, px, py, 2, 3)
        halo(b.ctx, px, py, 19, p.light)
        b.ctx.globalAlpha = 1
      })
    }
    limb(b, p.near, wood, 3)
    limb(b, p.mid, wood)
    limb(b, p.near, [
      [i, h + 15, 5],
      [i + shift * 0.42 + 18, h + 39, 4],
      [i + shift * 0.92 + 22, h + 49, 2],
      [i + shift * 0.98 + 34, h + 68, 1],
    ])
    limb(
      b,
      p.far + '7b',
      wood.map(([x, y, r]) => [x - r * 0.67, y, r * 0.17]),
    )
    if (w.trail === 'Taproot') {
      const seed = round(i - left)
      const side = seed % 2 ? -1 : 1
      const at = 5 + (seed % 6)
      for (let n = 0; n < 1 + (seed % 3); n++) {
        const [x, y, r] = wood[at + n]
        const width = 8 + n * 2
        const u = x + side * (r + width * 0.42)
        b.disk(p.near, u, y, width, 5)
        b.disk(p.mid, u, y - 2, width, 3)
        b.disk(p.far, u, y - 2, width - 3, 2)
        b.d(p.rim + '99', u - width + 1, y + 1, width * 2 - 2)
      }
    }
    for (let n = 0; n < 16; n++) {
      const x = i - 33 + rnd() * 72
      const y = h + 6 + rnd() * 27
      b.disk(p.near, x, y, 7 + rnd() * 11, 4 + rnd() * 5)
      d(p.mid, x - 2, y + 4, 3)
    }
    if (w.trail === 'Taproot') continue
    for (let k = 0; k < 3; k++) {
      const a = i - shift + 29 * k
      const y = z - 21 + k * 4
      b.disk(p.near, a, y, 21, 18)
      d(p.near, a - 21, y, 43, 64)
      for (let j = 0; j < 4; j++) d(p.mid, a - 9 + j * 6, y - 14, 2, 9)
    }
    if (w.trail === 'Root Hollow' && rnd() > 0.28) {
      const x = i - shift + 25
      const y = z - 23
      b.disk(p.mid, x, y, 9, 14)
      d(p.mid, x - 9, y, 19, 17)
      d(p.rim, x - 5, y - 6, 11, 8)
      d(p.near, x - 1, y - 6, 2, 8)
      d(p.near, x - 6, y - 3, 13, 2)
      move((b, t) => {
        b.ctx.globalAlpha = 0.5 + 0.42 * sin(t * 0.6 + x)
        halo(b.ctx, x, y - 1, 28, p.light)
        b.ctx.globalAlpha = 1
      })
    }
  }
  move((b, t) => {
    for (let i = 0; i < 39; i++) {
      const x = left + 31 + ((i * 71) % (right - left - 61)) + 8 * sin(i + t * 0.7)
      const y = roofOf(w, x) + (w.surface(x) - roofOf(w, x)) * (0.53 + 0.27 * sin(i * 17 + t * 0.42))
      const pulse = sin(t + i * 0.41)
      if (pulse > 0.41) {
        b.ctx.globalAlpha = (pulse - 0.41) * 1.6
        b.d(p.light, x, y, 2, 2)
        halo(b.ctx, x, y, 10, p.light)
        b.ctx.globalAlpha = 1
      }
    }
  })
}

function pumps(b, p, w, move) {
  const { d } = b
  const { left } = w
  // Keep the last two pipe collars clear of the turning machinery.
  for (let i = 0; i < 4; i++) {
    const x = left + 87 + i * 126
    const y = round(roofOf(w, x) + 72)
    const rim = blend(p.mid, p.rim, 0.43)
    d(p.near, x - 15, y - 100, 30, 218)
    d(rim, x - 14, y - 98, 4, 189)
    d(p.mid, x - 8, y - 98, 8, 189)
    for (const v of [-46, 31]) {
      d(stone, x - 19, y + v, 38, 13)
      d(rim, x - 17, y + v + 1, 34, 3)
    }
    if (i % 2 === 1) {
      move((b, t) => rotor(b, p, x, y, 34, t * 0.31 + i, 10, true))
    } else {
      d(stone, x - 11, y - 21, 22, 43)
      d(p.mid, x - 8, y - 18, 16, 37)
      move((b, t) => {
        const h = round(16 + 14 * sin(i + t * 0.84))
        b.d(p.rim, x - 8, y + 18 - h, 16, h)
        b.d(p.light, x - 8, y + 17 - h, 16, 2)
        halo(b.ctx, x, y + 18 - h, 19, p.rim)
      })
    }
  }
}

// The tideline is visible through a low arch behind the lift. A shoal
// turns together below the ripples, confined to the flooded part.
function saltCove(b, p, w, move) {
  const { left } = w
  const level = round(w.top - 56)
  pool(b, p, w, level, move)
  const x = left + 215
  for (let i = -80; i <= 80; i++) {
    const y = level - round(51 * Math.sqrt(1 - (i / 80) ** 2) + 5 * sin(i * 0.12))
    b.d(blend(p.far, p.rim, 0.25), x + i, y, 1, level - y)
    b.d(p.rim + '80', x + i, level - 3, 1, 3)
  }
  move((b, t) => {
    for (let i = 0; i < 9; i++) {
      const phase = t * 0.32 - i * 0.09
      const u = round(x - 26 + 83 * sin(phase) + 19 * sin(7 * i))
      const v = level + 22 + round(9 * sin(i * 17) + 4 * sin(t + i))
      const facing = Math.cos(phase) < 0 ? -1 : 1
      b.disk(p.near, u, v, 4, 2)
      b.d(p.near, u - 5 * facing, v - 1, 2, 3)
      b.d(p.rim, u + 2 * facing, v - 1)
    }
    for (let i = 0; i < 13; i++) {
      const u = x + round(59 * sin(i * 13 + 0.34 * t))
      b.d(p.rim + 'b0', u, level + 2 + ((i * 13) % 10), 5 + (i % 7))
    }
  })
}

function seam(b, p, w, move) {
  const { left, right, trail } = w
  const crystal = trail === 'Crystal Deep'
  const fault = trail === 'Echo Fault'
  const lake = trail === 'Resonance Lake' || trail === 'Mirror Grotto'
  const water = round(w.chasm ? w.bottom + 8 : w.top - 14)
  const glass = { ...p, light: blend(p.light, p.rim, 0.53) }
  if (crystal) {
    for (let x = left + 31; x < right; x += 153) {
      const v = roofOf(w, x)
      b.d(p.near, x - 7, v, 15, w.surface(x) - v)
      b.d(p.mid, x - 4, v, 4, w.surface(x) - v)
      for (const side of [-1, 1]) b.line(p.near, x, v + 61, x + side * 55, v - 17, 6)
    }
  }
  if (fault) {
    // An exposed vein runs through the two halves of the broken bed.
    const bank = blend(p.mid, p.far, 0.5)
    const vein = []
    for (let x = left; x <= right; x++) {
      const y = round(roofOf(w, x) + 74 + sin(x * 0.013) * 19 + drift(x * 0.04, 1, 25) * 11)
      vein.push(y - 6)
      b.d(bank, x, y - 17, 1, 32)
      b.d(p.rim + '91', x, y - 9, 1, 11)
      b.d(p.near, x, y, 1, 7)
      if (x % 19 === 0) b.line(p.mid, x, y, x + 18, y - 25, 3)
    }
    // The travelling reflection reaches each crystal at the same
    // moment as the shock from the landing.
    move((b, t, touch) => {
      if (!touch || t - touch.at > 3) return
      const radius = (t - touch.at) * 334
      for (const side of [-1, 1]) {
        for (let j = 0; j < 20; j++) {
          const x = round(touch.x + side * (radius - j * 3))
          if (x < left || x > right || j * 3 > radius) continue
          b.ctx.globalAlpha = 0.65 * (1 - j / 20)
          b.d(p.light, x, vein[x - left], 3, 3)
          if (!j) halo(b.ctx, x, vein[x - left], 26, p.rim)
        }
      }
      b.ctx.globalAlpha = 1
    })
  }
  if (lake) pool(b, p, w, water, move)
  const crystals = []
  for (let i = left + 73; i < right - 30; i += 119) {
    const count = 2 + Math.floor(b.rnd() * 4)
    const center = round(i + (b.rnd() - 0.5) * 49)
    if (b.rnd() < 0.16) continue
    for (let n = 0; n < count; n++) {
      const x = center + round((n - count / 2) * 15)
      const y = lake ? water : round(w.surface(x))
      const r = 5 + b.rnd() * 15
      const h = round((fault ? 18 : 21) + b.rnd() * (lake ? 66 : 48))
      const lean = round((n - count / 2) * 10 + sin(x) * 7)
      spire(b, glass, x, y, r, h, lean)
      crystals.push([x + lean, y - h])
      if (lake)
        for (let j = 1; j < min(h, 56); j += 2)
          b.d(p.light + '36', x - r + (lean * j) / h + sin(j) * 3, y + j, 2 * r * (1 - j / h))
    }
  }
  move((b, t, touch) => {
    for (const [x, y] of crystals) {
      const age = touch ? t - touch.at - Math.abs(touch.x - x) / 334 : 10
      const strong = age >= 0 && age < 0.75
      const glint = Math.max(0, (sin(x * 0.029 - t * 1.8) - 0.89) * 8)
      const light = strong ? 1 - age / 0.75 : 0
      if (!light && !glint) continue
      b.ctx.globalAlpha = Math.max(glint, light)
      halo(b.ctx, x, y, strong ? 37 : 14, p.light)
      b.d(p.light, x - 2, y, 5)
      b.d(p.light, x, y - 2, 1, 5)
      if (lake) {
        const r = round(12 + 8 * sin(x + t * 2))
        b.d(p.rim + '96', x - r, water + 5, r * 2)
      }
      b.ctx.globalAlpha = 1
    }
  })
}

function cascades(b, p, w, move) {
  const { d, rnd } = b
  const { left, right, trail } = w
  const intake = trail === 'The Intake'
  const top = round(w.top)
  const level = top - 7
  const ledge = blend(p.mid, p.near, 0.48)
  const wet = blend(p.far, p.rim, 0.22)
  const stream = { ...p, light: blend(p.light, p.rim, 0.47) }
  const falls = []
  for (let i = 0; i <= (right - left) / 19; i++) {
    const x = left + i * 19
    const v = roofOf(w, x)
    const h = round(28 + sin(i * 0.46) * 14 + 12 * rnd())
    const foot = level
    const z = round(foot - 9 - 19 * (1 + sin(i * 0.53)) - rnd() * 16)
    d(ledge, x, v - 50, 19, h + 50)
    d(p.near, x + 13, v - 50, 6, h + 50)
    d(p.far, x, v + h - 26, 3, 26)
    // Break the joints into downward-facing facets. Only the wet
    // tips catch light, so a row of columns never suggests stairs.
    const tip = 3 + round(7 * drift(x * 0.13, 6))
    d(ledge, x + 2, v + h, 12, 2)
    d(p.mid, x + 2, v + h, 6, tip)
    d(p.far, x + 3, v + h, 2, tip)
    d(wet, x + 3, v + h + tip - 1, 2, 2)
    d(ledge, x, z, 19, w.bottom - z + 29)
    d(p.near, x + 9, z, 10, w.bottom - z + 29)
    b.disk(p.mid, x + 9, z, 9, 3)
    d(p.far, x + 2, z, 3, 2)
    d(p.mid, x + 2, z + 2, 4, 31)
    if (i % 8 === 4) {
      const y = round(v + h)
      const width = (intake ? 13 : 6) + round(rnd() * 10)
      falls.push([x + 9 - round(width / 2), y, z, width])
      falls.push([x + 12, z, foot, 7])
    }
  }
  pool(b, p, w, level, move)
  move((b, t) => {
    for (const [x, y, z, width] of falls)
      if (z > y + 8) {
        waterfall(b, stream, x, y, z, width, t)
        // Only the pool can carry a ripple. On the upper rock, spray
        // arcs off the lip and rejoins the overflow.
        const center = x + round(width / 2)
        for (let n = 0; n < 3; n++) {
          const u = (t * 1.1 + n * 0.333) % 1
          if (z === level) {
            const r = round(5 + u * 19)
            b.d(p.rim + '9b', center - r, z + 2 + u * 4, 2 * r)
          } else {
            b.d(p.rim + '9b', center + 4 + 7 * u, z - 23 * u + 29 * u * u, 1, 2)
          }
        }
      }
  })
}

// The mill and the abbey share a single leat. Lay the bays out from the
// meeting point in both directions, with one continuous water level and
// brick courses even where the towpath rises above the water.
function* millrace(b, p, w, move) {
  const { d } = b
  const join = w.east ? w.right : w.left
  const level = 182
  const iron = p.night ? '#10172b' : '#151d33'
  const masonry = p.night ? '#1c2a43' : '#24384c'
  const rim = p.night ? '#354865' : '#405969'
  const water = p.night ? '#28415f' : '#315666'
  const light = p.night ? '#82aecf' : '#8dc9bf'
  const brass = p.night ? '#7c899e' : '#c59a78'
  const depth = Math.ceil(w.bottom) + 31
  for (let y = Math.floor(w.support.top / 4) * 4; y < level; y += 4)
    d(blend(masonry, water, Math.max(0, (y - 40) / 147)), w.left, y, w.right - w.left + 1, 4)
  for (let x = w.left; x <= w.right; x++) {
    if (x % 64 === 0) yield
    const u = Math.abs(x - join - round((x - join) / 208) * 208)
    const arch = round(105 - 68 * Math.sqrt(Math.max(0, 1 - (u / 91) ** 2)))
    const y = u > 91 ? level : arch
    const top = roofOf(w, x)
    d(iron, x, top, 1, Math.max(0, y - top))
    for (let v = Math.ceil(top / 14) * 14; v < y - 12; v += 14) {
      d(masonry + '89', x, v)
      if ((x + v) % 32 === 0) d(masonry + '89', x, v, 1, 13)
    }
    if (u <= 91) {
      const joint = round(68 * Math.asin(u / 91)) % 13 === 0
      d(joint ? iron : masonry, x, arch - 10, 1, 9)
      d(rim, x, arch - 2, 1, 2)
    } else {
      if (u < 96) d(masonry, x, 96, 1, level - 96)
      d(masonry, x, 100, 1, 7)
      d(rim, x, 101)
    }
  }
  // A flanged supply pipe passes beneath the sorting floor.
  d(stone, w.left, -28, w.right - w.left + 1, 15)
  d(masonry, w.left, -27, w.right - w.left + 1, 8)
  d(rim, w.left, -26, w.right - w.left + 1, 2)
  for (let x = join - 2132; x < w.right; x += 104) {
    if (x < w.left) continue
    d(stone, x - 6, -32, 12, 23)
    d(masonry, x - 4, -31, 8, 20)
    d(rim, x - 4, -29, 8, 3)
    d(brass + '73', x - 1, -20, 2, 2)
  }
  for (let y = level; y < depth; y += 4)
    d(blend(water, iron, Math.min(1, (y - level) / 88)), w.left, y, w.right - w.left + 1, 4)
  d(rim, w.left, level, w.right - w.left + 1)
  for (let x = join - 2184; x < w.right; x += 208) {
    if (x < w.left) continue
    for (let v = 0; v < 52; v += 2) {
      d(iron + '68', x - 12 + round(3 * sin(v + x)), level + v, 24, 2)
      if (v % 8 === 0) d(rim + '85', x - 15, level + v, 19)
    }
  }
  // The high gallery windows become spillways in the low bays. Leave
  // the two entryways silhouetted against plain arches.
  for (const at of [-1872, -1248, -624, -208, 208, 832, 1248]) {
    const x = join + at
    if (x < w.left || x >= w.right) continue
    const y = Math.max(56, roofOf(w, x) + 31)
    const open = w.surface(x) > level + 11
    const glow = open ? light : brass
    const sill = y + 31
    b.disk(iron, x, y + 12, 20, 17)
    d(iron, x - 20, y + 12, 41, 20)
    for (let j = -2; j <= 2; j++) {
      const v = y + 7 + j * j * 2
      d(blend(masonry, glow, 0.58), x + j * 6 - 2, v, 4, sill - v)
      d(glow + '7a', x + j * 6 - 2, v, 1, sill - v)
    }
    d(masonry, x - 22, sill, 45, 5)
    d(rim, x - 21, sill, 43)
    move((b, t) => {
      b.ctx.globalAlpha = 0.82 + 0.16 * sin(t * 1.5 + at)
      halo(b.ctx, x, y + 18, 53, glow)
      b.ctx.globalAlpha = 1
      if (!open || sill + 5 >= level) {
        const shift = 20 + sin(t + at) * 3
        hull(b, glow + '12', [
          [x - 14, sill],
          [x + 12, sill],
          [x + shift + 25, level],
          [x + shift - 22, level],
        ])
        return
      }
      waterfall(b, { mid: water, light }, x - 12, sill + 5, level, 17, t)
      waterfall(b, { mid: water, light }, x + 8, sill + 5, level, 3, t)
      for (let j = 0; j < 11; j++) {
        const wave = sin(t * 2 + j * 2.3)
        b.d(light + '54', x - 12 + wave * 9, level + 2 + j * 3, 20 + 8 * wave)
      }
    })
  }
  for (const [at, r] of [
    [-832, 35],
    [1040, 37],
  ]) {
    const x = join + at
    if (x < w.left || x >= w.right) continue
    const y = level - r + 10
    for (const side of [-1, 1]) b.line(iron, x + side * 32, level, x, y, 6)
    const wheel = { near: iron, mid: masonry, haze: brass, light: brass }
    move((b, t) => {
      rotor(b, wheel, x, y, r, (10 * t) / r, 12, true)
      for (let j = 0; j < 11; j++) {
        const i = (x + j * 41) % 17
        const spread = r - j + round(sin(t * 2 + j) * 3)
        b.d(water + 'dc', x - spread, level + j * 2, 2 * spread, 2)
        b.d(light + '4e', x + sin(t * 3 + j) * 18 - i, level + j * 2, 8 + i)
      }
    })
  }
  move((b, t) => {
    for (let j = 0; j < 120; j++) {
      const x = w.left + 9 + ((j * 383) % (w.right - w.left - 35)) + 5 * sin(j + t)
      const y = level + 2 + ((j * 71) % 83)
      if (y < w.surface(x)) b.d(light + '47', x, y, 4 + ((j * 29) % 14))
    }
  })
}

function darkroom(b, p, w, move) {
  const { d } = b
  const red = blend(p.rim, '#df5443', p.night ? 0.2 : 0.69)
  // Leave the inlet clear. The last pair of prints develops with the
  // reel upstairs, between the landing and the lift counterweight.
  const start = w.right - 310
  for (let i = 0; i <= 2; i++) {
    const x = start + 114 * i
    const y = roofOf(w, x) + 40
    d(stone, x - 6, y - 56, 12, round(w.surface(x)) - y + 62)
    d(p.mid, x - 4, y - 56, 3, round(w.surface(x)) - y + 62)
    if (i === 2) break
    const end = roofOf(w, x + 114) + 40
    cable(b, stone, x, y, x + 114, end, 10)
    const v = round((y + end) / 2) + 10
    d(stone, x + 52, v - 3, 10, 14)
    d(p.rim, x + 18, v + 4, 78, 63)
    d(p.near, x + 22, v + 8, 70, 49)
    const moon = 6 + i * 7
    b.disk(p.far, x + 43 + i * 24, v + 27, moon)
    for (let k = 0; k < 6; k++) b.pine(x + 28 + k * 11, v + 56, 9 + 23 * b.rnd(), stone)
    move((b, t) => {
      const developing = exposure(t) / 40 - i
      const light = Math.max(0, 1 - Math.abs(developing))
      if (!light) return
      b.ctx.globalAlpha = light * 0.78
      b.d(red + '4a', x + 22, v + 8, 70, 49)
      halo(b.ctx, x + 43 + i * 24, v + 26, 36, red)
      const fall = (developing + 1) * 0.5
      const y = v + 66
      const distance = w.surface(x + 91) - y
      if (distance > 5) b.d(red, x + 91, y + fall ** 3 * distance, 2, 3 + fall * 3)
      b.ctx.globalAlpha = 1
    })
  }
}

function* cavern(b, p, w, top, base, move) {
  const { left, right, trail } = w
  const lake = trail === 'Lantern Hollow'
  const tone =
    trail === 'Salt Cove'
      ? { ...p, near: '#122036', mid: '#1b415a', far: '#317380', rim: '#78ccc5' }
      : lake
        ? { ...p, near: '#142337', mid: '#154052', far: '#326479', rim: '#ffbf75' }
        : p
  const wash = blend(tone.mid, tone.rim, 0.28)
  const pillars = trail === 'Resonance Lake' || trail === 'Crystal Deep'
  const shadow = blend(tone.mid, wash, 0.37)
  for (let y = top; y < base; y += 4) {
    const u = (y - top) / (base - top)
    b.d(blend(tone.near, wash, 0.2 + 0.75 * Math.sin(u * Math.PI)), left, y, right - left + 1, 4)
  }
  for (let x = left; x <= right; x++) {
    if (x % 96 === 0) yield
    const a = roofOf(w, x)
    const z = w.surface(x)
    const tooth = drift(x * 0.014, 5, p.seed)
    const v = round(a + (z - a) * (0.09 + 0.31 * tooth))
    if (pillars) {
      // A more distant row of eroded pillars extends across the fault.
      // The light in the opening comes from the pool below the crack.
      const ridge = Math.abs(sin(x * 0.015 + 0.57 * sin(x * 0.044)))
      const hang = ridge ** 7 + 0.18 * drift(x * 0.072, 9, 19)
      const end = w.chasm ? w.bottom + 8 : z
      const tip = Math.min(end, round(a + (end - a) * (0.25 + hang * 0.86)))
      b.d(shadow, x, a, 1, tip - a)
      b.d(tone.mid, x, a, 1, (tip - a) * 0.77)
      const foot = round(end - (end - a) * (0.19 + 0.43 * hang))
      b.d(shadow, x, foot, 1, end - foot)
    }
    b.d(tone.mid, x, a, 1, v - a)
    b.d(tone.near, x, a, 1, round((v - a) * 0.49))
    const f = round(z - 72 * drift(x * 0.009, 71, p.seed))
    b.d(tone.mid, x, f, 1, base - f)
  }
  if (lake) lanterns(b, tone, w, move)
  else if (trail === 'Salt Cove') saltCove(b, tone, w, move)
  else if (p.id === 'still') darkroom(b, tone, w, move)
  else if (p.id === 'whispering-pines')
    yield* fossil(b, { ...tone, mid: blend(p.mid, '#427560', 0.43) }, w, move)
  else if (p.id === 'rainwell') cascades(b, tone, w, move)
  else if (p.country === 'earth') yield* fossil(b, tone, w, move)
  else if (p.id === 'waterworks') pumps(b, tone, w, move)
  else seam(b, tone, w, move)
}

const galleries = imageCache(24 * 1024 * 1024)

// Only the shaped opening behind its own deck is painted. The terrain
// pass on top occludes the moving details with walls, pilings and supports.
export function vault(w, p) {
  const { left, right, trail } = w
  const top = Math.floor(w.support.top)
  const base = Math.ceil(w.bottom) + (w.chasm ? 250 : w.pool ? 182 : 31)
  const key = [p.id, !!p.night, trail, left, right].join('/')
  function* background(image, strokes) {
    const ctx = image.getContext('2d')
    ctx.translate(-left, -top)
    const b = brush(ctx, p.seed * 97 + Math.abs(left))
    const move = (fn) => strokes.push(fn)
    if (w.excavation) yield* excavation(b, p, w, top, base, move)
    else if (w.understreet) yield* undercity(b, p, w, move)
    else if (trail === 'Millrace') yield* millrace(b, p, w, move)
    else yield* cavern(b, p, w, top, base, move)
    // Stop at a supporting deck where another walk continues below.
    const overWater = w.site.walks.some((lower) => lower.bay && lower.support === w)
    for (let x = left; x <= right; x++) {
      if (x % 256 === 0) yield
      ctx.clearRect(x, top, 1, roofOf(w, x) - top)
      if (overWater) ctx.clearRect(x, round(w.surface(x)) + 5, 1, base - top)
    }
    return true
  }
  function prepare(x0, x1, y0, y1, deadline = Infinity) {
    if (left > x1 || right < x0 || top > y1 || base < y0) return
    let tile = galleries.get(key)
    if (!tile) {
      const image = canvas(right - left + 1, base - top)
      const strokes = []
      tile = galleries.put(key, { image, strokes, work: background(image, strokes) })
    }
    if (tile.work && advance(tile.work, deadline)) tile.work = null
    if (!tile.work) return tile
  }
  function draw(ctx, ox, oy, W, t, touch) {
    const tile = prepare(ox, ox + W, oy, oy + ctx.canvas.height)
    if (!tile) return
    const { image, strokes } = tile
    ctx.drawImage(image, left - ox, top - oy)
    ctx.save()
    ctx.translate(-ox, -oy)
    const b = brush(ctx)
    for (const stroke of strokes) stroke(b, t, touch)
    ctx.restore()
  }
  draw.prepare = prepare
  return draw
}
