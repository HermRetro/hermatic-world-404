import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { chance, cut, edge, legible, size } from './squares.js'
import { burst, glow, spark } from './sun.js'
import { between } from './time.js'

const R = Math.round

function combine(...layers) {
  const sheet = canvas(layers[0].width, layers[0].height)
  const ctx = sheet.getContext('2d')
  for (const layer of layers) ctx.drawImage(layer, 0, 0)
  return sheet
}

// Trace both the outer edge and strong changes inside it (planks, windows, etc.).
// Keep a separate sheet of lines to catch the light as each square comes up.
function trace(shore) {
  const { width, height } = shore
  const ink = canvas(width, height)
  const ctx = ink.getContext('2d')
  const data = shore.getContext('2d').getImageData(0, 0, width, height).data
  const row = width * 4
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * row + x * 4
      if (data[i + 3] < 128) continue
      const rim =
        data[i - 1] < 96 || data[i + 7] < 96 || data[i - row + 3] < 96 || data[i + row + 3] < 96
      if (!rim && Math.abs(data[i] - data[i - 4]) + Math.abs(data[i] - data[i - row]) <= 91) continue
      ctx.fillStyle = rim ? '#79b7ff' : '#4164b2'
      ctx.fillRect(x, y, 1, 1)
    }
  }
  const sketch = combine(shore)
  const shade = sketch.getContext('2d')
  shade.globalCompositeOperation = 'source-in'
  shade.fillStyle = '#132049'
  shade.fillRect(0, 0, width, height)
  shade.globalCompositeOperation = 'source-over'
  shade.drawImage(ink, 0, 0)
  return { ink, sketch }
}

function frame(ctx, x, y, color) {
  ctx.strokeStyle = color
  ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1)
}

// First the corners meet, then a swatch of colour, then the actual sky behind it.
function light(ctx, sky, { x, y, color, glint }, age) {
  if (age >= 1) {
    ctx.drawImage(sky, x, y, size, size, x, y, size, size)
    return
  }
  if (age <= 0) {
    ctx.globalAlpha = 1 + age / 0.39
    frame(ctx, x, y, '#8aacff')
    ctx.globalAlpha = 1
    return
  }
  const dot = pixels(ctx)
  if (age < 0.22) {
    const length = R((size * age) / 0.22)
    dot(edge, x, y, length)
    dot(edge, x, y, 1, length)
    dot(edge, x + size - 1, y + size - length, 1, length)
    dot(edge, x + size - length, y + size - 1, length)
  } else if (age < 0.58) {
    dot(color, x, y, size, size)
    frame(ctx, x, y, '#ffc3768c')
    dot('#fff7ca', x, y, size)
  } else {
    ctx.drawImage(sky, x, y, size, size, x, y, size, size)
    ctx.globalAlpha = 1 - age
    dot('#ffe19c6e', x, y, size, size)
    frame(ctx, x, y, '#ffe2a0')
    ctx.globalAlpha = 1
  }
  if (glint && age > 0.17 && age < 0.4) spark(ctx, x, y, 2)
}

// The avatar has its own canvas, already facing the right way over her landing.
function arrive(ctx, picture, t) {
  const age = t - 4.63
  if (age <= 0) return
  ctx.clearRect(0, 0, picture.width, picture.height)
  if (age >= 0.6) return ctx.drawImage(picture, 0, 0)
  const dot = pixels(ctx)
  for (let y = 0; y < picture.height; y += 8) {
    const at = (picture.height - y) * 0.003
    if (age <= at) continue
    const left = 1 - between(age, at, at + 0.28)
    const x = R((chance(30 + y) > 0.5 ? 1 : -1) * 32 * left)
    ctx.drawImage(picture, 0, y, picture.width, 8, x, y - R(16 * left), picture.width, 8)
    if (left > 0.05) dot('#ffeab3a8', picture.width / 2 + x - 18, y, 36, 2)
  }
  glow(ctx, picture.width / 2, 94 - age * 128, 38, '#badfff', 0.33 * (1 - between(age, 0.4, 0.6)))
}

/** Build from the actual first frame, including the player's saved position and lighting. */
export function build(sheets, { layout, draft, girl, floor, block, calm }) {
  const { W, H } = layout
  const sky = combine(sheets.sky, sheets.far, sheets.near, sheets.water)
  const shore = combine(sheets.ground, sheets.things)
  if (calm || !legible(sky)) return appear(sheets, sky, shore, draft, girl, block)

  const { sun } = draft
  const { ink, sketch } = trace(shore)
  // Reach the farthest corner in the same time, even on a panoramic display.
  const radius = Math.hypot(Math.max(sun.x, W - sun.x), Math.max(sun.y, H - sun.y))
  const speed = 246 * (radius / 470)
  const along = 0.00216 * Math.min(1, 320 / Math.max(girl.x, W - girl.x))
  const cells = cut(combine(sky, shore)).map((cell, i) => {
    const x = cell.x + size / 2
    const y = cell.y + size / 2
    const noise = chance(i + 789)
    return {
      ...cell,
      distance: Math.hypot(x - sun.x, y - sun.y) - noise * 26,
      glint: noise < 0.13,
      at: 3.09 + Math.abs(x - girl.x) * along + Math.abs(y - floor(x)) * 0.0029 + noise * 0.095,
    }
  })

  function skyward(ctx, t, progress, waiting) {
    const reach = (t - 1.66) * speed
    if (reach >= radius + 79) return ctx.drawImage(sky, 0, 0)
    draft.paper(ctx, t, progress, waiting, floor)
    for (const cell of cells) {
      const age = (reach - cell.distance) / 79
      if (age > -0.39) light(ctx, sky, cell, age)
    }
    burst(ctx, sun, t, reach)
  }

  function shoreline(ctx, t) {
    if (t < 2.35) return
    if (t >= 4.75) return ctx.drawImage(shore, 0, 0)
    const top = R((H / 2) * (1 - between(t, 2.36, 3.52)))
    ctx.globalAlpha = between(t, 2.35, 2.8) * (1 - between(t, 3.73, 4.54))
    ctx.drawImage(sketch, 0, top, W, H - top, 0, top, W, H - top)
    ctx.globalAlpha = 1
    for (const { x, y, at } of cells) {
      const age = t - at
      if (age <= 0) continue
      if (age < 0.18) {
        ctx.globalAlpha = 0.45
        ctx.drawImage(ink, x, y, size, size, x, y, size, size)
        ctx.globalAlpha = 1
      }
      const h = R(size * between(age, 0.079, 0.34))
      if (h) ctx.drawImage(shore, x, y, size, size, x, y + size - h, size, h)
    }
  }

  return {
    floor,
    still: false,
    light: 4.32,
    paint(ctx, avatar, t, progress, waiting) {
      skyward(ctx, t, progress, waiting)
      if (t < 1.53) draft.title(ctx, t)
      else ctx.drawImage(sheets.title, 0, 0)
      shoreline(ctx, t)
      if (block && t >= 1.53) draft.stone.fall(ctx, t, block)
      ctx.globalAlpha = between(t, 4.32, 4.77)
      ctx.drawImage(sheets.life, 0, 0)
      ctx.globalAlpha = 1
      arrive(avatar, girl.picture, t)
    },
  }
}

// No travelling light or moving pieces with reduced motion or unreadable canvases.
function appear(sheets, sky, shore, draft, girl, block) {
  function fade(ctx, sheet, t, from) {
    ctx.globalAlpha = between(t, from, from + 0.45)
    ctx.drawImage(sheet, 0, 0)
    ctx.globalAlpha = 1
  }
  return {
    floor: undefined,
    still: true,
    light: 1.2,
    paint(ctx, avatar, t) {
      if (t < 0.45) draft.paper(ctx, 0, 1, 0, null)
      fade(ctx, sky, t, 0)
      ctx.drawImage(sheets.title, 0, 0)
      fade(ctx, shore, t, 0.55)
      if (block && t > 1.1) draft.stone.lie(ctx, block)
      fade(ctx, sheets.life, t, 1.1)
      avatar.clearRect(0, 0, girl.picture.width, girl.picture.height)
      fade(avatar, girl.picture, t, 1.3)
    },
  }
}
