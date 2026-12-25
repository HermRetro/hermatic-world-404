import { canvas } from '@hermretro/hermatic-engine/core/pixels'

// The opening puts the first picture together piece by piece. For that one picture every painter
// hands over by itself what it has drawn. At any other time nobody asks and nothing is copied.
let taken = null

/** Draws once and returns what was drawn, layer by layer. */
export function takeApart(draw) {
  const sheets = (taken = {})
  try {
    draw()
  } finally {
    taken = null
  }
  return sheets
}

export function handOver(name, ctx) {
  if (!taken) return
  const { width, height } = ctx.canvas
  const sheet = canvas(width, height)
  sheet.getContext('2d').drawImage(ctx.canvas, 0, 0)
  ctx.clearRect(0, 0, width, height)
  taken[name] = sheet
}

/** Lays them on top of each other again, for whoever needs the whole picture. */
export function rejoin(ctx, ...names) {
  if (taken) for (const name of names) ctx.drawImage(taken[name], 0, 0)
}
