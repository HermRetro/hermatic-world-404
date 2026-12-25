import { bare, middleOf } from './glow.js'

// The lamp in the shelter on the far side, once the post under it is whole. It is seen from the crest and from
// the crown, a small disc in the west where there used to be only fog.
const R = Math.round
const size = 16
const [lamp, rate] = [38, 0.15]
const tones = ['#4f5f86', '#8a7384', '#d4925f', '#ffe3a0']

function live(b, s) {
  const { w } = s
  if (!w.found.has('home:overflow-5')) return
  const land = w.lands.get('samehill')
  const col = middleOf(s, land)
  // From the slopes the hill itself is in the way, and in the dips the fog is.
  const seen = Math.max(0, Math.min(1, (col - 116) / 8, (164 - col) / 8))
  if (!seen || w.hero.y > land.top + 21 * size) return
  const x = R((s.left + s.right) / 2 + (lamp - col) * rate * size)
  const y = R(land.top + 19 * size - s.dy)
  const breath = w.reduced ? 0 : Math.sin(s.t * 0.9)
  const { ctx } = b
  const before = ctx.globalAlpha
  for (const [n, r] of [13, 8, 4, 2].entries()) {
    ctx.globalAlpha = before * seen * [0.35, 0.5, 0.8, 1][n]
    b.disk(tones[n], x, y, r + (n < 2 ? R(breath) : 0))
  }
  ctx.globalAlpha = before
  s.shine(x, y, 40, 0xffc46f, 0.5 * seen)
}

export const glimmer = () => bare(live)
