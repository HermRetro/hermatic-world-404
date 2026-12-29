import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { measure, sizeOf, wrap, write } from '../../lands/kit/text/write.js'

const { max, min, round, abs } = Math
const { leading, height, below } = sizeOf('voice')
const width = (line) => measure(line, 'voice')

// If a thought needs two lines, break between sentences when possible.
// Otherwise balance the lines so we don't leave a single word on its own.
export function phrases(text, W) {
  const limit = min(244, W - 42)
  const lines = wrap(text, limit, 'voice')
  if (lines.length !== 2) return lines
  let best = lines,
    cost = Infinity
  for (let i = text.indexOf(' '); i >= 0; i = text.indexOf(' ', i + 1)) {
    const a = text.slice(0, i),
      b = text.slice(i + 1)
    const l = width(a),
      r = width(b)
    if (max(l, r) > limit) continue
    const score = abs(l - r) - (/[.!?]$/.test(a) ? limit / 2 : 0)
    if (score < cost) {
      best = [a, b]
      cost = score
    }
  }
  return best
}

export function speech(ctx, g, pos, W, H) {
  if (!g.speech) return
  const { text, at, floor = g.hero.y } = g.speech
  const lines = phrases(text, W)
  const w = max(...lines.map(width)) + 24
  const h = height + below + (lines.length - 1) * leading + 14
  const dx =
    g.greeting?.at === at ? g.greeting.x - at + g.greeting.dx : g.aside?.at === at ? g.aside.dx : 0
  const speaker = round(at + dx + pos.x - g.hero.x)
  const x = round(max(6, min(W - w - 6, speaker - w / 2)))
  const tail = max(x + 10, min(x + w - 11, speaker))
  // Grow upwards, keeping the bottom edge clear of both heads.
  const feet = pos.y + min(0, floor - g.hero.y)
  const y = round(max(40, min(H - 48 - h, feet - 54 - h)))
  const d = pixels(ctx)
  ctx.save()
  const ink = '#12142a'
  const rim = '#91889e'
  d(ink, x + 2, y, w - 4, h)
  d(ink, x, y + 2, w, h - 4)
  d(rim, x + 3, y, w - 6)
  d(rim, x + 1, y + 1, 2)
  d(rim, x + w - 3, y + 1, 2)
  d('#5f5875', x + 2, y + h - 1, w - 4)
  if (abs(g.hero.x - at) < 100)
    for (let j = 0; j < 6; j++) d(ink, tail - 5 + j, y + h - 1 + j, 11 - j * 2)
  for (const [i, line] of lines.entries())
    write({ ctx }, line, x + w / 2, y + 7 + i * leading, { font: 'voice', align: 'center' })
  ctx.restore()
}
