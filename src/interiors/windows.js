import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { noise } from '../lighting/air.js'
import { forecastAt } from '../nature/simulation.js'

// The desktop player has no Path2D, so each clip traces its pane again.
function clipPane(ctx, { x, y, w, h, inset }) {
  ctx.beginPath()
  if (inset) {
    for (let row = 0; row < h; row++) {
      const margin = inset(row)
      ctx.rect(x + margin, y + row, w - 2 * margin, 1)
    }
  } else ctx.rect(x, y, w, h)
  ctx.clip()
}

// Lift the landscape out of the wall before painting sash bars, furnishings
// and mechanisms. Only the moving weather goes between these two layers.
export function windowViews(ctx) {
  const views = []
  function capture(x, y, w, h, inset = null) {
    const image = canvas(w, h)
    const view = { x, y, w, h, inset, image }
    const { e, f } = ctx.getTransform()
    image.getContext('2d').drawImage(ctx.canvas, x + e, y + f, w, h, 0, 0, w, h)
    ctx.save()
    clipPane(ctx, view)
    ctx.clearRect(x, y, w, h)
    ctx.restore()
    views.push(view)
  }
  function paint(b, g, t, ox, oy, W, H) {
    if (!views.length) return
    const { place, outside } = g.room
    // The mill's windows face its tower even when entered from the millrace.
    const c = forecastAt(g.world, place.id === 'mill' ? place.doors[0].outside : outside)
    for (const view of views) {
      const { x, y, w, h, image } = view
      if (x + w < ox || x > ox + W || y + h < oy || y > oy + H) continue
      b.ctx.save()
      clipPane(b.ctx, view)
      b.ctx.drawImage(image, x, y)
      weather(b, c, view, t)
      b.ctx.restore()
    }
  }
  return { capture, paint }
}

function weather({ d, ctx }, c, { x, y, w, h }, t) {
  // Cool the amber glass towards midday, then let the passing front obscure it.
  const daylight = Math.max(0, 1 - Math.abs(c.hour - 12) / 5.5)
  if (daylight) {
    ctx.globalAlpha = daylight * 0.45
    d('#84c6db', x, y, w, h)
  }
  if (c.fog || c.rain || c.snow || c.gust) {
    ctx.globalAlpha = 0.43 * c.fog + 0.36 * c.rain + 0.29 * c.snow + 0.12 * c.gust
    d(c.rain ? '#1f3859' : '#b3cad8', x, y, w, h)
  }
  if (!c.rain && !c.snow && !c.gust) return
  const count = (w * h) / (c.rain ? 240 : c.snow ? 310 : 710)
  ctx.globalAlpha = c.strength * 0.83
  for (let i = 0; i < count; i++) {
    const seed = x * 41 + y + i
    const fall = (t * (c.rain ? 128 : 18) + noise(seed) * h) % h
    const drift = c.snow ? 5 * Math.sin(t + i) : 0
    const u = x + ((noise(seed + 40) * w + c.wind * fall * 0.32 + drift + w) % w)
    if (c.rain) {
      d('#92badd', u, y + fall, 1, 3)
      d('#cdeaf3', u + c.wind, y + fall + 3, 1, 2)
    } else if (c.snow) d('#edfaff', u, y + fall, i % 3 ? 1 : 2, i % 3 ? 1 : 2)
    else d('#dadfc982', x + ((u - x + t * 27) % w), y + fall * 0.7, 7)
  }
}
