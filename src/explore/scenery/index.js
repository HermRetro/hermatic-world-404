import { flotilla } from '../living/fishing.js'
import { backcountry } from './backcountry.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { handOver } from '../../scene/sheets.js'
import { speck } from '../../lands/kit/paint/raster.js'
import { water } from './water.js'
import { overhang, overlap, reach } from './soffit.js'
import { halo } from './light.js'
import { horizons } from './horizons.js'
import { connections } from './borders.js'
import { bank, landforms, span as middle, level } from './landforms.js'
import { smooth } from '../../lands/kit/behind/marks.js'
import { districtAt, width } from '../routes.js'
import { blend, palette } from './palettes.js'
import { daylight, distance, enclosed, heavens, surroundings } from './sky.js'
import { road } from './road.js'
import { skyways } from './skyways.js'
import { below, burrowRoots } from './below.js'
import { cutaways } from './cutaways.js'
import { nearbyLandscape, speed as parallax } from './near/index.js'
import { deep } from './deep.js'
import { shores } from './shores.js'
import { woodcut } from './woodcut.js'

const { sin, round } = Math
const landmarks = { ...road, ...skyways, ...below, ...deep, ...shores, ...cutaways }
// Each band has a fixed world scale, not a scale tied to the camera.
// Two adjacent pieces share an exact integer boundary at every zoom.
const horizon = 384
const head = 88
const size = 470
const upper = 236
// These paintings extend well above the road. Their foundations stay
// behind the bank as the upper storeys come into view.
const towers = { canopy: 0.38, deadair: 0.34, clockwork: 0.6 }

// Sample the eye, never the ground beneath it. A walk across a level
// bridge has no vertical parallax even if it crosses a deep ravine.
export function projection(height, rise = 0) {
  const mid = height < 0 ? -height * 0.16 : -60 * Math.tanh(height / 375)
  return {
    far: mid * 0.43 + rise * 0.26,
    middle: mid + rise * 0.51,
    near: (rise - height) * parallax,
    vault: Math.min(22, mid * 0.43) + rise * 0.34,
    roof: Math.min(16, mid) + rise * 0.44,
  }
}

function sheet(w, origin, seed, paint, extra = 0) {
  const { b, finish } = woodcut(w, size + extra, 137 + seed * 6037, origin, head + extra)
  const strokes = []
  paint(b, (stroke) => strokes.push(stroke))
  return { image: finish(), strokes, origin, top: head + extra }
}

// The road owns one logical district even where the horizon runs for
// several panels. Keep each panel at native resolution and cache it by
// its position and light. The nearby trees still follow one real floor.
const dayPanels = new WeakMap()
const nightPanels = new WeakMap()
function panels(path, night) {
  const cache = night ? nightPanels : dayPanels
  if (!cache.has(path)) {
    const sections = []
    for (const site of path.sites) {
      const tone = palette(site, night)
      for (let left = site.left; left < site.right; left += width) {
        const index = (left - site.left) / width
        sections.push({ site, tone, index, left, right: left + width })
      }
    }
    cache.set(path, sections)
  }
  return cache.get(path)
}

function district({ tone: p, index }) {
  const tile = sheet(
    middle,
    middle / 2,
    p.seed + 17 + index * 113,
    (b, move) => {
      const distant = { ...p, near: blend(p.near, p.mid, 0.15), light: blend(p.light, p.haze, 0.19) }
      if (
        index === 0 ||
        p.id === 'unfinished' ||
        p.id === 'underside' ||
        (p.id === 'sunset-lake' && index < 3)
      )
        landmarks[p.id](b, distant, move, index)
      else backcountry(b, distant, move)
    },
    towers[p.id] || p.id === 'root' ? upper : 0,
  )
  if (p.id === 'burrows')
    tile.roots = sheet(middle, middle / 2, p.seed + 19, (b, move) => burrowRoots(b, p, move))
  return tile
}

// Look up through a real break in the cave ceiling at the foot of a
// climb. Each layer cuts its arch at the same place along the road.
function skylight({ site, left }, span) {
  const entrance = site.stops.find((s) => s.climb?.bottom === s)
  if (!entrance) return null
  const center = ((entrance.x - left) / width - 0.5) * span
  return (i) => smooth((0.29 - Math.abs(i - center) / span) / 0.18)
}

function air(b, p, t, center, height, density) {
  const { weather, seed, light } = p
  const { d, ctx } = b
  const { width: W, height: H } = ctx.canvas
  const falling = weather === 'snow' || weather === 'rain' || weather === 'drips'
  const sideways = ['leaves', 'wind', 'ink', 'pollen'].includes(weather)
  const count = W * (falling ? 0.135 : 0.059)
  const speed = weather === 'rain' ? 90 : weather === 'drips' ? 55 : weather === 'snow' ? 15 : 7
  // Wrap beyond the frame. Each flake has the same depth on both axes
  // so it hangs in the air when the camera follows a jump or a descent.
  const wrap = (offset, span) => (((offset % span) + span) % span) - 10
  for (let i = 0; i < count; i++) {
    const weight = smooth((density - speck(i, 21, seed) * 0.75) * 4)
    if (!weight) continue
    const h = speck(i, 1, seed),
      phase = speck(i, 3, seed) * 6.28
    const depth = 0.22 + 0.42 * h
    const v = t * speed * (0.36 + h)
    const drift = (sideways ? t * 18 : 0) + sin(t + phase) * 6
    const x = wrap(speck(i, 4, seed) * (W + 20) + drift - center * depth, W + 20)
    const y = wrap(speck(i, 6, seed) * (H + 20) + (falling ? v : -v) - height * depth, H + 20)
    const bright = sin(t * (0.57 + 0.7 * h) + phase)
    ctx.globalAlpha = weight
    if (weather === 'rain' || weather === 'drips') {
      if (weather === 'drips' && h > 0.36) continue
      d(light + '42', x, y, 1, weather === 'rain' ? 6 : 3)
    } else if (weather === 'leaves' || weather === 'ash') {
      b.line((weather === 'ash' ? light : p.rim) + 'c0', x, y, x + sin(t * 3 + phase) * 3, y + 2)
    } else if (bright > -0.24) {
      const color = bright > 0.77 ? light : light + '84'
      if ((weather === 'flies' || weather === 'crystal') && bright > 0.68) halo(ctx, x, y, 7, light)
      d(color, x, y, weather === 'snow' && h > 0.82 ? 2 : 1)
    }
  }
  ctx.globalAlpha = 1
}

// Only visible strips and their neighbours are kept. Mirrors are made
// from the assembled world, including scenery on both sides of a join.
export function scenery(W, H) {
  const paintSky = heavens(W, H)
  const horizonBelow = horizons(W, H)
  let terrace, cliff, previousPeak
  const distant = new Map(),
    scenery = new Map(),
    nearby = new Map(),
    borders = new Map(),
    geology = new Map()
  const mirror = canvas(W, H + overlap)
  const reflected = mirror.getContext('2d')
  const surface = canvas(W, H + overlap)
  const lake = surface.getContext('2d')
  const ink = canvas(middle, size + upper)
  const work = ink.getContext('2d')

  // Each layer covers a different horizontal distance. One strip for
  // each visible part, one for the partial edge and one for backtracking.
  const farLimit = Math.ceil(W / horizon) + 2
  const midLimit = Math.ceil(W / middle) + 2
  const nearLimit = Math.ceil((W + 128) / (width * parallax)) + 1
  // Both roads can be on screen together. If the valley evicts the
  // summit (or vice versa), the same paintings get rebuilt every frame.
  let views = 1
  function piece(cache, p, draw) {
    const limit = cache === distant ? farLimit : cache === nearby ? nearLimit : midLimit
    const value = cache.get(p)
    // Keep both sides of a crossing warm when the player doubles back.
    if (value) cache.delete(p)
    while (cache.size >= limit * views) cache.delete(cache.keys().next().value)
    const result = value ?? draw()
    cache.set(p, result)
    return result
  }

  function terrain(s, span) {
    return piece(span === horizon ? distant : geology, s, () => {
      const {
        site: { path },
        tone,
      } = s
      const west = palette(districtAt(path, s.left - 1), tone.night)
      const east = palette(districtAt(path, s.right + 1), tone.night)
      const half = span / 2
      const margin = Math.ceil(W / 2)
      const from = s.left === path.left ? -half - margin : -half
      const to = s.right === path.right ? half + margin : half
      const origin = (s.left / width) * span + half
      const opening = skylight(s, span)
      if (span === middle) return landforms(tone, west, east, origin, from, to, path.row, opening)
      const roof = [west, tone, east].some(enclosed) && woodcut(to - from, 291, 12354, -from, head)
      const range = sheet(to - from, -from, tone.seed + 31, (b) =>
        distance(b, tone, west, east, origin, from, to, half, roof && roof.b, opening),
      )
      return { ...range, roof: roof && roof.finish() }
    })
  }

  function join(s, tone) {
    return piece(borders, tone, () => {
      const west = palette(districtAt(s.path, s.left - 1), tone.night)
      return sheet(402, 201, tone.seed, (b, m) => connections(b, west, tone, m))
    })
  }

  // From below, the entire width of a new road appears together.
  // Paint one strip or stand per frame on the approach. A direct
  // arrival uses the same cache and always draws a complete frame.
  function* approach(stop, night) {
    const { path } = stop.site
    for (const s of panels(path, night)) {
      const { site, tone } = s
      const offset = (s.left - stop.x) / width
      const visible = (span) => Math.abs((offset + 0.5) * span) <= (W + span) / 2 + 95
      if (visible(horizon)) yield terrain(s, horizon)
      if (!s.index && s.left !== path.left && Math.abs(offset * middle) < W / 2 + 265)
        yield join(site, tone)
      if (visible(middle)) {
        yield piece(scenery, s, () => district(s))
        yield terrain(s, middle)
      }
    }
    for (const s of path.sites) {
      const x = W / 2 + (s.left - stop.x) * parallax
      if (x < W + 95 && x + (s.right - s.left) * parallax > -95) {
        const tone = palette(s, night)
        const paint = piece(nearby, tone, () => nearbyLandscape(tone, s))
        yield
        yield* paint.prepare(-x - 140, W - x + 140)
      }
    }
  }

  function landscape(ctx, tile, x, y, t, touch = null, exposure = null) {
    const { image, origin, strokes, top } = tile
    if (!strokes.length) {
      ctx.drawImage(image, x - origin, y - top)
      return
    }
    // The scratch sheet can be much larger than the visible panel. Keep
    // the original coordinates for moving strokes, including reflections.
    const left = Math.max(0, origin - x)
    const above = Math.max(0, top - y)
    const right = Math.min(image.width, origin - x + ctx.canvas.width)
    const base = Math.min(image.height, top - y + ctx.canvas.height)
    const w = right - left,
      h = base - above
    if (w <= 0 || h <= 0) return
    work.clearRect(left, above, w, h)
    work.drawImage(image, left, above, w, h, left, above, w, h)
    work.save()
    work.translate(origin, top)
    const b = brush(work)
    const bounds = { left: left - origin, right: right - origin, top: above - top, bottom: base - top }
    for (const stroke of strokes) stroke(b, t, touch, exposure, bounds)
    work.restore()
    ctx.drawImage(ink, left, above, w, h, x - origin + left, y - top + above, w, h)
  }

  function roadscape(ctx, path, center, height, frame, rise = 0, shift = 0, peak = null) {
    const { t, climate, night, layers, landing, traveller, flight } = frame
    const plane = projection(height, rise)
    const screen = ctx
    if (shift) {
      // The upper landscape moves in the same direction as the boughs
      // underfoot. Keep the sky and its single light at infinity.
      if (layers) {
        handOver('sky', screen)
        handOver('far', screen)
      }
      terrace ??= canvas(W, H + overlap).getContext('2d')
      ctx = terrace
      ctx.clearRect(0, 0, W, H + overlap)
    } else if (layers) {
      reflected.drawImage(ctx.canvas, 0, 0)
      handOver('sky', ctx)
    }
    // The cutaway moves with the front edge of the island. The layers
    // behind it keep their individual speeds right up to the landing.
    // On a balloon the terrain falls away fastest. Keep the ridges in
    // view until the intervening cloud bank rises above them.
    const ascent = flight * (H + 262)
    const farY = shift + round(plane.far + ascent * 0.53)
    const vaultY = shift + round(plane.vault - flight * 255)
    const roofY = shift + round(plane.roof - flight * 258)
    const midY = shift + round(plane.middle + ascent * 0.73)
    const start = (s, span) => round(W / 2 - (center * span) / width) + (s.left / width) * span
    const sections = panels(path, night)
    for (const s of sections) {
      const x = start(s, horizon)
      const first = s.left === path.left,
        last = s.right === path.right
      if ((!first && x > W) || (!last && x + horizon < 0)) continue
      const far = terrain(s, horizon)
      landscape(ctx, far, x + horizon / 2, farY, t)
      if (far.roof) ctx.drawImage(far.roof, x + horizon / 2 - far.origin, vaultY - head)
    }
    if (layers && !shift) {
      reflected.drawImage(ctx.canvas, 0, 0)
      handOver('far', ctx)
    }
    const lakes = []
    const joins = []
    const banks = []
    for (const s of sections) {
      const x = start(s, middle)
      const { site, tone } = s
      const tower = towers[site.id]
      const landY =
        tower && height < 0
          ? shift + round(plane.middle - height * (tower - 0.16) + ascent * 0.73)
          : midY
      // The mine belt and the first clock share an axle. Keep them on
      // the same plane all the way up the winding tower.
      if (!s.index && x > -201 && x < W + 201 && s.left !== path.left)
        joins.push({ tile: join(site, tone), x, y: site.id === 'clockwork' ? landY : midY })
      if (x >= W || x + middle <= 0) continue
      const land = piece(scenery, s, () => district(s))
      const pulse =
        landing?.site === site && t - landing.at < 4
          ? {
              x: ((landing.x - s.left) * middle) / width - middle / 2,
              age: t - landing.at,
            }
          : null
      const exposure =
        traveller && traveller.x >= s.left && traveller.x < s.right
          ? { hero: traveller, position: (traveller.x - s.left) / width }
          : null
      landscape(ctx, land, x + middle / 2, landY, t, pulse, exposure)
      flotilla(ctx, site, tone, x, landY + level, frame, s.index)
      if (land.roots) landscape(ctx, land.roots, x + middle / 2, roofY, t)
      const tile = terrain(s, middle)
      banks.push({ tile, x })
      for (const region of tile.water) {
        const from = Math.max(0, x + tile.offset + region[0])
        const to = Math.min(W, x + tile.offset + region[1])
        if (from >= to) continue
        if (lakes.at(-1)?.to === from) lakes.at(-1).to = to
        else lakes.push({ from, to })
      }
    }
    for (const j of joins) landscape(ctx, j.tile, j.x, j.y, t)
    for (const { tile, x } of banks) bank(ctx, tile, x, midY, roofY)
    if (shift && lakes.length) reflected.drawImage(screen.canvas, 0, 0)
    if (layers || lakes.length) reflected.drawImage(ctx.canvas, 0, 0)
    if (layers && !shift) handOver('near', ctx)
    // Even above the waterline the opening needs a sheet for the air.
    const y = level + midY
    const bottom = ctx.canvas.height
    if (lakes.length && y < bottom) {
      water(lake, { ...climate, seed: 73 }, mirror, y, t, (center * middle) / width)
      for (const { from, to } of lakes)
        ctx.drawImage(surface, from, y, to - from, bottom - y, from, y, to - from, bottom - y)
      for (const { tile, x } of banks) bank(ctx, tile, x, midY, roofY)
    }
    // The near bank stands in front of the water. A grove can remain in
    // view across a border, even after the camera enters the next district.
    for (const s of path.sites) {
      const x = start(s, width * parallax)
      if (x >= W + 64 || x + (s.right - s.left) * parallax <= -64) continue
      const tone = palette(s, night)
      const paint = piece(nearby, tone, () => nearbyLandscape(tone, s))
      const gate = s.town?.gate
      const repair = frame.finds?.has(gate)
        ? smooth((t - (frame.foundAt?.[gate] ?? -Infinity)) / 1.6)
        : 0
      paint(
        ctx,
        x,
        shift + round(H * 0.7 + plane.near + ascent * 0.89),
        t,
        frame.finds?.has(s.id),
        t - (frame.foundAt?.[s.id] ?? -Infinity),
        repair,
      )
    }
    if (shift) {
      const ridge = palette(peak.site, night)
      if (previousPeak !== ridge) {
        cliff = overhang(ridge, W)
        previousPeak = ridge
      }
      // Draw past the irregular lip so the ice, roots and water retain
      // their shape when viewed from below.
      screen.drawImage(terrace.canvas, 0, -shift)
      screen.drawImage(cliff, round(-200 + (peak.x - center) * parallax), H - shift)
      if (layers) handOver('near', screen)
    }
  }

  let ahead
  function paint(
    ctx,
    path,
    center,
    height,
    t,
    night,
    layers = false,
    trip = null,
    landing = null,
    traveller = null,
    finds = null,
    foundAt = null,
  ) {
    const { a, b, u } = surroundings(path, center, night)
    const climate = trip?.light ?? daylight(a, b, u)
    const route = trip?.ascent
    views = route ? 2 : 1
    if (!route) ahead = null
    else {
      if (ahead?.route !== route || ahead.night !== night) {
        const next = trip.altitude < route.height / 2 ? route.top : route.bottom
        ahead = { route, night, work: approach(next, night) }
      }
      if (trip.distance > 0.1 && ahead.work?.next().done) ahead.work = null
    }
    const flight = route ? 0 : (trip?.distance ?? 0)
    const frame = { t, climate, night, layers, landing, traveller, flight, finds, foundAt }
    const density = 1 - (trip?.distance ?? 0)
    paintSky(ctx, climate, t, -height * density)
    horizonBelow(ctx, trip, night, t)
    if (route) {
      // Look into both ends of the shaft. Each road keeps its own origin
      // until even its tallest artwork has scrolled completely out of view.
      const { bottom, top } = route
      const { driftX, altitude, inset } = trip
      const rise = Math.max(0, altitude - inset)
      const drop = Math.max(0, route.height - altitude + inset)
      const shift = round(drop * parallax)
      if (rise < route.height && projection(bottom.y, rise).middle < H + head + upper)
        roadscape(ctx, bottom.site.path, bottom.x + driftX, bottom.y, frame, rise)
      if (shift < H + reach)
        roadscape(ctx, top.site.path, top.x + driftX, top.y, frame, -drop, shift, top)
    } else if (flight < 1) roadscape(ctx, path, center, height, frame)
    const local = brush(ctx)
    const v = smooth((u - 0.21) / 0.58)
    const eye = height + (trip?.inset ?? 0)
    if (density && v < 1) air(local, a, t, center, eye, (1 - v) * density)
    if (density && v > 0) air(local, b, t, center, eye, v * density)
    if (layers) handOver('water', ctx)
  }
  paint.prepare = approach
  return paint
}
