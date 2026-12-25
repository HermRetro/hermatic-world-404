import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'
import { emit, shining } from '../../../../lighting/lights.js'
import { portraitOf } from '../../../portrait.js'
import { sense } from '../../body.js'
import { doubled, seen } from '../../paint/flood.js'
import { openings } from '../../paint/openings.js'
import { speck } from '../../paint/raster.js'
import { size, leftOf, topOf } from '../../tiles.js'

// Still water shows what stands above it: the picture itself is taken once everything is painted, turned over
// and laid on the water in whole rows. Whatever shall have no reflection, or another one than itself, is
// painted after that; so the picture is right, and it costs no second look at anything.
const R = Math.round
const after = 100
// Even what else lies far behind comes after the picture when it is set apart.
const apart = after + 50
const calm = 1.5
const reach = 48
// The skin of the water stays free.
const shore = 2

const swimsAt = (it, one) =>
  Math.abs(one.y - it.surface) < it.deep && one.x > it.left && one.x < it.right

function ripple(it, w, x) {
  if (x < it.left - reach || x > it.right + reach) return
  const until = w.time + calm
  const near = it.ripples.find((one) => Math.abs(one.x - x) < 14)
  if (near) Object.assign(near, { x, until })
  else it.ripples.push({ x, until })
}

function levelOf(it, w) {
  if (typeof it.water !== 'string') {
    const row = typeof it.water === 'function' ? it.water(w, it.land) : it.water
    return topOf(it.land.row0 + row) + 3
  }
  it.lake ??= it.land.things.find((one) => one.name === it.water)
  // Water of another kind may only have rectangles. Where all has run out, it lies on the floor.
  const { level, y } = it.lake
  return R(Math.min(y, level ?? w.poolsOf(it.lake)[0]?.top ?? y))
}

// What is not to be seen as it is waits until the picture has been taken.
function setApart(it, w) {
  for (const one of w.awake) {
    const known = it.apart.get(one)
    if (!known && one.twin === undefined && !it.shows) continue
    if (one === it) continue
    const over = one.x + one.w / 2 > it.left && one.x - one.w / 2 < it.right
    const way = over && one.y <= it.surface + 8 ? (it.shows?.(one, w) ?? one.twin ?? true) : true
    if (way === true) {
      if (known) one.layer = known.layer
      it.apart.delete(one)
    } else if (known) known.way = way
    else {
      it.apart.set(one, { layer: one.layer, way })
      one.layer = apart + (one.layer ?? one.kind.layer ?? 0)
    }
  }
}

const kind = {
  always: true,
  layer: after - 1,
  start(it, w) {
    const { col0 } = it.land
    it.left = leftOf(col0 + it.from)
    it.right = leftOf(col0 + it.to + 1)
    for (const [one, { layer }] of it.apart ?? []) one.layer = layer
    it.apart = new Map()
    it.ripples = []
    it.view = null
    it.lake = null
    kind.place(it, w)
  },
  place(it, w) {
    it.surface = levelOf(it, w)
    it.x = (it.left + it.right) / 2
    it.w = it.right - it.left
    it.y = it.surface + it.deep
    it.h = it.deep
  },
  hear(it, w, { name, x, y }) {
    if ((name === 'splash' || name === 'thud') && Math.abs(y - it.surface) < 40) ripple(it, w, x)
  },
  step(it, w) {
    kind.place(it, w)
    setApart(it, w)
    if (w.ticks % 12) return
    const h = w.hero
    if (h.swimming && swimsAt(it, h) && Math.abs(h.vx) + Math.abs(h.vy) > 14) ripple(it, w, h.x)
    for (const one of w.awake)
      if (one.wet && Math.abs(one.vx) + Math.abs(one.vy) > 16 && swimsAt(it, one)) ripple(it, w, one.x)
    it.ripples = it.ripples.filter(({ until }) => until > w.time)
    const weather = w.weather?.()
    it.rained = (weather === 'rain' || weather === 'storm') && !w.sheltered(h.x, it.surface - 20)
  },
  paint: take,
  over: lay,
}

// ---- the picture

function sheetFor(it, width, height) {
  if (it.sheet?.width >= width && it.sheet.height >= height) return it.sheet.getContext('2d')
  it.sheet = canvas(Math.max(width, it.sheet?.width ?? 0), Math.max(height, it.sheet?.height ?? 0))
  return it.sheet.getContext('2d')
}

function take(it, b, w, t) {
  const { ctx } = b
  const view = seen(b)
  const [left, right] = [Math.max(it.left, view.left), Math.min(it.right, view.right)]
  const { surface } = it
  const deep = Math.min(it.deep, view.bottom - surface, surface - view.top)
  it.view = null
  if (right <= left || deep <= 0) return
  const width = right - left
  const ink = sheetFor(it, Math.ceil(ctx.canvas.width), it.deep)
  it.view = { left, right, deep, whole: Math.min(it.deep, surface - view.top) }
  it.shine = shining(ctx).filter(({ x, y }) =>
    doubled(it, w, { left, right, deep }, x + view.left, y + view.top),
  )
  ink.setTransform(1, 0, 0, 1, 0, 0)
  ink.globalCompositeOperation = 'source-over'
  ink.imageSmoothingEnabled = false
  ink.clearRect(0, 0, it.sheet.width, it.sheet.height)
  ink.save()
  // From here on the world is painted upside down, with the water line along the upper edge.
  ink.setTransform(1, 0, 0, -1, -left, surface)
  const top = surface - deep
  ink.drawImage(ctx.canvas, left - view.left, top - view.top, width, deep, left, top, width, deep)
  const pen = brush(ink)
  for (const [one, { way }] of it.apart) if (typeof way === 'function') way(one, pen, w, t)
  if (it.twin(w, it.land)) herself(w, pen, t, ctx.canvas.width < ctx.canvas.height ? 44 : 52)
  ink.setTransform(1, 0, 0, 1, -left, -surface)
  ink.globalCompositeOperation = 'source-atop'
  ink.globalAlpha = it.dim
  ink.fillStyle = it.tone
  ink.fillRect(left, surface, width, deep)
  ink.restore()
}

function herself(w, pen, t, tall) {
  const h = w.hero
  const image = portraitOf(h)
  if (!image || h.ride?.hidden) return
  const { ctx } = pen
  w.gear.paint(pen, t, ctx)
  ctx.save()
  ctx.translate(R(h.x), R(h.y))
  ctx.scale(-h.dir, sense(h))
  ctx.drawImage(image, -tall / 2, -R(tall * 0.904), tall, tall)
  ctx.restore()
}

const shiftAt = (j, t) =>
  Math.max(-1, Math.min(1, R(0.85 * Math.sin(j * 0.55 + t * 1.7) + 0.4 * Math.sin(j * 1.27 - t * 1.1))))

// Where the water is broken, pieces of the picture lie beside their place, with a bright dash here and there.
function broken(it, w, t) {
  const { left, right, deep } = it.view
  const beat = w.reduced ? 0 : Math.floor(t * 2.5)
  const pieces = []
  const scatter = (seed, middle, wide, count) => {
    for (let n = 0; n < count; n++) {
      const lot = (k) => speck(seed + n * 7, k, beat)
      const x = R(middle + (lot(1) + lot(2) - 1) * wide)
      const [from, to] = [Math.max(left, x), Math.min(right, x + 10 + R(lot(3) * 24))]
      const j = shore + Math.floor((lot(4) * (deep - shore)) / 3) * 3
      const shift = R((lot(5) - 0.5) * 14)
      if (from < to)
        pieces.push({ from, to, j, tall: Math.min(3, deep - j), shift, bright: lot(6) > 0.6 })
    }
  }
  if (it.rained) scatter(0, (left + right) / 2, (right - left) / 2, Math.min(80, (right - left) / 4))
  else
    for (const { x, until } of it.ripples)
      scatter(R(x), x, reach, 18 * Math.min(1, (until - w.time) / (calm * 0.6)))
  return pieces
}

function lay(it, b, w, t) {
  if (!it.view) return
  const { ctx } = b
  const { left, right, deep, whole } = it.view
  const { sheet, surface } = it
  const copy = (from, to, j, tall, shift) =>
    ctx.drawImage(sheet, from - left, j, to - from, tall, from + shift, surface + j, to - from, tall)
  const fading = Math.min(40, whole / 3)
  const part = (j) => Math.max(1, Math.min(4, Math.ceil(((whole - j) / fading) * 4))) / 4
  ctx.save()
  // Posts and banks stand in it.
  ctx.beginPath()
  openings(w, { left, right, top: surface, bottom: surface + deep }, (x, y, u, v) =>
    ctx.rect(x, y, u - x, v - y),
  )
  ctx.clip()
  for (let j = shore; j < deep;) {
    const from = j
    const [shift, bright] = [shiftAt(j, t), part(j)]
    while (j < deep && shiftAt(j, t) === shift && part(j) === bright) j++
    ctx.globalAlpha = it.clear * bright
    copy(left, right, from, j - from, shift)
  }
  const pieces = broken(it, w, t)
  for (const { from, to, j, tall, shift } of pieces) {
    ctx.globalAlpha = it.clear * part(j)
    copy(from, to, j, tall, shift)
  }
  ctx.fillStyle = '#5fb7c6'
  for (const { from, to, j, bright } of pieces) {
    ctx.globalAlpha = 0.3 * part(j)
    if (bright) ctx.fillRect(from, surface + j, to - from, 1)
  }
  ctx.restore()
  const { e, f } = ctx.getTransform()
  for (const { x, y, radius, color, power } of it.shine)
    emit(ctx, x - e, 2 * surface - (y - f), radius * 0.6, color, power * 0.45)
}

/**
 * Still water that shows what is above it. It lies on water that is there already, from the map or a vessel.
 *
 * - `from`, `to` its first and last column
 * - `y` the row of the surface, a function `(w, land)` of it, or the id of a vessel or basin to follow
 * - `twin(w, land)` whether she has a reflection herself
 * - `shows(it, w)` what the water shows of a thing: true as it is, false nothing, or a painter
 *   `(it, b, w, t)` that is only seen in the water. Without it every thing says so itself, with `twin`
 * - `deep` how many rows it reaches down; `dim` how much darker than the picture; `clear` how strong it is
 *
 * @param {any} options
 */
export const mirror = ({
  y,
  deep = 10,
  dim = 0.55,
  clear = 0.8,
  tone = '#0d1c36',
  twin = () => true,
  shows = null,
  ...more
}) => ({
  kind,
  x: 0,
  y: 0,
  w: size,
  h: size,
  water: y,
  deep: deep * size,
  dim,
  clear,
  tone,
  twin,
  shows,
  ...more,
})
