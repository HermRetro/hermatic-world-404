import { brush } from '../../art/brush.js'
import { hull, limb, trailing } from '../../lands/kit/behind/marks.js'
import { drift, speck } from '../../lands/kit/paint/raster.js'
import { blend, palette } from './palettes.js'
import { prism } from './prism.js'
import { overlook } from './lookouts.js'
import { halo } from './light.js'
import { girth, windpine } from './pinewood.js'
import { pineLimb, spine } from './boughs.js'
import { woodcut } from './woodcut.js'
import { cabin, cable, crown, spire, waterfall } from './craft.js'

const { round, sin, cos, abs, min, max } = Math
const ink = '#101428'
const underground = (r) => r.kind === 'haul' || r.kind === 'taproot'

// All the playable art in a climb, from the underside of the upper
// bridge to the landing, shares the collision contours. Light and the
// material of the steps change along the trunk, rather than at a room edge.
function material(r, night) {
  const high = palette(r.top.site, night),
    low = palette(r.bottom.site, night)
  const tones = new Map()
  return (v) => {
    const key = round(v / 12)
    if (tones.has(key)) return tones.get(key)
    const p = { night }
    for (const key of ['near', 'mid', 'far', 'rim', 'light', 'haze', 'sky'])
      p[key] = blend(high[key], low[key], min(1, max(0, (round(v / 12) * 12) / r.height)))
    tones.set(key, p)
    return p
  }
}

// A shelf grows from a branch of the same twisting root as the wall. The
// branching stem and fine, fan-shaped gills stop below the unbroken rim.
function rootLine(side, y) {
  return side * round(176 + 12 * sin(y * 0.026) + 5 * sin(y * 0.055))
}

function bracket(b, p, a, z, y, overOpening, spring) {
  const { d, line } = b
  const n = (a + z) / 2
  const radius = (z - a) / 2
  const wide = radius > 100
  const warm = spring ? blend(p.mid, '#dc6649', 0.72) : blend(p.rim, p.near, 0.43)
  const gills = blend(p.mid, p.rim, 0.35)
  for (const s of wide ? [-1, 1] : [Math.sign(n)]) {
    const x = wide ? s * 91 : n + s * 7
    const start = y + (overOpening ? -44 : 38)
    const dx = rootLine(s, start) - x
    const runner = [
      [x + dx, start, 13],
      [x + dx * 0.83, y + (overOpening ? -14 : 28), 10],
      [x + dx * 0.52, y + 21, 8],
      [x + dx * 0.21, y + 24, 6],
      [x, y + 15, 5],
      [x - s * 3, y + 7, 4],
    ]
    limb(b, ink, runner, 2)
    limb(b, p.near, runner)
    limb(
      b,
      p.mid,
      runner.map(([a, v, w]) => [a, v - w * 0.48, w * 0.18]),
    )
    // The roots branch only under the broad cap that carries a rest.
    if (wide) {
      limb(b, p.near, [
        [x, y + 19, 5],
        [s * 59, y + 22, 5],
        [s * 33, y + 11, 3],
      ])
    }
  }
  const underside = (x) => {
    const u = (x - n) / radius
    return round(6 + (1 - u * u) * (8 + 7 * drift(x / 17, y, 3)))
  }
  for (let x = a; x <= z; x++) {
    const g = underside(x)
    d(ink, x, y, 1, g + 3)
    d(p.mid, x, y + 2, 1, g)
  }
  for (let x = a; x <= z; x++) {
    if ((x + 160) % 5 < 3) {
      const g = underside(x)
      const stem = wide ? Math.sign(x) * 56 : n
      const bend = ((x - stem) * 12) / radius
      line(gills, x, y + 5, x - bend, y + g - 1)
    }
  }
  for (let x = a; x <= z; x++) {
    const lip = round((spring ? 6 : 3) + 4 * drift(x / 13, y, 14))
    d(warm, x, y, 1, lip)
    d(p.rim, x, y, 1, 2)
    if (speck(x, y) > 0.54) d(p.light, x, y)
    if (speck(x, y, 3) > 0.86) d(p.rim, x, y + lip - 2, 2)
  }
  if (spring) {
    // The glowing spots and smaller caps echo the spring on the root
    // floor. They mark the entire launch surface even with motion off.
    for (let x = a + 6; x < z - 2; x += 11) b.disk(p.light, x, y + 4, 1 + round(speck(x, y)), 1)
    for (const side of [-1, 1]) {
      const x = n + side * (radius - 6)
      for (let j = 0; j < 2; j++) {
        const v = y - (j ? 7 : 12)
        const u = x - j * side * 7
        line(ink, x - 1, y, u - 1, v, 3)
        line(p.rim, x, y, u, v)
        b.disk(ink, u, v, 6 - 2 * j, 4 - j)
        b.disk(warm, u, v, 5 - 2 * j, 3 - j)
        d(p.light, u - 2, v - 2, 3)
      }
    }
  }
  for (let i = 0; i < (wide ? 7 : 2); i++) {
    const x = round(a + 5 + (z - a - 10) * b.rnd())
    const v = y + underside(x)
    trailing(b, x, v, 5 + b.rnd() * 9, p.mid, gills)
  }
}

// Rolling cloud lobes harden into split, translucent plates as the air
// cools. Each facet has its own angle and an occasional hanging icicle.
function floe(b, p, a, z, y, height) {
  const { d } = b
  const frozen = min(1, max(0, (0.84 - y / height) * 2.06))
  const body = blend(p.far, p.mid, 0.37 + 0.49 * frozen)
  const shade = blend(p.mid, ink, 0.34)
  const lit = blend(p.haze, p.light, 0.51)
  const snow = blend(p.rim, p.far, 0.53)
  let start = a
  while (start <= z) {
    const long = round(14 + b.rnd() * 18)
    const end = start + long + 7 >= z ? z : start + long - 1
    const phase = b.rnd()
    const peak = 0.27 + phase * 0.48
    const size = 8 + 8 * b.rnd()
    for (let x = start; x <= end; x++) {
      const u = (x - start + 0.5) / (end - start + 1)
      const taper = min(1, (x - a + 2) * 0.085, (z - x + 2) * 0.085)
      const lobe = Math.sqrt(1 - (u * 2 - 1) ** 2)
      const point = min(u / peak, (1 - u) / (1 - peak))
      const cloud = 6 + size * lobe
      const ice = 7 + size * (0.63 + point * 0.64)
      const h = round(3 + (ice * frozen + cloud * (1 - frozen)) * taper)
      const lip = round(min(h, 4 + 4 * drift(x * 0.08, y, 33)))
      d(ink, x, y, 1, h + 2)
      d(body, x, y, 1, h)
      if (frozen < 0.68) {
        d(p.far, x, y, 1, h * 0.68)
        if (u > 0.52) d(snow, x, y + h - 3, 1, 2)
      }
      if (u > peak - 0.21 && frozen > 0.24) {
        const edge = round(max(lip, h - (u - peak + 0.21) * 54 * frozen))
        d(shade, x, y + edge, 1, h - edge + 1)
      }
      if (u < 0.13 && frozen > 0.53) d(p.far, x, y + 2, 1, h - 4)
      d(snow, x, y, 1, lip)
      d(p.rim, x, y, 1, 3)
      d(lit, x, y)
    }
    if (frozen > 0.62 && phase > 0.38 && end - start > 12) {
      const x = round(start + (end - start) * peak)
      const tip = y + size + 10 + round(8 * phase)
      d(p.far, x - 1, y + 8, 3, tip - y - 12)
      d(snow, x - 1, y + 8, 1, tip - y - 9)
      d(lit, x - 1, tip - 1, 1, 2)
    }
    start = end + 1
  }
}

function gantry(b, p, a, z, y) {
  const { d, line } = b
  const stain = blend(p.near, p.rim, 0.28)
  const steel = blend(stain, p.rim, 0.36)
  const wide = z - a > 200
  const mid = (z + a) / 2
  for (const side of wide ? [-1, 1] : [Math.sign(mid)]) {
    const post = side * 152
    const tip = wide ? side * 103 : mid - 13 * side
    const end = wide ? side * 137 : mid + side * 28
    // The beam runs all the way back to the mounting plate. A knee
    // brace under the beam takes the load at the outer end of the tray.
    line(ink, tip, y + 5, post, y + 11, 5)
    line(stain, tip, y + 6, post, y + 12, 2)
    line(ink, end, y + 6, post, y + 26, 5)
    line(stain, end, y + 7, post, y + 27, 2)
    d(ink, post - 6, y + 8, 13, 24)
    d(stain, post - 4, y + 9, 9, 21)
    for (const v of [12, 26]) d(steel, post - 1, y + v, 3, 2)
  }
  d(ink, a, y, z - a + 1, 11)
  d(stain, a, y + 2, z - a + 1, 5)
  for (let x = a; x <= z; x += 13) {
    const w = min(12, z - x + 1)
    d(p.rim, x, y, w, 2)
    d(p.mid, x, y + 5, w, 2)
    if (w > 5) d(p.near, x + 3, y + 3, 3, 3)
  }
  for (const x of wide ? [a, -42, 40, z - 5] : [a, z - 5]) {
    d(ink, x, y + 2, 6, 11)
    d(steel, x + 1, y + 2, 4, 8)
    d(p.rim, x + 2, y + 4, 2, 2)
  }
}

function framework(r, night) {
  const height = r.height
  const pine = r.kind === 'vineway'
  const left = pine ? max(202, 50 + r.bottom.x - r.lookout.left) : 202
  const right = pine ? max(202, 50 + r.lookout.right - r.bottom.x) : 202
  const { b, finish } = woodcut(left + right + 1, height + 20, height, left, 16)
  const { d } = b
  const at = material(r, night)
  const root = r.kind === 'taproot'
  const mine = r.kind === 'haul'
  if (r.kind === 'prism') prism.ribs(b, r, at)
  if (pine) {
    // The walking edge has to clear the actual bark, even where the stem
    // leans away from the shaft axis. Paint downwards so a fork's collar
    // never crosses the next landing.
    const front = []
    for (const shelf of [...r.ledges].reverse()) {
      const y = round(shelf.top - r.cap.top)
      const x = r.bottom.x + spine(y)
      const w = girth(y, height) + 2
      if (shelf.left <= x + w && shelf.right >= x - w) front.push(shelf)
      else pineLimb(b, at(y), r, shelf)
    }
    windpine(b, at, r)
    for (const shelf of front) pineLimb(b, at(shelf.top - r.cap.top), r, shelf)
    return { image: finish(), left }
  }
  if (root) {
    for (const side of [-1, 1])
      for (let y = 0; y < height; y++) {
        const x = rootLine(side, y)
        const w = round(13 + 13 * drift(y * 0.018, side, 13))
        const p = at(y)
        d(ink, x - w, y, w * 2 + 1)
        d(p.near, x - w + 3, y, w * 2 - 5)
        d(p.mid, x - w + 5, y, w / 2)
        if (y % 28 < 19) d(ink, x + side * 3, y, 5)
      }
  }
  if (mine) {
    for (const s of [-1, 1])
      for (let y = 0; y < height; y += 38) {
        const p = at(y)
        d(ink, s * 152 - 7, y, 15, min(39, height - y))
        d(p.mid, s * 152 - 4, y, 4, min(38, height - y))
        d(ink, s * 152 - 10, y, 21, 6)
        d(p.far, s * 152 - 8, y, 14)
      }
  }
  // Leave headroom at the horizontal opening. The supports resume just
  // below the deck, where their feet meet the roots or trusses underneath.
  if (root || mine) {
    const { side, resting } = r.lookout
    const y = round(resting.top - r.cap.top)
    b.ctx.clearRect(side === 1 ? 141 : -202, y - 78, 61, 79)
    const p = at(y)
    if (mine) {
      d(ink, side * 152 - 13, y - 82, 26, 8)
      d(p.rim, side * 152 - 9, y - 81, 18, 2)
    } else {
      limb(b, p.near, [
        [side * 177, y - 87, 16],
        [side * 203, y - 98, 5],
      ])
    }
  }
  for (const ledge of r.perches) {
    const a = ledge.left - r.bottom.x,
      z = ledge.right - r.bottom.x
    const y = round(ledge.top - r.cap.top)
    const p = at(y)
    if (root) {
      const gap = r.lookout.resting.top - ledge.top
      bracket(b, p, a, z, y, gap > 0 && gap < 64, ledge.lift)
    } else if (mine) gantry(b, p, a, z, y)
    else if (r.kind === 'prism') prism.shelf(b, p, a, z, y, height)
    else floe(b, p, a, z, y, height)
  }
  return { image: finish(), left }
}

// Upper abutments curl back into the island or continue down a fissure.
// There is a continuous open space, wide enough for every jump, between them.
function banks(b, r, at, top, W, H) {
  if (!underground(r)) return
  const { d } = b
  // Each two-pixel cut starts on the same row of the cavern, even when
  // the camera has moved an odd number of pixels since the last frame.
  const first = 55 + 2 * max(0, Math.floor((-top - 55) / 2))
  for (let y = first; y < min(H - top, r.height); y += 2) {
    const p = at(Math.floor(y / 16) * 16)
    // The shaft ends in two tapering buttresses above the road. Flaring
    // a full-screen wall outwards here used to cover the neighbouring
    // hillside, then pop out as soon as the ladder left the screen.
    const throat = max(0, r.height - y - 186)
    if (!throat) continue

    for (const s of [-1, 1]) {
      const stone = drift(y * 0.035, s, r.height)
      const flare = min(1, max(0, (y - 142) / 165))
      const edge = round(
        155 + stone * 8 + flare * (6 + stone * 12 + sin(0.015 * y) * 9 + sin(0.008 * y) ** 2 * 47),
      )
      let x = edge
      if (s === r.lookout.side) {
        // The gallery is cut into the rock around the exact ledge it serves.
        const deck = r.lookout.resting.top - r.cap.top
        const arch = max(0, 1 - ((y - deck + 30) / 206) ** 2)
        x += round(659 * arch * arch)
        // The first pier beyond the mine headframe stands at x=227.
        // Bring the rock forward under its foot and the adjoining braces.
        if (r.kind === 'haul') {
          const foot = max(0, 1 - ((y - deck - 214) / 83) ** 2)
          x -= round(max(0, edge - 192) * foot * foot)
        }
      }
      const tail = throat * (0.19 + stone * 0.19 + throat * 0.002)
      const thick = min(W, max(0, round(min(tail, (y - 59) * 4.3))))
      if (!thick) continue
      d(ink, s * x, y, s * thick, 2)
      d(p.near, s * x, y, s * min(53, thick), 2)
      d(p.mid, s * x, y, s * min(7, thick), 2)
      for (let i = 1; i <= 6; i++) {
        const a = round(38 + 53 * i + 14 * sin(0.01 * y + i) + 44 * drift(y * 0.006, 5 * i, 3))
        if (a >= thick || a + x > W) continue
        d(p.near, s * (x + a), y, s * min(thick - a, 12 + 12 * stone), 2)
        if (stone > 0.55) d(p.mid, s * (x + a), y, s * 2, 2)
      }
    }
  }
}

// Dust follows the actual contact, including the first landing after a
// drop. Nothing changes the lip used to judge the next jump.
function footfall(b, r, at, contact, t) {
  const age = t - contact.at
  if (age < 0 || age > 0.55 || contact.site !== r.bottom.site) return
  const shelf = r.perches.find((s) => s.top === contact.y && s.left <= contact.x && contact.x <= s.right)
  if (!shelf) return
  const y = round(shelf.top - r.cap.top)
  const x = round(contact.x - r.bottom.x)
  const p = at(y)
  const u = age / 0.55
  if (r.kind === 'prism') return prism.landing(b, p, x, y, u)
  const { ctx, d } = b
  ctx.globalAlpha = (1 - u) ** 2
  if (r.kind === 'taproot') halo(ctx, x, y + 9, 23, p.light)
  for (let i = 0; i < 9; i++) {
    const side = i % 2 === 0 ? 1 : -1
    const z = speck(i, y)
    const dx = side * (6 + z * (11 + 28 * u))
    const lift = 4 * u * (1 - u) * (4 + z * 7)
    const a = x + dx
    const color = i % 3 ? p.rim : p.light
    if (r.kind === 'vineway') {
      // Loose needles spin out of the moss on the upper side.
      b.line(color, a, y - lift, a + 4 * sin(u * 8 + i), y - lift + 2)
    } else if (r.kind === 'taproot') {
      // Spores release from below the cap, then curl up in the draft.
      const v = y + 10 + 8 * sin(u * 4) - u * u * 47
      d(color, a + 6 * sin(i + u * 4), v, 2, 2)
    } else if (r.kind === 'haul') {
      d(color, a, y + 6 + 50 * u * u * z, 1, 1 + u * 3)
    } else {
      // A little gust of powder sweeps away along the frozen surface.
      d(color, a + 19 * u, y - lift - u * 11, 2 + z * u * 6)
    }
  }
  ctx.globalAlpha = 1
}

// Let the air or the spores show where a boosted jump leads. Start
// within the lit edge and finish below the destination, leaving both
// surfaces readable. In still mode the same arcs hang in the air.
function plumes(b, r, top, H, t, at) {
  const { d } = b
  const wind = r.kind === 'draft'
  for (const shelf of r.ledges) {
    if (!shelf.lift) continue
    const y = round(shelf.top - r.cap.top)
    if (top + y < 0 || top + y - shelf.lift > H) continue
    const p = at(y)
    const x = (shelf.left + shelf.right) / 2 - r.bottom.x
    const next = r.ledges[shelf.rest + 1]
    const dx = next.wide ? 0 : (next.left + next.right) / 2 - r.bottom.x - x
    const span = (shelf.right - shelf.left) * 0.38
    const height = shelf.lift - 24
    for (let i = 0; i < (wind ? 34 : 21); i++) {
      const u = (t * (wind ? 0.65 : 0.28) + i * 0.372) % 1
      const phase = i * 2.4 + u * 4
      const a = x + dx * u * u + (span - 12 * sin(u * Math.PI)) * cos(phase)
      const v = y - 4 - u * height
      if (wind) {
        for (let k = 0; k < 9; k++)
          d(k < 4 ? p.light + '9b' : p.rim + '69', a + k * sin(phase) * 0.78, v + k)
      } else {
        const size = i % 4 ? 1 : 2
        d(i % 3 ? p.rim + 'bb' : p.light, a, v, size, size)
        if (size > 1) halo(b.ctx, a, v, 9, p.light)
      }
    }
    if (wind) {
      for (let k = 0; k < 3; k++) {
        const u = (t * 0.51 + k / 3) % 1
        const w = span - 14 * sin(Math.PI * u)
        for (let i = -w; i <= w; i++) {
          const h = y - 4 - u * height + 5 * (1 - (i / w) ** 2)
          d(p.light + '9c', x + i, h)
        }
      }
    }
  }
}

function current(b, r, top, H, t, at) {
  const { d } = b
  for (let j = 0; j < 108; j++) {
    const u = (t * (32 + (j % 23)) + j * 503) % r.height
    const y = round(r.height - u)
    if (y + top < -8 || y + top > H + 7) continue
    const x = sin(j * 8.6 + y * 0.012 + t * 0.7) * (54 + (j % 87))
    const p = at(y)
    d(p.light + 'bc', x, y, 1, 2 + (j % 4))
    if (j % 7 === 0) d(p.rim, x - 2, y, 5)
  }
  for (let i = 0; i < r.ledges.length; i++) {
    const shelf = r.ledges[i],
      y = round(shelf.top - r.cap.top)
    if (y + top < -36 || y + top > H || y < r.height * 0.52) continue
    for (const side of [-1, 1]) {
      const start = side < 0 ? shelf.left : shelf.right
      const x = start - r.bottom.x
      const p = at(y)
      for (let k = 0; k < 28; k++) {
        const u = k / 28
        const v = sin(t * 2 + i) * 4
        d(p.light + 'ab', x + side * (k - 13), y + round(2 + 12 * (1 - u) ** 2 + u * v))
        if (k < 18) d(p.rim + '75', x + side * (k - 8), y + 11 + v - u * 8)
      }
    }
  }
}

// More distant landmarks pass behind the climb at a slower speed. Each
// has a fixed elevation, so turning around brings back the same view.
// Loose strands of vapour wrap the crags. Leave gaps all the way
// through the bank and let each strand draw out as the wind turns.
function mist(p, x, y, w, animate) {
  animate(
    (b, t) => {
      for (let i = 0; i < 8; i++) {
        const gust = t * 0.38 + 5 * i + x
        const u = x + w * (speck(i, y) * 1.7 - 0.85) + 22 * sin(gust)
        const v = y + (speck(x, i) - 0.5) * 26 + 4 * sin(gust * 0.53)
        const r = 19 + w * (0.09 + 0.045 * sin(gust))
        b.disk(p.haze + '27', u, v, r, 2 + (i % 3))
        b.d(p.light + '42', u - r * 0.66, v - 1, r * 1.47)
      }
    },
    y - 23,
    y + 23,
  )
}

function hangingGrove(b, p, x, y, w, animate) {
  const { d } = b
  const face = blend(p.mid, p.near, 0.44)
  const moss = blend(p.mid, p.rim, 0.39)
  const top = (i) => y - round(7 * drift(i / 35, x) + 4 * sin(i / 16))
  const roots = []
  for (let i = -w; i <= w; i++) {
    const mass = 1 - (i / w) ** 2
    const ridge = drift(i * 0.013, x, 23)
    const chip = drift(i * 0.091, y, 43)
    const h = round(mass * (18 + 77 * ridge + 17 * chip))
    if (!h) continue
    const a = x + i
    const v = top(i)
    // Broken earth under the boughs, with exposed root tips.
    d(face, a, v, 1, h)
    d(p.mid, a, v, 1, h * (0.36 + 0.35 * chip))
    d(p.far, a, v, 1, min(h, 4 + 9 * chip))
    d(moss, a, v - 1, 1, 2 + chip * 3)
    if (b.rnd() < 0.36) d(moss, a, v - 2 - 3 * chip, 1, 6)
    if (h > 12 && speck(i, x) > 0.962) {
      const length = round(7 + speck(i, y) * 34)
      roots.push([a, v + h - 3, length])
    }
  }
  animate(
    (b, t) => {
      for (const [u, v, len] of roots) {
        const dx = 0.19 * len * sin(t * 1.18 - u * 0.032)
        let a = u
        for (let j = 2; j <= len; j += 2) {
          const tip = u + dx * (j / len) ** 2 + sin(j * 0.38) * 0.76
          b.line(face, a, v + j - 2, tip, v + j)
          if (j % 6 === 0) b.d(p.far, tip - 2, v + j, 2)
          a = tip
        }
      }
    },
    y - 12,
    y + 162,
  )
  mist(p, x, y + 35, w, animate)
  return top
}

function treetops(b, p, y, animate) {
  const moss = blend(p.mid, p.far, 0.42)
  const { d, line } = b
  for (const [x, h] of [
    [-201, 157],
    [195, 248],
    [71, 109],
    [-96, 79],
  ]) {
    const top = y - h
    const stem = [
      [x, y - 16, 20],
      [x - 10, y - h * 0.33, 20],
      [x + 7, y - h * 0.5, 12],
      [x, top, 6],
    ]
    limb(b, p.mid, stem)
    limb(
      b,
      p.far,
      stem.map(([x, y, w]) => [x - w * 0.7, y, w * 0.21]),
    )
    for (const side of [-1, 1]) {
      const root = [
        [x, y - 23, 13],
        [x + side * 13, y - 9, 9],
        [x + side * 38, y + 1, 7],
        [x + side * 62, y + 18, 1],
      ]
      limb(b, p.mid, root)
      trailing(b, x + side * 38, y + 1, 50, p.mid, p.far)
      const u = x + side * 48
      limb(b, p.mid, [
        [x, top + 65, 10],
        [u, top + 31, 6],
        [u + 7, top, 3],
      ])
      crown(b, p, u, top, 52, 24)
      for (let i = 0; i < 9; i++)
        trailing(b, u + 18 * sin(i * 6), top + 8, 15 + b.rnd() * 44, p.mid, p.far)
    }
    crown(b, p, x, top - 17, 69, 34)
    if (h > 128) {
      const z = top + 87
      d(p.near, x - 45, z, 90, 5)
      d(p.rim, x - 44, z, 88)
      for (const s of [-1, 1]) line(p.mid, x, z + 35, x + s * 37, z, 5)
      cabin(b, p, x - 16, z, 43, 25, true)
    }
  }
  const a = y - 70,
    z = y - 161
  cable(b, p.mid, -163, a, 158, z, 29)
  animate(
    (b, t) => {
      const u = 0.5 + sin(t * 0.28) * 0.5
      const x = -163 + 321 * u
      const v = a + (z - a) * u + 116 * u * (1 - u)
      // The little courier moves with the pulley, lagging under the
      // cable on take-off and swaying back as it comes to rest.
      const swing = sin(t * 0.28) * 2 + sin(t * 1.4) * 0.8
      const seat = round(x + swing),
        deck = round(v + 9)
      b.disk(p.near, x, v, 3)
      b.line(p.near, x - 1, v, seat - 4, deck, 2)
      b.line(p.near, x, v, seat + 3, deck, 2)
      b.d(p.near, seat - 10, deck, 21, 3)
      b.d(moss, seat - 8, deck + 2, 17, 11)
      b.d(p.near, seat - 8, deck + 10, 17, 3)
      for (const dx of [-6, 1]) b.d(p.light, seat + dx, deck + 3, 5, 6)
      halo(b.ctx, seat, deck + 5, 19, p.light)
    },
    y - 183,
    y - 24,
  )
}

function glacier(b, p, x, y, h) {
  const { d } = b
  const far = blend(p.far, p.haze, 0.36)
  const snowcap = blend(p.light, far, 0.39)
  const edgeLight = blend(p.rim, far, 0.26)
  const ice = blend(p.far, p.rim, 0.44)
  const crag = (i) =>
    round((1 - abs(i / h)) * (h * 0.71 + 29 * drift(i * 0.047, 4, y) + 6 * drift(i * 0.23, 7, h)))
  const summit = crag(0)
  const slope = 1.65 + speck(x, y) * 0.93
  for (let i = -h; i < h; i++) {
    const ridge = crag(i)
    const top = y - ridge
    // The peaks are wind-carved icebergs. Carry broken, hanging
    // fractures below the snow line instead of ending on a straight cut.
    const taper = 1 - (i / h) ** 2
    const crack = drift(i * 0.083, h, 22)
    const keel = round(taper * (10 + 13 * crack + 47 * drift(i * 0.023, h, y)))
    const base = max(1, ridge + keel)
    d(p.far, x + i, top, 1, base)
    const edge = max(1, round(base - keel * (0.37 + crack * 0.46)))
    if (crack > 0.54) d(ice, x + i, top + edge, 1, base - edge)
    const snow = round(ridge * (0.16 + 0.18 * drift(i * 0.08, y)))
    d(far, x + i, top, 1, edge)
    d(snowcap, x + i, top, 1, snow)
    // The sunlit spur runs diagonally from the summit into the fog.
    // Break it into small snow chutes instead of splitting the mountain in half.
    if (i <= 0) continue
    const chute = min(i, 18) * (drift(i * 0.08, h) - 0.44)
    const shade = min(base, round(ridge - summit + i * slope + chute))
    if (shade <= 0) continue
    const face = round((ridge * 0.95 + 8) * drift(i * 0.026, h))
    d(p.far, x + i, top, 1, shade)
    d(ice, x + i, top, 1, min(shade, face))
    d(edgeLight, x + i, top, 1, min(shade, snow))
  }
}

// Bank into the rising air. Both corners turn around the spar and the
// bows follow the change of direction down the tail a moment later.
function kite(b, p, x, y, t) {
  const wind = t * 0.74 + x
  const u = x + 34 * sin(wind)
  const v = y + 19 * cos(wind * 0.57) + 3 * sin(t * 1.73 + x)
  const lean = 5 * cos(wind) + 1.7 * sin(wind * 1.9)
  const point = [u + lean, v - 13]
  const tip = [u - lean, v + 13]
  const left = [u - 19, v - 3 - lean]
  const right = [u + 20, v - 3 + lean]
  hull(b, p.mid, [left, point, right, tip])
  hull(b, p.rim, [left, point, tip])
  hull(b, p.far, [tip, left, [u, v]])
  b.line(p.light, ...left, ...point)
  b.line(p.mid, ...point, ...tip)
  let a = tip[0]
  for (let j = 1; j <= 40; j++) {
    const sway = (sin(t * 3.2 + x - j * 0.17) - cos(wind - j * 0.041)) * 0.22 * j
    const end = tip[0] + sway
    b.line(p.light, a, tip[1] + j - 1, end, tip[1] + j)
    if (j % 15 === 7) {
      b.line(p.mid, end - 3, tip[1] + j - 2, end + 3, tip[1] + j + 1, 2)
      b.line(p.rim, end - 3, tip[1] + j + 1, end + 3, tip[1] + j - 2)
    }
    a = end
  }
}

function sky(b, r, height, at, animate) {
  const p = at(r.height * 0.51)
  if (r.kind === 'vineway') {
    treetops(b, p, height - 319, animate)
    hangingGrove(b, p, 0, height - 315, 278, animate)
    for (const [x, y, w] of [
      [247, 271, 113],
      [-241, 304, 90],
    ]) {
      const top = hangingGrove(b, p, x, y, w, animate)
      for (const dx of [-39, 7, 49]) {
        b.pine(x + dx, top(dx) + 2, 57 + speck(x + dx, 16) * 44, p.mid, p.far)
      }
    }
    // Pine seeds carry on rising above the final treetops.
    for (let n = 0; n < 21; n++)
      animate((b, t) => {
        const y = height - 230 - ((n * 164 + t * 26) % (height - 406))
        const x = sin(n * 12 + t * 0.24) * 312 + 22 * cos(y * 0.033 + n)
        const w = sin(t * 3.4 + n) * 4
        b.line(p.rim, x - w, y - 2, x + w, y + 1)
        b.d(p.light, x, y, 2)
      })
  } else {
    for (const [x, y, h] of [
      [-183, 377, 194],
      [201, 491, 157],
      [-140, 686, 124],
      [171, 663, 205],
      [299, 608, 89],
    ]) {
      const light = at((y * r.height) / height)
      glacier(b, light, x, y, h)
      mist(light, x, y + 3, h, animate)
    }
    // The last pair of survey kites ride the rising air beneath the ice.
    for (const [x, y] of [
      [-97, 411],
      [169, 324],
    ])
      animate((b, t) => kite(b, p, x, y, t), y - 42, y + 79)
  }
  for (let n = 0; n < 14; n++) {
    const y = 161 + speck(n, 10) * (height - 475)
    animate((b, t) => {
      const x = sin(n * 3 + t * 0.09) * 361
      b.d(p.light + '40', x - 36, y, 72)
      b.d(p.light + '25', x - 19, y - 2, 66)
    })
  }
}

function grotto(b, r, height, at, animate) {
  const rock = r.kind === 'haul'
  const p = at(r.height * 0.44)
  const { d, line } = b
  for (const s of [-1, 1]) {
    const x = s * 123
    const floor = height - 322 + (s < 0 ? 33 : 0)
    if (rock) {
      for (const y of s < 0 ? [229, 458, 748] : [318, 808]) {
        const u = x + s * 41 * sin(y)
        // Each vein joins the wall beyond the timberwork. A dark seam
        // follows the underside of the ledge that carries the crystals.
        hull(b, p.mid, [
          [u, y + 53],
          [s * 227, y + 22],
          [s * 303, y + 3],
          [s * 338, y + 99],
          [s * 199, y + 96],
          [u, y + 72],
        ])
        hull(b, p.near, [
          [u, y + 71],
          [s * 204, y + 74],
          [s * 287, y + 54],
          [s * 371, y + 20],
          [s * 454, y + 41],
          [s * 299, y + 107],
          [s * 206, y + 113],
          [u, y + 86],
        ])
        spire(b, p, u, y + 54, 48, 116, -s * 32)
        spire(b, p, u + 32, y + 69, 26, 77, 21)
        spire(b, p, u - 47, y + 68, 22, 81, -16)
        hull(b, p.mid, [
          [u - 57, y + 40],
          [u + 66, y + 44],
          [u + 44, y + 61],
          [u + 3, y + 94],
          [u - 42, y + 77],
        ])
        animate((b, t) => {
          // A reflection catches each face in turn, following its slope.
          const v = (t * 0.39 + y) % 3
          if (v >= 1) return
          const a = u - 32 * s * (1 - v)
          const h = y - 60 + v * 98
          b.ctx.globalAlpha = sin(v * Math.PI) * 0.82
          halo(b.ctx, a, h, 28, p.light)
          b.line(p.light, a - 4, h, a + 4, h)
          b.line(p.light, a, h - 6, a, h + 6)
          b.ctx.globalAlpha = 1
        })
      }
      for (const v of [-20, 23]) {
        line(p.mid, x + v, 158, x + v, floor, 4)
        for (let y = 167; y < floor - 12; y += 39) {
          line(p.mid, x + v, y, x - v, y + 35, 2)
          d(p.far, x - 25, y, 55, 3)
        }
      }
      // Cantilevers at both terminals anchor the hoist to the rock.
      for (const y of [154, floor]) {
        d(p.mid, x - 32, y - 3, 65, 11)
        d(p.mid, x, y - 3, s * 210, 9)
        line(p.mid, x, y + 2, x + 119 * s, y + 56, 7)
        line(p.far, x + 35 * s, y + 5, x + s * 77, y + 32, 2)
      }
      animate((b, t) => {
        const phase = 0.5 + s * 0.5 * cos(t * 0.19 + 0.7)
        const y = round(168 + phase * (floor - 214))
        b.d(p.near, x, 161, 2, y - 161)
        // The two ore lifts counterbalance each other. The painted
        // pulley turns with its own cable and brakes at each terminal.
        const roll = (s * (y - 161)) / 8
        const pivot = x + s * 8
        b.disk(p.near, pivot, 158, 10)
        b.disk(p.far, pivot, 158, 7)
        for (let i = 0; i < 3; i++) {
          const a = roll + 2.0944 * i
          b.line(p.near, pivot, 158, pivot + cos(a) * 8, 158 + sin(a) * 8, 2)
        }
        b.d(p.near, x - 16, y, 33, 35)
        b.d(p.far, x - 14, y + 2, 29, 3)
        b.d(p.light, x - 9, y + 7, 18, 8)
        b.d(p.mid, x - 1, y + 3, 3, 14)
        for (const j of [-1, 1]) {
          b.line(p.mid, x - j * 12, y + 18, x + j * 12, y + 31, 2)
          b.d(p.mid, x + j * 17 - 2, y + 6, 5, 23)
        }
        b.d(p.mid, x - 19, y + 32, 39, 3)
        halo(b.ctx, x, y + 13, 24, p.light)
      })
    } else {
      // Roots find the water in fissures. Each run of water breaks on
      // the next shelf and throws a few bright drops into the chamber.
      const shelf = (j) => x + sin(j * 51) * 41
      for (let i = 0; i < 4; i++) {
        const u = shelf(i)
        const y = 170 + i * 127 + (s < 0 ? 31 : 0)
        limb(b, p.mid, [
          [u + 144 * s, y - 101, 3],
          [u + 50 * s, y - 23, 14],
          [u - 2, y, 12],
          [u - s * 51, y + 66, 9],
          [u + 13, y + 153, 2],
        ])
        for (let j = 0; j < 7; j++) trailing(b, u + j * 7 * s, y + 4, 12 + b.rnd() * 43, p.mid, p.far)
        // Each cascade falls into a hollow in the next mushroom shelf.
        b.disk(p.near, u, y + 17, 44, 9)
        b.disk(p.far, u, y + 14, 43, 5)
        b.disk(p.mid, u, y + 13, 37, 3)
        for (let j = -29; j <= 29; j += 5) b.line(p.far, u + j, y + 19, u + j * 0.8, y + 24)
        // Feed each cascade into a pool on the next root. The last
        // shelf catches the flow and releases only a few drops below.
        if (i < 3) {
          const tip = round((u + shelf(i + 1)) / 2) - 6
          animate(
            (b, t) => {
              waterfall(b, p, tip, y + 18, y + 141, 13, t + i * 0.26)
              const age = (t * 0.78 + i * 0.36) % 1
              const span = 5 + age * 18
              b.ctx.globalAlpha = 1 - age
              b.d(p.rim, tip + 6 - span, y + 141, span * 2)
              b.ctx.globalAlpha = 1
              halo(b.ctx, tip + 6, y + 138, 19, p.light)
            },
            y,
            y + 162,
          )
        } else {
          b.disk(p.far, u, y + 13, 34, 4)
          animate((b, t) => {
            for (let j = 0; j < 6; j++) {
              const age = (t * 0.55 + j * 0.27) % 1
              const dx = u + sin(j * 16) * 29
              b.d(p.rim + 'a5', dx, y + 20 + age * age * 52, 1, 3)
            }
          })
        }
      }
    }
  }
  for (let i = 0; i < 47; i++)
    animate((b, t) => {
      const y = 171 + ((i * 53 + t * 12) % (height - 475))
      b.d(p.rim + 'a6', sin(i * 17 + y * 0.011) * 146, y, 2)
    })
}

function depth(r, at) {
  // Distant peaks drift with the valley rather than keeping pace
  // with the lip of the ice shelf during a long fall.
  const speed = r.kind === 'draft' ? 0.62 : 0.78
  const height = round(r.height * speed)
  const { b, finish } = woodcut(944, height, 13357 + r.height, 472)
  const strokes = []
  const scene = r.kind === 'prism' ? prism.scenery : underground(r) ? grotto : sky
  // Long falls and fine roots are expensive to animate. Skip their
  // strokes as soon as both ends leave the view, keeping the same clock.
  scene(b, r, height, at, (paint, from = -Infinity, to = Infinity) => {
    strokes.push({ paint, from, to })
  })
  const image = finish()
  return (ctx, x, top, t) => {
    ctx.save()
    const y = round(ctx.canvas.height * 0.5 + (top - ctx.canvas.height * 0.5) * speed)
    ctx.translate(round(ctx.canvas.width / 2 + (x - ctx.canvas.width / 2) * 0.53), y)
    ctx.drawImage(image, -472, 0)
    const ink = brush(ctx)
    for (const { paint, from, to } of strokes)
      if (y + from < ctx.canvas.height && y + to >= 0) paint(ink, t)
    ctx.restore()
  }
}

export function vertical() {
  const shafts = new Map()
  return function draw(ctx, path, ox, oy, W, night, t, climb = null, landing = null) {
    const H = ctx.canvas.height
    const b = brush(ctx)
    // A whole shaft includes the landscape at both ends and its lookout.
    // Keep it while either mouth is nearby, then release the tall sheets.
    // Two mouths can share the same road. Keep their independent
    // canvases while both are visible so a turn cannot rebuild either.
    const near = (s) => s.site.path === path && s.x > ox - W - 520 && s.x < ox + 2 * W + 520
    for (const [r, scene] of shafts)
      if (scene.night !== night || (!near(r.bottom) && !near(r.top))) shafts.delete(r)
    for (const stop of path.stops) {
      const r = stop.climb
      if (!r) continue
      // Give each depth the original eye position. Rounding a second
      // time after scaling an integer leads to stuttering at low speed.
      const x = stop.x - round(ox)
      const margin = underground(r) ? W + 384 : 207
      if (climb !== r && (x < -margin || x > W + margin)) continue
      const top = stop === r.top ? stop.y : r.cap.top
      const y = round(top) - round(oy)
      if (y - 16 > H || y + r.height < 0) continue
      let shaft = shafts.get(r)
      if (!shaft) {
        shaft = { night, at: material(r, night) }
        shafts.set(r, shaft)
      }
      const { at } = shaft
      // Far roots and glints enter the top edge before the player
      // reaches the first shelf. Never switch these on halfway through.
      if (y + r.height > 150) {
        shaft.landscape ??= depth(r, at)
        shaft.landscape(ctx, stop.x - ox, top - oy, t)
      }
      const deck = y + round(r.lookout.resting.top - r.cap.top)
      if (deck >= -280 && deck <= H + 360) shaft.vista ??= overlook(r, at)
      shaft.vista?.(ctx, stop.x - ox, top - oy, t, false)
      ctx.save()
      ctx.translate(x, y)
      banks(b, r, at, y, W, H)
      if (climb === r || (x >= -202 && x <= W + 202)) {
        shaft.frame ??= framework(r, night)
        ctx.drawImage(shaft.frame.image, -shaft.frame.left, -16)
      }
      if (r.kind === 'draft') current(b, r, y, H, t, at)
      if (r.kind === 'draft' || r.kind === 'taproot') plumes(b, r, y, H, t, at)
      if (climb === r && landing) footfall(b, r, at, landing, t)
      ctx.restore()
      shaft.vista?.(ctx, x, y, t, true)
    }
  }
}
