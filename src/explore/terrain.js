import { advance, imageCache } from './scenery/cache.js'
import { frontage, openingArt } from './hollows/marks.js'
import { bank as riverBed } from './journeys/river.js'
import { brush } from '../art/brush.js'
import { decking } from './footings.js'
import { woodcut } from './scenery/woodcut.js'
import { drift, speck } from '../lands/kit/paint/raster.js'
import { roofOf, vault } from './scenery/vaults.js'
import { hull, trailing } from '../lands/kit/behind/marks.js'
import { blend, palette } from './scenery/palettes.js'
import { districtAt, width } from './routes.js'
import { trees, upperWalk } from './supports.js'
import { barrier } from './barriers.js'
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
function bridge(b, p, ground, a, z, raised, from, to) {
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
    if (right + 24 < from || left - 24 >= to) continue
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
  decking(b, p, a, z, floor, masonry, raised, from, to)
}

// Broken strata catch just enough light to give a bank thickness. The
// occasional clump or trailing root belongs to the lip, never to the air.
function grain(rnd, country, seed, x, room, stratum) {
  const block = mortar.has(country)
  const notch = rnd() * 3
  const stripe = !block && rnd() < 0.58 ? 1 + rnd() * 6 : 0
  const chip = !block && rnd() < 0.38
  const glint = !block && rnd() < 0.16
  const crack = room && x % 34 === 0 && drift(x * 0.027, 2, stratum) > 0.54
  const drop = crack ? 24 + rnd() * 43 : 0
  const width = crack ? 6 + rnd() * 14 : 0
  const root = room && x % 15 === 0 && speck(x, 1, seed) > 0.49 ? 16 + rnd() * 31 : 0
  return { block, notch, stripe, chip, glint, drop, width, root }
}

function bank(b, p, x, y, stone, marks, stratum) {
  const { d } = b
  const { base, wall, dirt, edge, depth } = stone
  const { block, notch, stripe, chip, glint, drop, width, root } = marks
  const u = drift(x * 0.027, 2, stratum)
  const lip = round(4 + u * 9 + notch)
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
    if (stripe) d(wall, x, y + lip - 3, 1, stripe)
    if (chip) d(edge, x, y - 1, 1, 2)
    if (glint) d(p.light, x, y)
  }
  if (drop) {
    const v = y + drop,
      w = width
    hull(b, base, [
      [x - w, v],
      [x - 3, v - 7],
      [x, v - 7],
      [x, v],
    ])
  }
  if (root) {
    const v = y + root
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
function gallery(b, p, w, from, to) {
  if (w.bay) {
    quayside(b, p, w, w.site.depth, from, to)
    for (const [left, right] of w.bay.bridges) bridge(b, p, w.support, left, right, true, from, to)
    return
  }
  const { d, ctx } = b
  const { left, right, surface } = w
  const depth = w.site.depth
  const roof = (x) => roofOf(w, x)
  const floor = (x) => round(surface(x))
  const lining = blend(p.mid, p.near, 0.68)
  for (let x = Math.max(from, left); x <= Math.min(to - 1, right); x++) {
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
}

function galleryDeck(b, p, w, from, to) {
  const { left, right, support: road } = w
  const { d } = b
  const roof = (x) => roofOf(w, x)
  if (!road.below) bridge(b, p, road, left, right, true, from, to)
  else {
    for (let x = Math.max(from, left); x <= Math.min(to - 1, right); x++) {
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

// The district's art uses one continuous random sequence. Index the seed at
// each group once, so any strip can be painted first (or evicted and rebuilt)
// without relocating a pebble. Only the small moving details survive as strokes.
const span = 384
function* layout(site, p) {
  const jobs = [],
    motion = [],
    openings = []
  const skip = () => {}
  const survey = brush({ fillRect: skip }, 953 + p.seed * 173)
  const pen = { ...survey, d: skip, line: skip, disk: skip, rock: skip }
  const move = (stroke) => motion.push(stroke)
  function add(left, right, paint, seed = null) {
    jobs.push({ left, right, paint, seed })
  }
  function group(left, right, paint) {
    add(left, right, paint, survey.seed())
    paint(pen, move)
  }
  const floors = [site.floor, ...site.walks, ...site.shelves, ...site.obstacles.flatMap((o) => o.pieces)]
  const head = (site.id === 'underside' ? 410 : 65) - Math.floor(Math.min(...floors.map((w) => w.top)))
  const depth = Math.ceil(Math.max(...floors.map((w) => w.bottom))) + 250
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
  group(site.left, site.left + width, (b) => trees(b, p, site))
  yield
  const start = site.left === site.path.left ? site.left + 18 : site.left
  const end = site.right === site.path.right ? site.right - 18 : site.right
  const solid = (x) => !site.spans.some(([a, z]) => x >= site.left + a && x < site.left + z)
  const stratum = site.path.row + 81
  function toneAt(x, surveying) {
    const edge = Math.min(x - start, end - x - 1)
    if (edge >= 210) return p
    const next = districtAt(site.path, x < start + 210 ? start - 1 : end + 1)
    if (next === site) return p
    const u = 0.5 * (1 - edge / 210) ** 2
    const q = palette(next, p.night)
    const country = speck(Math.floor(x / 13), 3) < u ? q.country : p.country
    if (surveying) return country === p.country ? p : q
    return {
      ...p,
      country,
      near: blend(p.near, q.near, u),
      rim: blend(p.rim, q.rim, u),
      light: blend(p.light, q.light, u),
    }
  }
  // The deepest cracks reach twenty pixels back into the previous strip.
  for (let left = start; left < end; left += 128) {
    const right = Math.min(end, left + 128)
    group(left - 21, right, (b) => {
      for (let x = left; x < right; x++) {
        if (!solid(x)) continue
        const tone = toneAt(x, b === pen)
        const marks = grain(b.rnd, tone.country, p.seed, x, solid(x - 23), stratum)
        if (b !== pen) bank(b, tone, x, floor(x), tone === p ? stone : strata(tone), marks, stratum)
      }
    })
    yield
  }
  function support(x, y, dir) {
    add(x - 40, x + 40, (b) => abutment(b, p, x, y, dir, depth), survey.seed())
    // Only the chipped rows of an abutment consume a random number.
    for (let i = 22; i < depth - y; i++) survey.rnd()
  }
  if (start > site.left) support(start, floor(start), -1)
  if (end < site.right) support(end, floor(end), 1)
  for (const [a, z] of site.spans) {
    const left = site.left + a,
      right = site.left + z
    support(left, floor(left), 1)
    support(right, floor(right), -1)
    add(left - 40, right + 40, (b, move, from, to) =>
      bridge(b, p, site.floor, left, right, false, from, to),
    )
    yield
  }
  for (let x = start + 58; x < end - 48; x += round(86 + pen.rnd() * 155)) {
    if (!solid(x - 25) || !solid(x + 25) || site.stops.some((s) => Math.abs(x - s.x) < 53)) continue
    if (site.buildings.some((b) => x > b.left - 15 && x < b.right + 15)) continue
    group(x - 32, x + 32, (b) => grasses(b, p, floor, x))
  }
  for (const w of site.walks) {
    yield
    if (w.below) {
      const room = w.chasm ? { ...w, bank: w.left, left: w.chasm } : w
      const { left, right } = room.bay ?? room
      add(left - 48, right + 48, (b, move, from, to) => gallery(b, p, room, from, to))
      if (!w.bay) {
        if (!room.west) support(left, roofOf(room, left), 1)
        if (!room.east) support(right, roofOf(room, right), -1)
        add(left - 48, right + 48, (b, move, from, to) => galleryDeck(b, p, room, from, to))
        openings.push(vault(room, p))
      }
    } else
      group(w.left - 180, w.right + 180, (b, move, from, to) => {
        const deck = b === pen ? skip : (...args) => bridge(...args, from, to)
        upperWalk(b, p, w, deck, move)
      })
  }
  for (const w of site.shelves) group(w.left - 180, w.right + 180, (b) => outcrop(b, p, w, site.floor))
  for (const { steps } of site.steps)
    for (const step of steps)
      group(step.left - 180, step.right + 180, (b) => outcrop(b, p, step, step.support))
  yield
  for (const obstacle of site.obstacles) {
    const left = Math.min(...obstacle.pieces.map((w) => w.left))
    const right = Math.max(...obstacle.pieces.map((w) => w.right))
    group(left - 200, right + 200, (b, move) => barrier(b, p, site, obstacle, move))
    yield
  }
  for (const s of site.stops) group(s.x - 40, s.x + 40, (b) => crossingArt(b, p, s, ladder))
  for (const s of site.stops) add(s.x - 48, s.x + 48, (b) => socket(b, p, s, depth))
  // Cut the shaft after the load-bearing pieces, including the narrow
  // steps over the gap. The west side of Prism Falls reaches across the
  // district boundary. Keep the same cut and noise on both sides.
  const mouths = site.path.stops.filter(
    (s) =>
      s.climb?.top === s &&
      (s.site === site || (s.kind === 'prism' && s.x > site.left - 910 && s.x < site.right + 910)),
  )
  const caverns = site.walks.filter((w) => w.excavation)
  function* strip(from, to) {
    const { b, finish } = woodcut(to - from, head + depth, 1, -from, head)
    const { ctx } = b
    for (let x = from; x < to; x++) {
      const seam = round(floor(x) + 158 + drift(x * 0.016, 1, 5) * 16 + drift(x * 0.057, 4, 16) * 5)
      if (seam + 12 < depth) {
        b.d(stone.wall, x, seam, 1, depth - seam)
        b.d(stone.base, x, seam + 12, 1, depth - seam - 12)
      }
    }
    yield
    for (const job of jobs) {
      if (job.left >= to || job.right < from) continue
      job.paint(job.seed === null ? b : brush(ctx, job.seed), skip, from, to)
      yield
    }
    for (const s of mouths) {
      const crystal = s.kind === 'prism'
      const ice = crystal || s.kind === 'draft'
      const island = ice || s.kind === 'vineway'
      const tones = palette(s.site, p.night)
      for (let x = Math.max(from - 4, site.left); x < Math.min(to + 4, site.right); x++) {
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
            s.y +
              153 +
              Math.min(120, (offset - 163) * 0.81) +
              returnToRock +
              11 * drift(x * 0.058, 4, 72),
          )
          if (bottom < depth) ctx.clearRect(x, bottom, 1, depth - bottom + 2)
        }
      }
    }
    return { image: finish(), left: from }
  }
  return { strip, head, depth, openings, motion, open: mouths.length > 0 }
}

export function terrain() {
  const banks = new Map()
  const strips = imageCache(32 * 1024 * 1024)
  function bankFor(site, night) {
    const p = palette(site, night)
    const bank = banks.get(p) ?? { work: layout(site, p), picture: null }
    banks.delete(p)
    if (banks.size >= 4) banks.delete(banks.keys().next().value)
    banks.set(p, bank)
    return bank
  }
  function plan(site, night, deadline) {
    const bank = bankFor(site, night)
    if (!bank.picture) {
      bank.picture = advance(bank.work, deadline)
      if (bank.picture) bank.work = null
    }
    return bank.picture
  }

  let pending
  function piece(site, night, picture, x, deadline = Infinity) {
    const left = site.left + Math.floor((x - site.left) / span) * span
    const key = site.id + '/' + left + '/' + night
    const hit = strips.get(key)
    if (hit) return hit
    if (pending?.key !== key)
      pending = { key, work: picture.strip(left, Math.min(site.right, left + span)) }
    const tile = advance(pending.work, deadline)
    if (!tile) return
    pending = null
    return strips.put(key, tile)
  }

  // Give the ground priority over underground decorations. Warm one
  // strip beyond the view, including the other side of a district line.
  function ahead(path, night, left, right, top, bottom) {
    const deadline = performance.now() + 1.5
    const nearby = []
    for (const site of path.sites) {
      const from = Math.max(site.left, Math.floor(left))
      const to = Math.min(site.right, Math.ceil(right))
      if (from >= to) continue
      const picture = plan(site, night, deadline)
      if (!picture) return
      for (let x = from; x < to;) {
        const tile = piece(site, night, picture, x, deadline)
        if (!tile) return
        x = tile.left + tile.image.width
      }
      nearby.push(...picture.openings)
    }
    for (const opening of nearby) {
      if (performance.now() >= deadline) break
      opening.prepare(left, right, top, bottom, deadline)
    }
  }
  function prepare(stop, night, radius = span) {
    ahead(stop.site.path, night, stop.x - radius, stop.x + radius, stop.y - 280, stop.y + 160)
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
      if (gap > 0) continue
      // An animated opening can spill over the last column at a seam.
      const picture = plan(site, night)
      const tiles = []
      for (let x = Math.max(ox, site.left); x < Math.min(site.right, ox + W);) {
        const tile = piece(site, night, picture, x)
        tiles.push(tile)
        x = tile.left + tile.image.width
      }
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
      visible.push({ site, picture, tiles })
    }
    // The mine railway runs inside these caverns, in front of their back walls.
    sidings(ctx, path, ox, oy, W, night, aboard, true)
    if (track) ctx.drawImage(track, 0, 0)
    for (const { site, picture, tiles } of visible) {
      const { head, depth, motion, open } = picture
      for (const tile of tiles) ctx.drawImage(tile.image, tile.left - ox, -oy - head)
      if (motion.length) {
        ctx.save()
        ctx.translate(-ox, -oy)
        const pen = brush(ctx)
        for (const stroke of motion) stroke(pen, t)
        ctx.restore()
      }
      const foot = depth - oy
      if (foot < ctx.canvas.height && !open) {
        ctx.fillStyle = blend(dark, palette(site, night).near, 0.12)
        ctx.fillRect(site.left - ox, foot, site.right - site.left, ctx.canvas.height - foot)
      }
    }
    ahead(path, night, ox - 360, ox + W + 360, oy - 80, oy + ctx.canvas.height + 80)
  }
  return { paint, prepare }
}
