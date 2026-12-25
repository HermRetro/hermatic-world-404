import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { clamp, ease } from '@hermretro/hermatic-engine/core/math'
import { chance, cut, legible, pieces, plan, size } from './squares.js'

const R = Math.round
// When each part of the world begins, in seconds after the sun's ring has closed.
const begin = {
  sky: 0.3,
  far: 0.7,
  near: 0.92,
  water: 1.05,
  land: 1.3,
  plants: 1.75,
  things: 2.2,
  life: 3.1,
  girl: 3.4,
}
const end = 4.2
// A square is first a line, then a plain colour, then itself.
const lined = 0.1,
  plain = 0.24

// Past the goal by a tenth and back again.
function spring(u) {
  if (u >= 1) return 1
  const v = u - 1
  return Math.max(0, 1 + 2.7 * v * v * v + 1.7 * v * v)
}

/** Everything above the line of the ground on one sheet, everything below it on another. */
function split(sheet, floor) {
  const { width, height } = sheet
  const [above, below] = [0, 1].map(() => {
    const copy = canvas(width, height)
    const ctx = copy.getContext('2d')
    ctx.drawImage(sheet, 0, 0)
    return ctx
  })
  for (let x = 0; x < width; x++) {
    const y = R(floor(x))
    above.clearRect(x, y, 1, height - y)
    below.clearRect(x, 0, 1, y)
  }
  return { above: above.canvas, below: below.canvas }
}

function tinted(sheet, color) {
  const copy = canvas(sheet.width, sheet.height)
  const ctx = copy.getContext('2d')
  ctx.drawImage(sheet, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, copy.width, copy.height)
  return copy
}

/**
 * Makes the first picture of the game out of its layers. Nothing moves for whoever does not like that,
 * nor where a browser will not tell what is on a sheet.
 * @param {Record<string, HTMLCanvasElement>} sheets
 */
export function build(sheets, options) {
  const way = options.calm || !legible(sheets.sky) ? appear : assemble
  return { floor: options.floor, from: options.girl.x, ...way(sheets, options) }
}

/** Every layer comes out of the paper where it belongs. */
function appear(sheets, { draft, girl, block }) {
  function fade(ctx, sheet, b, from) {
    ctx.globalAlpha = clamp((b - from) / 0.45, 0, 1)
    ctx.drawImage(sheet, 0, 0)
    ctx.globalAlpha = 1
  }
  return {
    end: 1.9,
    light: 1.2,
    paint(ctx, b, t) {
      draft.paper(ctx, t)
      draft.land(ctx, () => b < 0.8)
      if (b < 0.4) draft.ring(ctx, t)
      fade(ctx, sheets.sky, b, 0)
      fade(ctx, sheets.far, b, 0.2)
      fade(ctx, sheets.near, b, 0.2)
      fade(ctx, sheets.water, b, 0.3)
      ctx.drawImage(sheets.title, 0, 0)
      fade(ctx, sheets.ground, b, 0.55)
      fade(ctx, sheets.things, b, 0.9)
      if (block && b > 1.1) draft.stone.lie(ctx, block)
      fade(ctx, sheets.life, b, 1.1)
    },
    girl(ctx, b) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      fade(ctx, girl.picture, b, 1.3)
    },
  }
}

/** Light, sky, hills, water, land, everything that stands on it, and at last her. */
function assemble(sheets, { layout, draft, girl, floor, block }) {
  const { W, H, y0 } = layout
  const { sun } = draft
  const near = (cell) => Math.hypot(cell.x + 8 - sun.x, cell.y + 8 - sun.y) / size
  const sky = cut(sheets.sky).map((cell, n) => ({
    ...cell,
    at: begin.sky + near(cell) * 0.027 + chance(n) * 0.1,
  }))
  const water = cut(sheets.water).map((cell, n) => ({
    ...cell,
    at: begin.water + ((cell.y - y0) / size) * 0.05 + Math.abs(cell.x - sun.x) / 900 + chance(n) * 0.08,
  }))
  // The land spreads from where she will stand, first along its surface, then down.
  const { above, below } = split(sheets.ground, floor)
  const land = cut(below).map((cell, n) => {
    const top = Math.floor((H - floor(cell.x + 8)) / size) - 1
    const along = Math.abs(cell.x + 8 - girl.x) / size
    const off = Math.abs(top - cell.r) * 0.06
    return { ...cell, at: begin.land + along * 0.042 + off + chance(n) * 0.07 }
  })
  const built = new Map(land.map((cell) => [cell.c + ' ' + cell.r, cell.at + lined]))
  const standing = (sheet, from, spread, strip) => ({
    sheet,
    shade: tinted(sheet, plan.idea),
    list: pieces(sheet, strip)
      .map((one, n) => ({
        ...one,
        at: from + (Math.abs(one.x + one.w / 2 - girl.x) / W) * spread + chance(n + 7) * 0.06,
      }))
      .sort((a, b) => a.at - b.at),
  })
  const plants = standing(above, begin.plants, 1.5, 8)
  const things = standing(sheets.things, begin.things, 1.3)
  const life = standing(sheets.life, begin.life, 0.5)
  const parts = cut(girl.picture).map((part, n) => ({
    ...part,
    at: begin.girl + part.r * 0.055 + chance(n + 31) * 0.06,
    side: chance(n) < 0.5 ? -1 : 1,
  }))

  function lay(ctx, sheet, cells, b, drop = 0) {
    for (const { x, y, color, share, at } of cells) {
      const age = b - at
      if (age < 0) continue
      if (age < lined) {
        ctx.strokeStyle = plan.edge
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1)
      } else if (age < plain && share > 0.6) {
        ctx.fillStyle = color
        ctx.fillRect(x, y, size, size)
        ctx.fillStyle = '#ffffff1c'
        ctx.fillRect(x, y, size, 1)
        ctx.fillRect(x, y, 1, size)
      } else ctx.drawImage(sheet, x, y, size, size, x, y - (age < plain + 0.05 ? drop : 0), size, size)
    }
  }
  // Hills come up out of the horizon, those behind the sun first.
  function rise(ctx, sheet, age) {
    if (age < 0) return
    const wide = 8
    const foot = y0 + 2
    for (let x = 0; x < W; x += wide) {
      const u = ease(clamp((age - (Math.abs(x - sun.x) / W) * 0.45) / 0.45, 0, 1))
      if (!u) continue
      const down = R((1 - u) * 70)
      ctx.drawImage(sheet, x, 0, wide, foot - down, x, down, wide, foot - down)
    }
  }
  function grow(ctx, { sheet, shade, list }, b) {
    for (const { x, y, w, h, at } of list) {
      for (const [picture, late] of [
        [shade, 0],
        [sheet, 0.12],
      ]) {
        const u = (b - at - late) / 0.3
        if (u <= 0 || (picture === shade && u > 1.4)) continue
        const tall = Math.max(1, R(h * spring(u)))
        ctx.drawImage(picture, x, y, w, h, x, y + h - tall, w, tall)
      }
    }
  }
  function disc(ctx, b) {
    const dot = pixels(ctx)
    const { x, y, r } = sun
    const reach = R(r * ease(clamp(b / 0.32, 0, 1)))
    for (let i = -reach; i <= reach; i++) {
      const w = R(Math.sqrt(reach * reach - i * i))
      dot(i > r * 0.52 ? '#ffb678' : '#ffdb91', x - w, y + i, 2 * w + 1)
    }
  }

  return {
    end,
    /** From here on lamps may shine. */
    light: begin.life,
    paint(ctx, b, t) {
      draft.paper(ctx, t)
      if (b < begin.sky + 0.2) draft.ring(ctx, t)
      disc(ctx, b)
      lay(ctx, sheets.sky, sky, b)
      rise(ctx, sheets.far, b - begin.far)
      rise(ctx, sheets.near, b - begin.near)
      lay(ctx, sheets.water, water, b)
      draft.sketches(ctx)
      draft.land(ctx, (c, r) => !(b > (built.get(c + ' ' + r) ?? begin.land + 1)))
      ctx.drawImage(sheets.title, 0, 0)
      lay(ctx, below, land, b, 1)
      grow(ctx, plants, b)
      grow(ctx, things, b)
      if (block) draft.stone.fall(ctx, b, block)
      grow(ctx, life, b)
    },
    /** She comes last, from her boots up. */
    girl(ctx, b) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      for (const { x, y, at, side } of parts) {
        if (b <= at) continue
        const off = R((1 - ease(clamp((b - at) / 0.22, 0, 1))) * 26) * side
        ctx.drawImage(girl.picture, x, y, size, size, x + off, y - Math.abs(off) / 2, size, size)
      }
    },
  }
}
