import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { mod } from '../numbers.js'
import { size, air, water, colOf, rowOf, leftOf, topOf } from '../tiles.js'
import { sitting, cell } from './ground.js'
import { cellsIn, lay, leaves, lookOf, outdated } from './leaves.js'
import { ahead, goOn, patience } from './patience.js'
import { tint, speck } from './raster.js'

// The page as it was before it was deleted, on the screen of a small console:
// four grey-greens and a coarse dither. The ground is painted once by the same
// hand as today's and then sorted into the four tones; whatever moves goes
// through a small canvas that is sorted afresh.

/** From ink to light. A painter who uses one of them gets exactly that one. */
export const tones = ['#1b2a2c', '#4b675c', '#8da685', '#d2dcae']
export const screen = { w: 80, h: 72 }

const packed = tones.map((one) => tint(one))
const steps = [58, 120, 185]
const weave = [-12, 4, 10, -5]

function sorted(light, x, y) {
  const v = light + weave[(x & 1) + 2 * (y & 1)]
  return v < steps[0] ? 0 : v < steps[1] ? 1 : v < steps[2] ? 2 : 3
}
const lightOf = (r, g, b) => r * 0.3 + g * 0.59 + b * 0.11

/** Sorts a small canvas into the four tones where it stands in the world. */
function grade(ctx, x0, y0, out = ctx) {
  const { width, height } = ctx.canvas
  const image = ctx.getImageData(0, 0, width, height)
  const { data } = image
  const word = new Uint32Array(data.buffer, data.byteOffset, width * height)
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0; x < width; x++, i++) {
      const at = i * 4
      if (data[at + 3] < 110) word[i] = 0
      else word[i] = packed[sorted(lightOf(data[at], data[at + 1], data[at + 2]), x0 + x, y0 + y)]
    }
  out.putImageData(image, 0, 0)
}

// Walls behind an open space were bright once, so ground stands out against them.
const wall = (light) => Math.max(134, Math.min(214, 134 + (light - 24) * 2.3))
const matter = (light) => light

function aged(material, ease) {
  const known = new Map()
  return {
    ...material,
    tone(...at) {
      const color = material.tone(...at)
      if (!color) return color
      let light = known.get(color)
      if (light === undefined) {
        light = ease(lightOf(color & 255, (color >> 8) & 255, (color >> 16) & 255))
        known.set(color, light)
      }
      return packed[sorted(light, at[0], at[1])]
    },
  }
}

// Kept for every land by itself: two of them may share a look, and after a new game it is another land.
const former = new WeakMap()
function before(land, name) {
  const look = lookOf(land, name)
  if (!former.has(land)) former.set(land, new Map())
  const known = former.get(land)
  if (known.has(look)) return known.get(look)
  const all = (list, ease) =>
    Object.fromEntries(Object.entries(list ?? {}).map(([name, one]) => [name, aged(one, ease)]))
  const old = Object.create(land)
  old.look = {
    ...look,
    pages: null,
    materials: all(look.materials, matter),
    back: aged(look.back, wall),
    backs: all(look.backs, wall),
    stuffs: land.def.rooms.map(({ materials }) => materials && all(materials, matter)),
  }
  known.set(look, old)
  return old
}

function* drawn(land, name, x, y) {
  const image = yield* sitting(before(land, name), x, y, { page: name, old: true })
  yield
  grade(image.getContext('2d'), x, y)
  return image
}

const heaven = { w: 160, h: 96 }
let sky, wet, mesh

// It was always a fine day.
function clouds() {
  if (sky) return sky
  sky = canvas(heaven.w + size, heaven.h + size)
  const { d } = brush(sky.getContext('2d'))
  d(tones[3], 0, 0, sky.width, sky.height)
  for (const [cx, cy, long] of [
    [30, 26, 34],
    [104, 58, 46],
    [140, 12, 24],
    [58, 82, 26],
  ])
    for (const x0 of [cx - heaven.w, cx, cx + heaven.w])
      for (let u = -long / 2; u < long / 2; u++) {
        const rise = Math.round(5 * Math.sqrt(1 - (2 * u) ** 2 / long ** 2) + 2 * Math.sin(u * 0.7))
        d(tones[2], x0 + u, cy - rise)
        if (u % 2) d(tones[2], x0 + u, cy - 1)
        d(tones[2], x0 + u, cy)
      }
  return sky
}

// Water in two looks, below the skin and at it, sixteen pixels each.
function ripples() {
  if (wet) return wet
  wet = canvas(size * 2, size * 2)
  const { d } = brush(wet.getContext('2d'))
  for (let y = 0; y < size * 2; y++)
    for (let x = 0; x < size * 2; x++) {
      const top = y < size
      if (top && y < 3) continue
      if (top && y === 3) d(tones[3], x, y)
      else if (top && y === 4) d(tones[0], x, y)
      else if ((x + y) % 2 || speck(x >> 2, y, 3) < 0.12) d(tones[1], x, y)
      else d(tones[2], x, y)
    }
  return wet
}

/** The fine lines between the points of the screen. */
function lattice() {
  if (mesh) return mesh
  mesh = canvas(screen.w, screen.h)
  const ctx = mesh.getContext('2d')
  ctx.globalAlpha = 0.07
  ctx.fillStyle = tones[0]
  for (let x = 1; x < screen.w; x += 2) ctx.fillRect(x, 0, 1, screen.h)
  for (let y = 1; y < screen.h; y += 2) ctx.fillRect(0, y, screen.w, 1)
  return mesh
}

export function oldPage() {
  const cells = new Map()
  let frame = 0
  let glass, sheet, smear, spare
  const last = { x: 0, y: 0, frame: -9 }

  function cellAt(land, name, x, y) {
    const key = land.id + ' ' + name + ' ' + x + ',' + y
    const { length } = land.pages.get(name).changed
    let entry = cells.get(key)
    if (!entry || (entry.seen < length && outdated(land, name, entry.seen, x, y, cell)))
      cells.set(key, (entry = { job: drawn(land, name, x, y), image: null }))
    entry.seen = length
    entry.used = frame
    return entry
  }
  // What the handheld shows of a land in a view: a page and one rectangle of it after the other.
  function* shown(w, land, x, y, wide, tall) {
    for (const { name, rects } of leaves(w, land, { ox: x, oy: y, W: wide, H: tall }, true))
      for (const rect of rects) yield { name, rect }
  }

  function squares(land, name, [x, y, wide, tall]) {
    const { bits, cols, rows } = land.pages.get(name)
    const has = (c, r, bit) => c >= 0 && r >= 0 && c < cols && r < rows && bits[r * cols + c] & bit
    return (bit, paint) => {
      for (let row = rowOf(y); topOf(row) < y + tall; row++)
        for (let col = colOf(x); leftOf(col) < x + wide; col++) {
          const c = col - land.col0
          const r = row - land.row0
          if (has(c, r, bit)) paint(leftOf(col), topOf(row), has(c, r - 1, bit))
        }
    }
  }

  const flowing = (t) => Math.floor(t * 3) % size
  function flood(ctx, view, { left, top, right, bottom }, t) {
    const flow = flowing(t)
    // Only what shows, in the same squares as the water of the map.
    const from = left + size * Math.max(0, Math.floor((view.x - left) / size))
    const skin = top - 3
    for (let y = skin; y < Math.min(bottom, view.y + view.h); y += size) {
      if (y + size <= view.y) continue
      for (let x = from; x < Math.min(right, view.x + view.w); x += size) {
        const w = Math.min(size, right - x)
        const h = Math.min(size, bottom - y)
        ctx.drawImage(ripples(), flow, y > skin ? size : 0, w, h, x, y, w, h)
      }
    }
  }

  // Everything that stood here then, and everything that stands here still.
  function company(w, view) {
    const layer = (it) => it.layer ?? it.kind.layer ?? 0
    return w.awake
      .filter(
        (it) =>
          w.here(it, true) &&
          it !== w.carried &&
          Math.abs(it.x - view.x - view.w / 2) < view.w / 2 + 130 + it.w &&
          it.y > view.y - 60 &&
          it.y < view.y + view.h + 100 + it.h &&
          !w.covered(it),
      )
      .sort((a, b) => layer(a) - layer(b))
  }

  /** Whatever is painted in colours, sorted into the four tones and ready on `sheet`. */
  function seen({ x, y }, paint) {
    glass ??= canvas(screen.w, screen.h).getContext('2d', { willReadFrequently: true })
    sheet ??= canvas(screen.w, screen.h).getContext('2d')
    glass.clearRect(0, 0, screen.w, screen.h)
    glass.save()
    glass.translate(-x, -y)
    paint(brush(glass))
    glass.restore()
    grade(glass, x, y, sheet)
  }

  // What a land had behind its open squares then: before the clouds, and only where the sky is.
  function distance(ctx, w, view, land, areas, t) {
    if (!land.look.former) return
    const { x, y } = view
    seen(view, (b) => land.look.former(b, { ...view, world: w, land, t }))
    for (const { name, rect } of areas)
      squares(
        land,
        name,
        rect,
      )(air, (u, v) => {
        const [left, top] = [Math.max(u, x), Math.max(v, y)]
        const [wide, tall] = [
          Math.min(u + size, x + view.w) - left,
          Math.min(v + size, y + view.h) - top,
        ]
        if (wide > 0 && tall > 0)
          ctx.drawImage(sheet.canvas, left - x, top - y, wide, tall, left, top, wide, tall)
      })
  }

  function moving(ctx, w, view, t) {
    const { x, y } = view
    const all = company(w, view)
    seen(view, (b) => {
      // For things that look different in here than they do on the page she stands on.
      w.inHandheld = true
      for (const it of all) it.kind.paint?.(it, b, w, t)
      for (const it of all) it.kind.over?.(it, b, w, t)
      for (const it of all) it.kind.near?.(it, b, w, t)
      w.inHandheld = false
      w.bits.paint(b)
    })
    if (!w.reduced) linger(ctx, view)
    ctx.drawImage(sheet.canvas, x, y)
  }

  // A cheap screen: what moved is still a little there where it was.
  function linger(ctx, { x, y }) {
    smear ??= canvas(screen.w, screen.h).getContext('2d')
    spare ??= canvas(screen.w, screen.h).getContext('2d')
    spare.globalCompositeOperation = 'copy'
    spare.globalAlpha = last.frame === frame - 1 ? 1 : 0
    spare.drawImage(smear.canvas, last.x - x, last.y - y)
    spare.globalAlpha = 0.3
    spare.globalCompositeOperation = 'destination-out'
    spare.fillRect(0, 0, screen.w, screen.h)
    spare.globalAlpha = 1
    spare.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 0.4
    ctx.drawImage(spare.canvas, x, y)
    ctx.globalAlpha = 1
    spare.drawImage(sheet.canvas, 0, 0)
    Object.assign(last, { x, y, frame })
    ;[smear, spare] = [spare, smear]
  }

  return {
    /** Paints ahead of her for a few milliseconds, so that the screen never has to wait. */
    ready(w, x, y) {
      frame++
      const limit = ahead(patience.old)
      for (const land of w.lands.values())
        if (land.sheet)
          for (const { name, rect } of shown(w, land, x - 90, y - 90, 180, 180))
            cellsIn(land, rect, cell, (u, v) => void goOn(cellAt(land, name, u, v), limit))
      if (cells.size > 24)
        for (const [key, entry] of cells) if (frame - entry.used > 240) cells.delete(key)
    },
    /** The old page inside `view`, which is `{ x, y, w, h }` in the world. */
    paint(ctx, w, view, t) {
      const { x, y } = view
      ctx.fillStyle = tones[0]
      ctx.fillRect(x, y, view.w, view.h)
      const parts = []
      for (const land of w.lands.values())
        if (land.sheet)
          for (const part of shown(w, land, x, y, view.w, view.h)) parts.push({ land, ...part })
      const drift = Math.floor(x * 0.5)
      for (const { land, name, rect } of parts)
        squares(
          land,
          name,
          rect,
        )(air, (u, v) =>
          lay(
            ctx,
            clouds(),
            u,
            v,
            size,
            rect,
            mod(u - drift, heaven.w),
            mod(v - Math.floor(y * 0.6), heaven.h),
          ),
        )
      for (const land of new Set(parts.map((part) => part.land)))
        distance(
          ctx,
          w,
          view,
          land,
          parts.filter((part) => part.land === land),
          t,
        )
      for (const { land, name, rect } of parts)
        cellsIn(land, rect, cell, (u, v) => {
          const entry = cellAt(land, name, u, v)
          // The screen is dark where it is still coming on.
          goOn(entry)
          if (entry.image) lay(ctx, entry.image, u, v, cell, rect)
        })
      moving(ctx, w, view, t)
      for (const { land, name, rect } of parts)
        squares(
          land,
          name,
          rect,
        )(water, (u, v, below) => lay(ctx, ripples(), u, v, size, rect, flowing(t), below ? size : 0))
      for (const it of w.awake) {
        if (it.kind.paintsWater || !w.here(it, true)) continue
        for (const pool of w.poolsOf(it)) flood(ctx, view, pool, t)
      }
      ctx.drawImage(lattice(), x, y)
    },
  }
}
