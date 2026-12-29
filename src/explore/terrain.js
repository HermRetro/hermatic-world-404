import { frontage, openingArt } from './hollows/marks.js'
import { bank as riverBed } from './journeys/river.js'
import { brush } from '../art/brush.js'
import { decking } from './footings.js'
import { woodcut } from './scenery/woodcut.js'
import { drift, speck } from '../lands/kit/paint/raster.js'
import { roofOf, vault } from './scenery/vaults.js'
import { hull, trailing } from '../lands/kit/behind/marks.js'
import { blend, palette } from './scenery/palettes.js'
import { districtAt } from './routes.js'
import { trees, upperWalk } from './supports.js'
import { barriers } from './barriers.js'
import { outcrop } from './outcrops.js'
import { crossingArt } from './climbs.js'
import { sidings } from './scenery/railway.js'
import { quayside } from './quays.js'
import { upward } from './walk.js'

const { round, sin } = Math
const dark = '#101327'
const mortar = new Set(['vault', 'paper', 'ruin'])
const footbridges = new Set([
  'harbour',
  'shore',
  'coast',
  'amber',
  'sunset-lake',
  'marsh',
  'basin',
  'cloud',
  'edge',
])
const viaducts = new Set([
  'rail',
  'sleeper',
  'twilight-ruins',
  'observatory',
  'silent',
  'undercroft',
  'drowned',
])

// The same surface function gives every plank, rung, stone and boot its height.
function bridge(b, p, ground, a, z, raised = false) {
  const depth = ground.site.depth
  const { d, line } = b
  const floor = (x) => round(ground.surface(x))
  const masonry = viaducts.has(p.id)
  const material = blend(p.mid, p.rim, 0.45)
  const wood = blend(p.near, p.rim, 0.26)
  const rope = blend(p.near, p.rim, 0.48)
  const bays = Math.max(1, round((z - a) / (masonry ? 116 : 158)))
  const joint = (i) => round(a + ((z - a) * i) / bays)
  const crown = masonry && !raised
  const shaft = ground.site.stops.find((s) => s.climb?.top === s && s.ground === ground)
  const gates = ground.site.stops.filter((s) => s.ground === ground && s.site !== s.to.site)
  for (let i = 0; i < bays; i++) {
    const left = joint(i),
      right = joint(i + 1)
    const high = floor(left)
    const r = (right - left) / 2
    if (crown)
      for (let x = left; x < right; x++) {
        const y = floor(x)
        const u = (x - left) / r - 1
        const h = 11 + round(r * 0.68 * (1 - Math.sqrt(1 - u * u)))
        d(dark, x, y, 1, h)
        d(wood, x, y + 3, 1, h - 7)
        d(material, x, y + h - 5)
      }
    if (!raised && i > 0 && (!shaft || Math.abs(shaft.x - left) > 164)) {
      const w = masonry ? 15 : 7
      d(dark, left - (w >> 1), high + 6, w, depth - high)
      d(wood, left - (w >> 1) + 2, high + 6, w - 4, depth - high)
      d(material, left - (w >> 1) + 2, high + 6, 1, 19)
      if (!masonry) {
        line(dark, left, high + 28, left + 21, floor(left + 21) + 8, 3)
        line(dark, left, high + 28, left - 22, floor(left - 22) + 8, 3)
      }
    }
    if (footbridges.has(p.id) && !raised) {
      // A thin, low rope behind the deck. Leave a clear gap at boarding points.
      for (let x = left; x <= right; x++) {
        const u = (x - left) / (right - left)
        const y = floor(x) - 19 + round(u * (1 - u) * 28)
        if (gates.some((s) => Math.abs(x - s.x) < (s.opening ?? 44))) continue
        d(rope, x, y)
        if ((x - left) % 27 === 0 || gates.some((s) => Math.abs(x - s.x) === (s.opening ?? 44)))
          d(wood, x, y, 1, floor(x) - y)
        if (x === left || x === right) {
          d(dark, x - 2, y - 4, 4, floor(x) - y + 4)
          d(material, x - 1, y - 4, 2, floor(x) - y + 4)
          d(p.rim, x - 2, y - 4, 4)
        }
      }
    }
  }
  decking(b, p, a, z, floor, masonry, raised)
}

// Broken strata catch just enough light to give a bank thickness. The
// occasional clump or trailing root belongs to the lip, never to the air.
function bank(b, p, x, y, stone, room, stratum) {
  const { d, rnd } = b
  const { base, wall, dirt, edge, depth } = stone
  const block = mortar.has(p.country)
  const u = drift(x * 0.027, 2, stratum)
  const lip = round(4 + u * 9 + rnd() * 3)
  const face = round((0.2 + drift(x * 0.008, 0, stratum)) * 61)
  d(base, x, y, 1, depth - y)
  d(wall, x, y, 1, lip + face)
  d(p.near, x, y, 1, lip + round(5 * u))
  d(dirt, x, y, 1, lip)
  d(edge, x, y, 1, round(3 + u * 2))
  d(p.rim, x, y, 1, 2)
  if (block) {
    const brick = x % 22 === 0
    if (brick) d(wall, x, y + 1, 1, lip + 4)
    if (x % 3) d(p.near, x, y + 6)
  } else {
    if (rnd() < 0.58) d(wall, x, y + lip - 3, 1, 1 + rnd() * 6)
    if (rnd() < 0.38) d(edge, x, y - 1, 1, 2)
    if (rnd() < 0.16) d(p.light, x, y)
  }
  if (room && x % 34 === 0 && u > 0.54) {
    const v = y + 24 + rnd() * 43,
      w = 6 + rnd() * 14
    hull(b, base, [
      [x - w, v],
      [x - 3, v - 7],
      [x, v - 7],
      [x, v],
    ])
  }
  if (room && x % 15 === 0 && speck(x, 1, p.seed) > 0.49) {
    const v = y + 16 + rnd() * 31
    d(p.near, x - 3, v, 3, 3)
    d(dirt, x - 3, v, 2)
  }
}

function grasses(b, p, floor, x) {
  const { d, line, rnd } = b
  const size = 5 + rnd() * 11
  const green = blend(p.rim, p.mid, 0.52)
  const rocky = ['cave', 'vault', 'peaks', 'paper', 'ruin'].includes(p.country)
  for (let i = 0; i < 12; i++) {
    const u = round(x + (rnd() - 0.5) * size * 3)
    const y = floor(u)
    const h = round(rnd() * size * 0.6 + 1)
    if (rocky) {
      d(p.mid, u, y - h / 2, 4, h / 2 + 1)
      d(green, u, y - h / 2, 3)
    } else {
      const end = u + (rnd() - 0.6) * h
      line(i % 2 ? p.near : green, u, y, end, y - h)
      if (i % 4 === 0) d(p.rim, end, y - h, 2)
    }
  }
}

function ladder(b, p, s) {
  const { d } = b
  const top = round(s.to.y),
    bottom = round(s.y)
  for (const offset of [-9, 7]) {
    const x = s.x + offset
    const low = round(s.ground.surface(x))
    d(dark, x - 1, top - 9, 5, low - top + 10)
    d(p.near, x, top - 8, 3, low - top + 8)
    d(p.rim, x, top - 8, 1, low - top + 8)
    d(p.light, x - 1, top - 9, 4, 3)
  }
  for (let y = top; y < bottom - 4; y += 8) {
    d(dark, s.x - 7, y, 15, 4)
    d(p.rim, s.x - 6, y, 13, 1)
    d(blend(p.rim, p.near, 0.38), s.x - 6, y + 1, 13, 1)
  }
}

// Taper the broken ends of the bank down into the ravine. Only the edge
// touching the deck is sharp. Growth, faults and shadow all follow the rock.
function abutment(b, p, x, y, dir, depth) {
  const { d, rnd } = b
  const face = blend(p.near, dark, 0.48)
  const edge = blend(p.near, p.rim, 0.16)
  for (let i = 5; i < depth - y; i++) {
    const chip = drift(i * 0.071, x, p.seed)
    const reach = Math.min(34, Math.round(2 + 18 * chip + Math.min(9, i * 0.12) + sin(i * 0.145) * 2))
    const u = x + dir * reach
    const a = dir < 0 ? u : x - 1
    d(i < 31 ? face : dark, a, y + i, reach + 2)
    d(p.near, Math.min(u, u - dir * 3), y + i, 4)
    if (i < 22 || rnd() < 0.11) d(i < 22 ? edge : face, u, y + i, 2)
  }
}

// A lower walk cuts a real opening through the bank. The moving scenery
// remains visible between supports and through gaps below the deck.
function gallery(b, p, w, road) {
  if (w.bay) {
    quayside(b, p, w, w.site.depth)
    for (const [left, right] of w.bay.bridges) bridge(b, p, road, left, right, true)
    return
  }
  const { d, ctx } = b
  const { left, right, surface } = w
  const depth = w.site.depth
  const roof = (x) => roofOf(w, x)
  const floor = (x) => round(surface(x))
  const lining = blend(p.mid, p.near, 0.68)
  for (let x = left; x <= right; x++) {
    const y = roof(x),
      end = floor(x)
    ctx.clearRect(x, y, 1, depth - y)
    const n = Math.min(w.west ? Infinity : x - left, w.east ? Infinity : right - x)
    const lip = round(8 + drift(x * 0.06, 5, p.seed) * 6 + Math.max(0, 1 - n / 94) ** 2 * 64)
    d(lining, x, y, 1, lip + 7)
    d(dark, x, y, 1, lip)
    if (w.bank != null && x < w.bank) continue
    if (riverBed(b, w, x, depth)) continue
    const bank = round(7 + drift(x * 0.047, 0, p.seed) * 12)
    d(p.near + '99', x, end - bank, 1, bank)
    d(dark, x, end, 1, depth - end)
    d(p.rim, x, end, 1, 2)
    d(p.mid, x, end + 2, 1, 4)
    if (x % 18 === 0) d(dark, x, end + 1, 1, 6)
  }
  if (!w.west) abutment(b, p, left, roof(left), 1, depth)
  if (!w.east) abutment(b, p, right, roof(right), -1, depth)
  if (!road.below) bridge(b, p, road, left, right, true)
  else {
    for (let x = left; x <= right; x++) {
      d(p.rim, x, roof(x), 1, 2)
      d(p.mid, x, roof(x) + 2, 1, 4)
      if (x % 18 === 0) d(dark, x, roof(x) + 1, 1, 6)
    }
  }
}

// Open the actual rim of the platform. Only the long lifts run out
// through the underside of the road. A local winch has a second floor.
function socket(b, p, stop, depth) {
  const { x, kind } = stop
  const y = round(stop.y)
  const { ctx, d } = b
  if (kind === 'lift' && !upward(stop)) {
    ctx.clearRect(x - 29, y, 59, depth - y)
    const lining = blend(dark, p.near, 0.46)
    d(lining, x - 29, y, 59, depth - y)
    for (const side of [-1, 1]) {
      const u = x + side * 31
      d(dark, u - 4, y, 9, depth - y)
      d(p.mid, u - 1, y, 3, depth - y)
      for (let v = y + 7; v < depth; v += 38) {
        d(dark, u - 6, v, 13, 9)
        d(p.mid, u - 6, v, 13, 2)
        d(p.rim, u - 2, v + 4, 4, 2)
      }
    }
  } else if (kind === 'winch' && !upward(stop)) {
    ctx.clearRect(x - 23, y, 47, Math.min(24, round(stop.to.y) - y))
  } else if (kind === 'train' || kind === 'cart') {
    const half = kind === 'train' ? 35 : 25
    ctx.clearRect(x - half, y, 2 * half + 1, 11)
  }
}

function* tile(site, p) {
  const motion = []
  const move = (stroke) => motion.push(stroke)
  const floors = [site.floor, ...site.walks, ...site.shelves, ...site.obstacles.flatMap((o) => o.pieces)]
  const head = (site.id === 'underside' ? 410 : 65) - Math.floor(Math.min(...floors.map((w) => w.top)))
  const depth = Math.ceil(Math.max(...floors.map((w) => w.bottom))) + 250
  const { b, finish } = woodcut(
    site.right - site.left,
    head + depth,
    953 + p.seed * 173,
    -site.left,
    head,
  )
  const { ctx } = b
  const floor = (x) => round(site.floor.surface(x))
  function strata(p) {
    return {
      depth,
      base: blend(dark, p.near, 0.12),
      wall: blend(dark, p.near, 0.55),
      dirt: blend(p.near, p.rim, 0.16),
      edge: blend(p.near, p.rim, 0.51),
    }
  }
  const stone = strata(p)
  // Root flares sit behind the bank so the walkable rim runs in front.
  trees(b, p, site)
  yield
  const start = site.left === site.path.left ? site.left + 18 : site.left
  const end = site.right === site.path.right ? site.right - 18 : site.right
  const solid = (x) => !site.spans.some(([a, z]) => x >= site.left + a && x < site.left + z)
  // Water beneath a bridge gives way to bedrock. A deep passage at
  // the edge of a district must never look back out through the sky.
  for (let x = site.left; x < site.right; x++) {
    if (x % 480 === 0) yield
    const seam = round(floor(x) + 158 + drift(x * 0.016, 1, 5) * 16 + drift(x * 0.057, 4, 16) * 5)
    if (seam + 12 < depth) {
      b.d(stone.wall, x, seam, 1, depth - seam)
      b.d(stone.base, x, seam + 12, 1, depth - seam - 12)
    }
  }
  for (let x = start; x < end; x++) {
    if (x % 160 === 0) yield
    if (!solid(x)) continue
    const edge = Math.min(x - start, end - x - 1)
    let tone = p
    if (edge < 210) {
      const next = districtAt(site.path, x < start + 210 ? start - 1 : end + 1)
      if (next !== site) {
        const u = 0.5 * (1 - edge / 210) ** 2
        const q = palette(next, p.night)
        tone = {
          ...p,
          country: speck(Math.floor(x / 13), 3) < u ? q.country : p.country,
          near: blend(p.near, q.near, u),
          rim: blend(p.rim, q.rim, u),
          light: blend(p.light, q.light, u),
        }
      }
    }
    bank(b, tone, x, floor(x), tone === p ? stone : strata(tone), solid(x - 23), site.path.row + 81)
  }
  for (const [x, dir] of [
    [start, -1],
    [end, 1],
  ]) {
    if ((x === start && start > site.left) || (x === end && end < site.right))
      abutment(b, p, x, floor(x), dir, depth)
  }
  for (const [a, z] of site.spans) {
    yield
    for (const [x, dir] of [
      [site.left + a, 1],
      [site.left + z, -1],
    ])
      abutment(b, p, x, floor(x), dir, depth)
    bridge(b, p, site.floor, site.left + a, site.left + z)
  }
  for (let x = start + 58; x < end - 48; x += round(86 + b.rnd() * 155)) {
    if (!solid(x - 25) || !solid(x + 25) || site.stops.some((s) => Math.abs(x - s.x) < 53)) continue
    if (site.buildings.some((b) => x > b.left - 15 && x < b.right + 15)) continue
    grasses(b, p, floor, x)
  }
  const openings = []
  for (const w of site.walks) {
    yield
    if (w.below) {
      // The flooded cutting continues below the railway past the end
      // of the walkable rock. Its contour only bounds the walking side.
      const room = w.chasm ? { ...w, bank: w.left, left: w.chasm } : w
      gallery(b, p, room, w.support)
      if (!w.bay) openings.push(vault(room, p))
    } else upperWalk(b, p, w, bridge, move)
  }
  yield
  for (const w of site.shelves) outcrop(b, p, w, site.floor)
  for (const { steps } of site.steps) for (const step of steps) outcrop(b, p, step, step.support)
  barriers(b, p, site, move)
  yield
  for (const s of site.stops) crossingArt(b, p, s, ladder)
  for (const s of site.stops) socket(b, p, s, depth)
  // Cut the shaft after the load-bearing pieces, including the narrow
  // steps over the gap. The west side of Prism Falls reaches across the
  // district boundary. Keep the same cut and noise on both sides.
  const mouths = site.path.stops.filter(
    (s) =>
      s.climb?.top === s &&
      (s.site === site || (s.kind === 'prism' && s.x > site.left - 910 && s.x < site.right + 910)),
  )
  const caverns = site.walks.filter((w) => w.excavation)
  for (const s of mouths) {
    const crystal = s.kind === 'prism'
    const ice = crystal || s.kind === 'draft'
    const island = ice || s.kind === 'vineway'
    const tones = palette(s.site, p.night)
    for (let x = site.left; x < site.right; x++) {
      const offset = Math.abs(x - s.x)
      const y = floor(x)
      if (offset <= 163) {
        ctx.clearRect(x, y + 9, 1, depth - y)
      } else if (island) {
        const ridge = drift(x * 0.021, 12, tones.seed)
        const lip = drift(x * 0.14, 18, tones.seed)
        const tooth = ice ? (x + 19000) % 29 : sin(x * 0.17) * 4
        const edge = crystal ? 910 - offset : Math.min(x - site.left, site.right - 1 - x)
        const shoulder = Math.max(0, 1 - edge / 348)
        const u = Math.min(1, (offset - 163) / 93)
        const drop = 36 + 54 * ridge + 16 * lip + tooth + 316 * shoulder ** 2
        let underside = round(y + 9 + (drop - 9) * u * u * (3 - 2 * u))
        // A hanging glacier can be hollow. Preserve its lower shelf,
        // and taper the ice back into the island on either side.
        for (const w of caverns) {
          const edge = Math.max(0, w.left - x, x - w.right)
          if (edge > 400) continue
          const bed = w.surface(Math.max(w.left, Math.min(w.right, x)))
          underside = Math.max(underside, round(bed + drop * 0.78 - 1.25 * edge))
        }
        if (underside >= depth) continue
        ctx.clearRect(x, underside, 1, depth - underside)
        const thickness = Math.min(18, underside - y - 6)
        const band = Math.min(8, thickness)
        b.d(dark, x, underside - thickness, 1, thickness)
        b.d(tones.near, x, underside - band, 1, band)
        b.d(ice ? tones.mid : stone.wall, x, underside - 3, 1, 3)
        if (ice && x % 11 === 0) b.d(tones.rim, x, underside, 1, 2 + lip * 15)
        if (!ice && speck(x, 57) > 0.965) trailing(b, x, underside - 3, 13 + ridge * 44, p.near, p.mid)
      } else {
        // The undercut returns to the cavern wall before the bottom
        // of the terrain tile can come into view.
        // A shaft is a local opening. Deep galleries farther down the
        // road must retain their floors and the steps built above them.
        const returnToRock = Math.max(0, offset - 425) * 0.7
        const bottom = round(
          s.y + 153 + Math.min(120, (offset - 163) * 0.81) + returnToRock + 11 * drift(x * 0.058, 4, 72),
        )
        if (bottom < depth) ctx.clearRect(x, bottom, 1, depth - bottom + 2)
      }
    }
  }
  return { image: finish(), head, openings, motion, open: mouths.length > 0 }
}

export function terrain() {
  const banks = new Map()
  // Prepare the next screen in small strips while the player approaches.
  // A restored save or a warp may need the complete image immediately.
  function bankFor(site, night, visible) {
    const p = palette(site, night)
    const entry = banks.get(p) ?? { work: tile(site, p), picture: null }
    banks.delete(p)
    if (banks.size >= 3) banks.delete(banks.keys().next().value)
    banks.set(p, entry)
    if (!entry.picture) {
      do {
        const next = entry.work.next()
        if (next.done) entry.picture = next.value
      } while (visible && !entry.picture)
    }
    return entry.picture
  }
  function prepare(stop, night, radius = 0) {
    bankFor(stop.site, night, false)
    if (radius)
      for (const site of stop.site.path.sites) {
        if (site === stop.site || site.left > stop.x + radius || site.right < stop.x - radius) continue
        bankFor(site, night, false)
      }
  }
  function paint(
    ctx,
    path,
    ox,
    oy,
    W,
    night,
    t,
    { touch = null, aboard = null, track = null, finds = null } = {},
  ) {
    const visible = []
    for (const site of path.sites) {
      const gap = Math.max(ox - site.right, site.left - ox - W)
      if (gap > 360) continue
      const picture = bankFor(site, night, gap <= 0)
      if (gap > 0) continue
      const { openings } = picture
      for (const draw of openings) draw(ctx, ox, oy, W, t, touch?.site === site ? touch : null)
      // Recess the routes into their walls. The actual ground, ledges,
      // roof edges and anything crossing in front occlude them together.
      if (finds)
        for (const p of site.apertures) {
          if (p.outside.cut || p.outside.bay || p.at < ox - frontage || p.at > ox + W + frontage)
            continue
          ctx.save()
          ctx.translate(-ox, -oy)
          openingArt(brush(ctx), p, { night, finds }, t)
          ctx.restore()
        }
      visible.push({ site, picture })
    }
    // The mine railway runs inside these caverns, in front of their back walls.
    sidings(ctx, path, ox, oy, W, night, aboard, true)
    if (track) ctx.drawImage(track, 0, 0)
    for (const { site, picture } of visible) {
      const { image, head, motion, open } = picture
      ctx.drawImage(image, site.left - ox, -oy - head)
      if (motion.length) {
        ctx.save()
        ctx.translate(-ox, -oy)
        const pen = brush(ctx)
        for (const stroke of motion) stroke(pen, t)
        ctx.restore()
      }
      const foot = image.height - head - oy
      if (foot < ctx.canvas.height && !open) {
        ctx.fillStyle = blend(dark, palette(site, night).near, 0.12)
        ctx.fillRect(site.left - ox, foot, image.width, ctx.canvas.height - foot)
      }
    }
  }
  return { paint, prepare }
}
